// The company of The Dive: fish, a manta, moon jellies and two divers. Each
// comes at its time, stays, and swims for itself.
import { lerp, smoothstep } from '../core/ease.ts';
import { place, roundTrip, turn, type Place, type Vec3 } from '../core/place.ts';
import { randomAt } from '../core/rng.ts';
import { sinceStart } from '../core/standstill.ts';
import { sincePart, type Clock } from './story.ts';
import type { Tide } from './tide.ts';
import { MID } from './water.ts';

const TAU = 2 * Math.PI;
/** 0 to 1 while somebody comes. */
const comes = (clock: Clock, share: number, delayMs: number, takesMs: number): number => {
  if (share < 0) return 1;
  const since = sincePart(clock, share) - delayMs;
  return since < 0 ? -1 : clock.calm ? 1 : smoothstep(0, takesMs, since);
};

// ── fish ────────────────────────────────────────────────────────────────────
export type Tint = 'gold' | 'blue' | 'rose';
interface Ring { readonly kind: 'ring'; readonly y: number; readonly radius: number; readonly speed: number }
interface School { readonly kind: 'school'; readonly middle: Vec3; readonly reach: Vec3; readonly speed: number }
interface Shoal { readonly tint: Tint; readonly way: Ring | School; readonly count: number; readonly size: number; /** Part of the timer after which it comes. */ readonly from: number }
/** The golden ones around the belfry come one by one, all the time; the others with their chapter. */
const SHOALS: readonly Shoal[] = [
  { tint: 'gold', way: { kind: 'ring', y: 6.2, radius: 3.45, speed: 0.30 }, count: 44, size: 0.62, from: 0 },
  { tint: 'blue', way: { kind: 'school', middle: [-7.4, -1.0, 3.2], reach: [2.1, 0.4, 1.2], speed: 0.22 }, count: 16, size: 0.85, from: 0.3 },
  { tint: 'rose', way: { kind: 'ring', y: -5.0, radius: 5.5, speed: -0.24 }, count: 44, size: 0.60, from: 0.5 },
  { tint: 'blue', way: { kind: 'school', middle: [8.2, 1.7, -2.4], reach: [1.7, 0.5, 1.3], speed: -0.20 }, count: 16, size: 0.90, from: 0.8 },
];
const FIRST = 10, SEED = 5_150, COMES_MS = 3_600, FROM_AFAR = 12, EVERY_MS = 150;
export interface Fish { readonly tint: Tint; readonly shoal: number; readonly from: number; readonly delayMs: number; readonly angle: number; readonly off: Vec3; readonly size: number }
/** Two numbers with a bell-shaped spread, about -2 to 2. */
const spread = (n: number): number => (randomAt(SEED, n) + randomAt(SEED, n + 1) + randomAt(SEED, n + 2) - 1.5) * 1.6;
export const FISH: readonly Fish[] = SHOALS.flatMap(({ tint, count, size, from }, shoal) => Array.from({ length: count }, (_, i): Fish => {
  const n = shoal * 1_000 + i * 12, oneByOne = shoal === 0;
  return {
    tint, shoal, from: oneByOne ? (i < FIRST ? -1 : (i - FIRST) / (count - FIRST)) : from, delayMs: oneByOne ? 0 : i * EVERY_MS,
    angle: oneByOne || SHOALS[shoal]!.way.kind === 'ring' ? randomAt(SEED, n + 9) * TAU : spread(n + 9) * 0.35, off: [spread(n), spread(n + 3), spread(n + 6)], size: size * (0.75 + 0.5 * randomAt(SEED, n + 10)),
  };
}));
function onRing({ y, radius, speed }: Ring, { angle, off }: Fish, seconds: number, far: number): Place {
  const a = angle + speed * seconds + 0.05 * Math.sin(seconds * 0.7 + off[0] * 5), r = radius + 0.28 * off[0] + far, s = Math.sign(speed);
  const at: Vec3 = [MID + Math.sin(a) * r, y + 0.33 * off[1] + 0.4 * Math.sin(a * 2) + 0.08 * Math.sin(seconds * 0.9 + off[2] * 4), Math.cos(a) * r];
  return place(at, a + s * Math.PI / 2, 1, 0, -0.10 * Math.cos(2 * a) * s);
}
function inSchool({ middle, reach, speed }: School, { angle, off }: Fish, seconds: number, far: number, wide: number): Place {
  const a = angle + speed * seconds, side = Math.sign(middle[0]), rx = reach[0] * wide;
  const at: Vec3 = [middle[0] + (wide - 1) * 3 * side + Math.sin(a) * rx + 0.55 * off[0] + side * far, middle[1] + reach[1] * Math.sin(a * 2) + 0.62 * off[1], middle[2] + Math.cos(a) * reach[2] + 0.5 * off[2]];
  return place(at, Math.atan2(Math.cos(a) * rx * speed, -Math.sin(a) * reach[2] * speed));
}
/** null before it has come. */
export function fishAt(index: number, tide: Tide): Place | null {
  const fish = FISH[index]!, { way } = SHOALS[fish.shoal]!, near = comes(tide, fish.from, fish.delayMs, COMES_MS);
  if (near < 0) return null;
  const far = FROM_AFAR * (1 - near), at = way.kind === 'ring' ? onRing(way, fish, tide.seconds, far) : inSchool(way, fish, tide.seconds, far, tide.tall ? 1 : 1.7);
  return { ...at, scale: fish.size };
}

// ── the manta ───────────────────────────────────────────────────────────────
const MANTA_FROM = 0.3, MANTA_MS = 6_500, MANTA_ROUND_S = 56, MANTA_FAR = 15, SHOWS_BACK = 0.62;
const MANTA_TALL: readonly Vec3[] = [[-7.0, 2.4, 4.4], [-2.4, 4.0, 8.4], [3.4, 5.0, 7.0], [9.4, 3.8, -1.0], [4.4, 5.0, -8.0], [-6.2, 4.6, -6.4]];
const MANTA_WIDE: readonly Vec3[] = [[-16, 1.6, 4.4], [-6, 3.4, 8.4], [5, 5.0, 7.0], [17, 3.4, 1.0], [9, 5.2, -8.0], [-11, 4.6, -7]];
/** Shows its back to the viewer, whichever way it swims. */
export function mantaAt(tide: Tide): Place | null {
  const near = comes(tide, MANTA_FROM, 0, MANTA_MS);
  if (near < 0) return null;
  const way = tide.tall ? MANTA_TALL : MANTA_WIDE, t = tide.seconds / MANTA_ROUND_S + 0.02, [x, y, z] = roundTrip(way, t), next = roundTrip(way, t + 0.004);
  const yaw = Math.atan2(next[0] - x, next[2] - z), climb = Math.atan2(next[1] - y, Math.hypot(next[0] - x, next[2] - z));
  return place([x - MANTA_FAR * (1 - near), y, z], yaw, 0.95, SHOWS_BACK * Math.sin(yaw), SHOWS_BACK * Math.cos(yaw) - climb);
}

// ── moon jellies ────────────────────────────────────────────────────────────
const JELLIES_FROM = 0.6, JELLY_MS = 6_000, JELLY_EVERY_MS = 900, JELLY_DEEP = 9;
type JellySpot = readonly [x: number, y: number, z: number, size: number];
const JELLIES: readonly JellySpot[] = [[-7.6, 0.6, 3.0, 1.25], [-6.2, -3.4, 5.4, 0.95], [-8.0, -6.4, 2.2, 1.05], [7.9, -1.4, 0.5, 1.0], [4.0, 0.4, 5.0, 0.75], [-5.6, 5.4, 4.0, 0.8], [8.2, 4.6, -1.0, 0.9]];
const JELLIES_WIDE: readonly JellySpot[] = [[-13.5, 3.6, 4.0, 1.3], [-19.0, -1.8, 2.0, 1.15], [13.8, 2.6, 3.6, 1.2], [18.2, -3.4, 4.4, 1.05], [23.0, 4.2, 0.0, 1.3], [-25.0, 4.0, 1.0, 1.2]];
export const MOST_JELLIES = JELLIES.length + JELLIES_WIDE.length;
interface Jelly { readonly place: Place; readonly index: number }
export function jelliesAt(tide: Tide): readonly Jelly[] {
  const s = tide.seconds;
  return (tide.tall ? JELLIES : [...JELLIES, ...JELLIES_WIDE]).flatMap(([x, y, z, size], index) => {
    const near = comes(tide, JELLIES_FROM, index * JELLY_EVERY_MS, JELLY_MS);
    if (near < 0) return [];
    const at: Vec3 = [x + 0.35 * Math.sin(s * 0.16 + index * 2), y - JELLY_DEEP * (1 - near) + 0.45 * Math.sin(s * 0.34 + index * 1.7), z + 0.3 * Math.sin(s * 0.13 + index)];
    return [{ index, place: place(at, index, size * (0.3 + 0.7 * near), 0.18 * Math.sin(s * 0.21 + index * 3)) }];
  });
}

// ── the divers ──────────────────────────────────────────────────────────────
/** Where each of them works in every chapter, and at the end. */
const COPPER: readonly Vec3[] = [[-6.6, 4.6, 3.8], [-6.2, 3.2, 4.8], [-6.5, 1.5, 4.6], [3.2, -2.9, 5.8], [-6.6, -2.0, 5.2], [-6.9, -4.0, 5.2], [-6.7, 2.7, 4.6], [-6.4, -5.6, 6.0], [-5.4, -7.4, 8.0], [-4.1, -8.6, 9.2], [5.9, 2.6, 7.4]];
const AMBER: readonly Vec3[] = [[3.4, 4.7, 5.0], [3.2, 3.4, 5.4], [2.6, -0.4, 5.8], [3.0, 2.2, 5.6], [3.3, -1.2, 5.8], [3.4, -2.6, 5.8], [3.3, -5.4, 5.6], [3.2, -6.4, 6.2], [4.6, -7.8, 8.4], [5.3, -9.3, 9.4], [-4.4, 0.4, 7.4]];
interface Diver { readonly pose: 'reach' | 'swim'; readonly sash: string; readonly spots: readonly Vec3[] }
export const DIVERS: readonly Diver[] = [{ pose: 'reach', sash: '#ff5a7a', spots: COPPER }, { pose: 'swim', sash: '#ffc23c', spots: AMBER }];
const DIVER_SIZE = 1.05, MOVE_MS = 5_000, MOVE_SHARE = 0.4, OUTWARD = 2.2, TENTHS = 10;
const towardsSpire = ([x]: Vec3): number => x < MID ? 1.1 : -0.95;

/** `to`: number of the spot; `t`: 0 to 1 on the way to it. */
function between(spots: readonly Vec3[], to: number, t: number): { readonly at: Vec3; readonly yaw: number; readonly moving: number } {
  const b = spots[to]!, a = spots[to - 1] ?? b, on = smoothstep(0, 1, t), swims = to > 0 ? smoothstep(0, 0.25, t) * (1 - smoothstep(0.75, 1, t)) : 0;
  const at: Vec3 = [lerp(a[0], b[0], on), lerp(a[1], b[1], on), lerp(a[2], b[2], on) + (to > 0 ? OUTWARD * Math.sin(Math.PI * on) : 0)];
  return { at, moving: swims, yaw: turn(turn(towardsSpire(a), towardsSpire(b), on), Math.atan2(b[0] - a[0], b[2] - a[2] + 0.01), swims * 0.85) };
}
export function diverAt(index: number, tide: Tide): Place {
  const { spots } = DIVERS[index]!, over = tide.finaleMs > 0, tenth = tide.durationMs / TENTHS, chapter = Math.min(TENTHS - 1, Math.floor(tide.elapsedMs / tenth));
  const since = over ? tide.finaleMs : tide.started ? sinceStart(tide, chapter * tenth) : 0, t = tide.calm ? 1 : since / (over ? MOVE_MS : Math.min(MOVE_MS, tenth * MOVE_SHARE));
  const { at: [x, y, z], yaw, moving } = between(spots, over ? TENTHS : chapter, t), s = tide.seconds, k = index * 2.4;
  return place([x + 0.18 * Math.sin(s * 0.6 + k), y + 0.16 * Math.sin(s * 0.9 + k), z + 0.10 * Math.sin(s * 0.5 + k)], yaw + 0.10 * Math.sin(s * 0.4 + k), DIVER_SIZE, 0.05 * Math.sin(s * 0.7 + k), 0.12 * moving);
}
