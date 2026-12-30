// Fetches worlds and puts them on the stage. Whoever turns the pages quickly
// only gets the last world asked for; the others are dropped when they arrive.
import type { Scenery, Stage } from '../render/stage.ts';

export interface Playable {
  readonly id: string;
  /** Called while the model file is still on its way: the moment to fetch what else is needed. */
  begin?(): void;
  open(modelFile: ArrayBuffer): Promise<Scenery>;
}
/** After this a file that is still on its way counts as failed, and the page says so. */
export const LONGEST_LOAD_MS = 60_000;
export type Fetch = (address: string) => Promise<ArrayBuffer>;

export interface Theatre {
  /** True when this world now stands on the stage; false when another one was asked for meanwhile. */
  show(world: Playable): Promise<boolean>;
  /** Fetches the file of a world that will probably be shown next. Only the last one is kept. */
  ahead(world: Pick<Playable, 'id'>): void;
}

export function createTheatre(stage: Pick<Stage, 'show' | 'clear'>, fetchModels: Fetch): Theatre {
  let asked = 0, on: string | null = null;
  let early: { readonly id: string; readonly file: Promise<ArrayBuffer> } | null = null;
  const onTheirWay = new Map<string, Promise<Scenery>>();
  const fetchFile = (id: string): Promise<ArrayBuffer> => fetchModels(`${id}.glb`);
  function fileOf(id: string): Promise<ArrayBuffer> {
    const known = early?.id === id ? early.file : null;
    early = null;
    return known ? known.catch(() => fetchFile(id)) : fetchFile(id);
  }
  /** Whoever comes back while a world is still loading waits for the same download. */
  function load(world: Playable): Promise<Scenery> {
    const known = onTheirWay.get(world.id);
    if (known) return known;
    world.begin?.();
    const loading = fileOf(world.id).then(file => world.open(file)).finally(() => onTheirWay.delete(world.id));
    onTheirWay.set(world.id, loading);
    return loading;
  }
  return {
    async show(world) {
      const round = ++asked;
      if (world.id === on) return true;
      let scenery: Scenery;
      try {
        scenery = await load(world);
      } catch (reason) {
        if (round !== asked) return false;                 // nobody waits for this one any more
        stage.clear();                                     // no old picture under the new name
        on = null;
        throw reason;
      }
      if (round !== asked) return false;
      stage.clear();
      stage.show(scenery);
      on = world.id;
      return true;
    },
    ahead({ id }) {
      if (id === early?.id || id === on || onTheirWay.has(id)) return;
      const file = fetchFile(id);
      file.catch(() => { /* whoever shows this world tries again */ });
      early = { id, file };
    },
  };
}
