// The hall as something that can stand on the stage, next to the worlds.
import type { Playable } from '../app/theatre.ts';
import { loadPictures } from './pictures.ts';
import type { Pictures } from './scene/shared.ts';
import type { Visit } from './visit.ts';

export function hallOf(visit: Pick<Visit, 'view'>, worlds: readonly string[]): Playable {
  let pictures: Promise<Pictures> | null = null;
  /** The pictures stay for the next visit. A failed attempt is forgotten, so the next visit tries again. */
  const fetchPictures = (): Promise<Pictures> => {
    if (!pictures) { pictures = loadPictures(); pictures.catch(() => { pictures = null; }); }
    return pictures;
  };
  return {
    id: 'hall',
    begin() { void fetchPictures().catch(() => { /* `open` reports it */ }); },
    async open(modelFile) {
      const [{ createHall }, shown] = await Promise.all([import('./scene/world.ts'), fetchPictures()]);
      return createHall(modelFile, { visit: () => visit.view(), worlds, pictures: shown });
    },
  };
}
