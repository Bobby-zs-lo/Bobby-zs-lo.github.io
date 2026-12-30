// The arena at the end of the world: rings of cut stone around a sign of light.
// Every blow of the giant and every technique breaks it up a little more.
import { clamp01, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { randomAt } from '../core/rng.ts';

export const RADII = [0, 1.6, 2.9, 4.3, 5.8, 6.35, 8.0, 9.8, 11.8, 14.0, 16.4, 19, 22, 25.5, 29.5] as const;
/** The rings have their middle in front, where most of the fight takes place. */
export const MIDDLE_Z = 6;
/** Behind this line the floor has broken off into the abyss. */
const edgeAt = (x: number): number => -15 + 1.2 * Math.sin(x * 1.3);

export interface Slab {
  readonly inner: number; readonly outer: number; readonly from: number; readonly to: number;
  readonly middle: Vec3; readonly tone: number;
  /** Progress at which it is knocked out of its place, how far, and how it leans then. */
  readonly breaksAt: number; readonly drop: number; readonly pitch: number; readonly roll: number;
}
const SEED = 77;
/** The stones that stay flat until the end, because the fighter stands and lands there. */
const FIRM = 2.6;
export function slabs(): readonly Slab[] {
  const out: Slab[] = [];
  RADII.slice(1).forEach((outer, i) => {
    const inner = RADII[i]!, n = Math.max(6, Math.round((inner + outer) * Math.PI / 2));
    for (let j = 0; j < n; j++) {
      const from = (j + 0.5 * (i % 2)) * 2 * Math.PI / n, to = from + 2 * Math.PI / n, a = (from + to) / 2, r = (inner + outer) / 2, x = Math.sin(a) * r, z = Math.cos(a) * r + MIDDLE_Z, key = out.length * 8, q = (k: number): number => randomAt(SEED, key + k);
      if (z < edgeAt(x) || z > 34) continue;
      const near = Math.hypot(x, z - 11), front = z > 14 ? 0.22 : 1, never = near < FIRM || q(0) > 0.62;
      out.push({ inner, outer, from, to, middle: [x, (q(5) - 0.5) * 0.05, z], tone: 0.25 + 0.75 * q(1), breaksAt: never ? 9 : 0.04 + 0.94 * q(2), drop: (q(3) - 0.62) * 0.45 * front, pitch: (q(4) - 0.5) * 0.44 * front, roll: (q(6) - 0.5) * 0.44 * front });
    }
  });
  return out;
}
/** The rings of light between the stones: radius and half width. */
export const RUNE_RINGS = [[2.92, 0.030], [5.86, 0.035], [6.29, 0.035], [9.84, 0.045]] as const;

export interface PillarNow { readonly at: Vec3; readonly yaw: number; readonly scale: number; /** 0 stands, 1 its upper part has fallen. */ readonly fallen: number; readonly leans: number }
export const PILLARS = 10;
/** They stand on both sides of the giant, not in front of it: from so far beside the middle to so far around, in radians. */
const BESIDE = 0.66, AROUND = 2.05;
/** The pillars break one after another; the last ones stand until the end. */
export function pillarNow(k: number, progress: number): PillarNow {
  const half = PILLARS / 2, a = Math.PI + (k < half ? -1 : 1) * (BESIDE + (AROUND - BESIDE) * (k % half) / (half - 1)), order = (k * 7 % PILLARS) / PILLARS, breaks = 0.05 + order * 1.05;
  return { at: [Math.sin(a) * 14.2, 0, Math.cos(a) * 13.6 + 1.5], yaw: a, scale: 1.22 + 0.10 * Math.sin(k * 2.3), fallen: smoothstep(breaks, breaks + 0.012, progress), leans: (randomAt(SEED + 1, k) - 0.5) * 2 };
}
/** Pieces of the floor that hang in the storm; more and more of them. */
export const DRIFTING = 64;
export interface Drift { readonly at: Vec3; readonly size: number; readonly yaw: number; readonly pitch: number }
export function driftAt(k: number, progress: number, seconds: number): Drift {
  const q = (n: number): number => randomAt(SEED + 2, k * 8 + n), a = q(0) * 2 * Math.PI, far = 9 + 17 * q(1), come = smoothstep(0, 0.06, progress - (k < 22 ? -1 : 0.9 * q(2)));
  const high = 1.5 + 17 * q(3) ** 1.3;
  return { at: [Math.sin(a) * far, high + 0.35 * Math.sin(seconds * (0.3 + 0.4 * q(4)) + k) - 12 * (1 - come), -6 - Math.abs(Math.cos(a)) * far * 0.8], size: (0.16 + 0.75 * q(5) ** 2.2) * clamp01(come * 2), yaw: q(6) * 6.28 + seconds * 0.10 * (q(7) - 0.5), pitch: q(4) * 6.28 + seconds * 0.14 * (q(6) - 0.5) };
}
