// The eleven mounts. One or two of them are seen: in a leap the old one turns to
// starlight and the new one forms out of it, around the same saddle.
import { Group, type BufferGeometry, type Mesh } from 'three';
import type { Model } from '../../render/glb.ts';
import { createSkinBones, toSkin } from '../../render/skin.ts';
import { MOVES } from '../beasts.ts';
import type { Life } from '../life.ts';
import { MOUNTS, type Body } from '../mounts.ts';
import type { Seat } from '../seat.ts';
import { SKELETONS } from '../skeleton.ts';
import { bodyUniforms, placeBody, type BodyUniforms, type Tuck } from './body.ts';
import type { Shared } from './materials.ts';

/** These three share the body of one horse. */
const BARE = new Set(['warhorse', 'grey', 'stars']), HORSE = 'horse';
/** What lies below a long cloth. */
const WOOL: Readonly<Record<string, number>> = { mammoth: 1, lion: 0.65 };
const TUCKS: Readonly<Record<string, Tuck>> = { warhorse: [0.055, -9, 0.05, 0.75], mammoth: [0.10, -0.72, 0.70, 1.35], lion: [0.07, -9, 0.30, 1.42] };
/** Wool is stiffer than a mane. */
const SOFT: Readonly<Record<string, number>> = { mammoth: 0.45, saurian: 0.7, lion: 0.8, lava: 0.9, dragon: 0.9 };
interface Figure { readonly group: Group; readonly uniforms: BodyUniforms; set(seat: Seat['mounts'][number]['bodies'][number], scale: number): void }

function createFigure(body: Body, shape: (name: string) => { readonly geometry: BufferGeometry; readonly high: number }, shared: Shared): Figure {
  const { bones, size } = SKELETONS[MOVES[body.move].frame], rows = createSkinBones(), group = new Group(), names = BARE.has(body.model) ? [HORSE, body.model] : [body.model];
  const parts = names.map(shape), uniforms = bodyUniforms({ high: Math.max(...parts.map(p => p.high)), soft: (SOFT[body.model] ?? 1) * size, ...(TUCKS[body.model] ? { tuck: TUCKS[body.model]! } : {}), isStarry: body.model === 'stars', wool: WOOL[body.model] ?? 0 });
  group.add(...parts.map((p): Mesh => placeBody(p.geometry, shared, uniforms, rows.uniform)));
  return {
    group, uniforms,
    set({ joints }, scale): void {
      joints.forEach((j, i) => rows.set(i, j, bones[i]!.at));
      group.position.set(body.at[0] * scale, body.at[1] * scale, body.at[2] * scale); group.scale.setScalar(scale);
    },
  };
}
export function createMount(models: ReadonlyMap<string, Model>, shared: Shared) {
  const known = new Map<string, { geometry: BufferGeometry; high: number }>();
  const shape = (name: string) => {
    const had = known.get(name), m = models.get(`mount-${name}`);
    if (had) return had;
    if (!m) throw new Error(`There is no mount "${name}"`);
    const geometry = toSkin(m); geometry.computeBoundingBox();
    const made = { geometry, high: geometry.boundingBox!.max.y }; known.set(name, made);
    return made;
  };
  const group = new Group(), all = MOUNTS.map(m => m.bodies.map(body => createFigure(body, shape, shared)));
  all.flat().forEach(f => { f.group.visible = false; group.add(f.group); });
  return {
    group,
    /** `wind`: how much hair and cloth stream, 0 to 1. */
    update({ mounts }: Seat, _life: Life, wind: number): void {
      all.flat().forEach(f => { f.group.visible = false; });
      for (const { mount, scale, form, bodies } of mounts) bodies.forEach((b, i) => {
        const f = all[mount]![i]!;
        f.group.visible = form > 0; f.uniforms.uForm.value = form; f.uniforms.uWind.value = wind; f.set(b, scale);
      });
    },
  };
}
