// The way of the song: from the violin up over the lake, around the crystal and
// ever higher. Numbers of the drawing (song.py).
import { clamp01, lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { cross3, long3, plus, sub3, unit3 } from '../core/rig.ts';
import { randomAt } from '../core/rng.ts';
import { STANDS } from './place.ts';
import { NOTES } from './story.ts';

type Curve = readonly (readonly [at: number, value: number])[];
function onCurve(curve: Curve, q: number): number {
  const k = Math.max(0, Math.min(curve.length - 2, curve.findLastIndex(([at]) => at <= q))), [a, p] = curve[k]!, [b, r] = curve[k + 1]!;
  return lerp(p, r, clamp01((q - a) / (b - a)));
}
const HIGH: Curve = [[0, 1.25], [0.11, 1.15], [0.35, 2.0], [0.66, 2.45], [0.80, 6.2], [1, 9.3]], WIDE: Curve = [[0, 3.55], [0.5, 3.70], [0.75, 3.75], [1, 3.2]];
const ROUNDS = 1.95, FROM = 78 * Math.PI / 180, POINTS = 60, SPLIT = 8;

/** A smooth line through all points, in so many steps from one to the next. */
function smooth(points: readonly Vec3[], steps: number): readonly Vec3[] {
  const at = (k: number): Vec3 => points[Math.max(0, Math.min(points.length - 1, k))]!;
  const on = (k: number, t: number, i: 0 | 1 | 2): number => { const [a, b, c, d] = [at(k - 1)[i], at(k)[i], at(k + 1)[i], at(k + 2)[i]]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3); };
  return [...points.slice(0, -1).flatMap((_, k) => Array.from({ length: steps }, (_x, s): Vec3 => [on(k, s / steps, 0), on(k, s / steps, 1), on(k, s / steps, 2)])), points.at(-1)!];
}
export interface Sung { /** Middle of the five lines. */ readonly at: Vec3; /** From line to line. */ readonly up: Vec3; /** 0 at the violin, 1 at the end. */ readonly t: number }
/** The whole ribbon, for a violin that sounds at `from`. */
export function ribbonFrom(from: Vec3): readonly Sung[] {
  const winds = Array.from({ length: POINTS }, (_, k): Vec3 => { const q = k / (POINTS - 1), a = FROM - 2 * Math.PI * ROUNDS * q, r = onCurve(WIDE, q); return [STANDS[0] + Math.sin(a) * r, onCurve(HIGH, q), STANDS[2] + Math.cos(a) * r]; });
  const line = smooth([from, plus(from, [-0.25, 0.55, -1.2], 1), [1.05, 2.15, -4.2], [2.75, 1.75, -7.6], ...winds], SPLIT), far = line.map(() => 0);
  for (let k = 1; k < line.length; k++) far[k] = far[k - 1]! + long3(sub3(line[k]!, line[k - 1]!));
  return line.map((at, k) => {
    const t = far[k]! / far.at(-1)!, ahead = unit3(sub3(line[Math.min(line.length - 1, k + 1)]!, line[Math.max(0, k - 1)]!)), out = unit3([at[0] - STANDS[0], 0, at[2] - STANDS[2]]), upright = unit3(sub3([0, 1, 0], [ahead[0] * ahead[1], ahead[1] * ahead[1], ahead[2] * ahead[1]]));
    return { at, t, up: unit3(plus(upright, out, 0.55 * Math.sin(21 * t))) };
  });
}
/** Distance between two of the five lines, and how the ribbon opens behind the violin. */
export const LINES = 5, STEP = 0.125;
export const openAt = (t: number): number => Math.min(1, Math.max(0.10, t / 0.05));

const SIZES: Curve = [[0, 0.26], [0.05, 0.36], [0.15, 0.86], [1, 0.86]], ROWS = 7;
export interface NotePlace { readonly at: Vec3; readonly up: Vec3; readonly size: number; /** Two notes with a beam. */ readonly pair: boolean; readonly t: number }
/** Where every note stays, in the order in which they are played. */
export function notePlaces(ribbon: readonly Sung[]): readonly NotePlace[] {
  return Array.from({ length: NOTES }, (_, i) => {
    const t = (i + 0.55) / NOTES, k = Math.max(0, ribbon.findLastIndex(p => p.t <= t)), a = ribbon[k]!, b = ribbon[Math.min(ribbon.length - 1, k + 1)]!, share = clamp01((t - a.t) / Math.max(1e-6, b.t - a.t));
    const row = Math.floor(randomAt(77, i) * ROWS) - 3, up = unit3(mix3(a.up, b.up, share));
    return { at: plus(mix3(a.at, b.at, share), up, row * STEP / 2 * openAt(t)), up, size: onCurve(SIZES, t), pair: i % 3 === 1, t };
  });
}
/** Straight across the ribbon, to turn a note to somebody. */
export const facing = (up: Vec3, ahead: Vec3): Vec3 => unit3(cross3(ahead, up), [0, 0, 1]);
