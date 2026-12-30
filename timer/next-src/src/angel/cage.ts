// The ten spikes of the last cage at any moment: they shoot up, are cut in two,
// and fall apart. Pure rules; scene/cage.ts draws them.
import { clamp01, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { along, basis, plus, pointOf, unit3, within, turned, type Joint } from '../core/rig.ts';
import { SPIKES, type Spike } from './combo.ts';
import { STANDS } from './place.ts';

const RISE_MS = 190, FALL_MS = 1_150, G = 13;
/** Shoots up a little too far and comes back. */
const upAt = (t: number): number => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 1.7 * (t - 1) ** 3 + 0.7 * (t - 1) ** 2;
/** Stands on the ice and leans towards the middle. */
function standing({ at, lean }: Spike): Joint {
  const inwards = unit3([STANDS[0] - at[0], 0, STANDS[2] - at[2]]);
  return { at, way: basis([inwards[0] * lean, 1, inwards[2] * lean], [0, 0, 1]), scale: 1 };
}
export interface Half { readonly joint: Joint; readonly wide: number; readonly high: number; /** 0 is not there, 1 is whole. */ readonly shown: number; /** Light of the cut, 1 when it is new. */ readonly hot: number }
/** The lower (0) and the upper (1) half of a spike. */
export function halfAt(spike: Spike, half: 0 | 1, ms: number): Half {
  const { high, wide, risesMs, cutMs, fallsMs, cutAt, slant } = spike, up = upAt((ms - risesMs) / RISE_MS), stands = standing(spike), hot = ms < cutMs ? 0 : Math.exp(-(ms - cutMs) / 420), fallen = Math.max(0, ms - fallsMs) / 1_000;
  if (up <= 0) return { joint: stands, wide, high: 0, shown: 0, hot: 0 };
  const shown = 1 - smoothstep(half ? FALL_MS * 0.55 : FALL_MS * 0.7, half ? FALL_MS : FALL_MS * 1.3, fallen * 1_000), form = { wide: wide * (0.6 + 0.4 * Math.min(1, up)), high: high * up, shown, hot };
  if (!half || fallen <= 0) return { joint: half || fallen <= 0 ? stands : { ...stands, at: plus(stands.at, [0, 1, 0], -high * 0.35 * smoothstep(0.35, 1.3, fallen)) }, ...form };
  // the upper half slides down along the cut and tips over outwards
  const out = unit3([spike.at[0] - STANDS[0], 0, spike.at[2] - STANDS[2]]), slide = Math.sign(slant) * Math.min(fallen, 0.5) * 2.4, pivot: Vec3 = [0, high * cutAt, 0], turn = turned(out[2] * 0.9 * fallen * fallen, 0, -out[0] * 0.9 * fallen * fallen - Math.sign(slant) * 0.35 * fallen);
  const way = within(stands.way, turn), at = plus(plus(plus(pointOf(stands, pivot), out, 1.6 * fallen), [-slide, 0, 0], 1), [0, 1, 0], -G / 2 * fallen * fallen);
  return { joint: { at: plus(at, along(way, pivot), -1), way, scale: 1 }, ...form };
}
export const HALVES = SPIKES.length * 2;
/** Where the blade goes through a spike. */
export const cutPlace = (spike: Spike): Vec3 => pointOf(standing(spike), [0, spike.high * spike.cutAt, 0]);
/** How strongly the ice bursts where a spike comes up, 0 to 1. */
export const burstAt = ({ risesMs }: Spike, ms: number): number => ms < risesMs ? 0 : 1 - clamp01((ms - risesMs) / 700);
