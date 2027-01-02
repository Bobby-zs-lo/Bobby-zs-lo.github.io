// How legs run. A foot goes round a closed way: on the ground it goes back as fast
// as the road does, in the air it comes forward again.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';

/** Where a foot is, compared with where it rests: metres ahead and up, the lean of the bone above it, and how far the foot itself is curled back. */
export interface Foot { readonly ahead: number; readonly up: number; readonly lean: number; readonly curl: number }
export type FootKey = readonly [phase: number, ahead: number, up: number, lean: number, curl: number];
/** Part 0 to `duty` of a round is on the ground, from `front` to `back`. Then come the keys of the way through the air. */
export interface Loop { readonly duty: number; readonly front: number; readonly back: number; readonly lean: readonly [landing: number, leaving: number]; readonly air: readonly FootKey[] }

export const RESTING: Foot = { ahead: 0, up: 0, lean: 0, curl: 0 };
const wrap = (x: number): number => x - Math.floor(x);

/** Slopes of a curve through uneven keys, so that it has no corners. */
function slope(a: readonly number[], b: readonly number[], c: readonly number[], i: number): number {
  const left = (b[i]! - a[i]!) / (b[0]! - a[0]!), right = (c[i]! - b[i]!) / (c[0]! - b[0]!), wl = b[0]! - a[0]!, wr = c[0]! - b[0]!;
  return (left * wr + right * wl) / (wl + wr);
}
/** The foot at a phase of its round. Comes off the ground and lands at the speed of the road. */
export function footAt({ duty, front, back, lean, air }: Loop, phase: number): Foot {
  const p = wrap(phase);
  if (p < duty) { const t = p / duty; return { ahead: lerp(front, back, t), up: 0, lean: lerp(lean[0], lean[1], t), curl: 0 }; }
  const keys: readonly FootKey[] = [[duty, back, 0, lean[1], 0], ...air, [1, front, 0, lean[0], 0]], k = Math.min(keys.length - 2, keys.findLastIndex(key => key[0] <= p)), a = keys[k]!, b = keys[k + 1]!, wide = b[0] - a[0], t = (p - a[0]) / wide;
  const road = (back - front) / duty, ends = [0, road, 0, (lean[1] - lean[0]) / duty, 0], m0 = (i: number): number => k > 0 ? slope(keys[k - 1]!, a, b, i) : ends[i]!, m1 = (i: number): number => k < keys.length - 2 ? slope(a, b, keys[k + 2]!, i) : ends[i]!;
  const on = (i: 1 | 2 | 3 | 4): number => (2 * t ** 3 - 3 * t * t + 1) * a[i] + (t ** 3 - 2 * t * t + t) * wide * m0(i) + (3 * t * t - 2 * t ** 3) * b[i] + (t ** 3 - t * t) * wide * m1(i);
  return { ahead: on(1), up: Math.max(0, on(2)), lean: on(3), curl: Math.max(0, on(4)) };
}
export const mixFeet = (a: Foot, b: Foot, t: number): Foot => ({ ahead: lerp(a.ahead, b.ahead, t), up: lerp(a.up, b.up, t), lean: lerp(a.lean, b.lean, t), curl: lerp(a.curl, b.curl, t) });

/** A wave once per round, with its top at `top`. */
export const swing = (phase: number, top: number): number => Math.cos(2 * Math.PI * (phase - top));
/** How much of the gait is seen: standing it is at rest, and it is whole long before full speed. */
export const gaitAt = (pace: number): number => smoothstep(0, 0.75, clamp01(pace));
