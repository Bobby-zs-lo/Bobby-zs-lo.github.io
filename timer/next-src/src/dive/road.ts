// Barcarole's body is one long straight model. This is the road on which it
// lies: first the sleeping coils around the spire, then the way under the bell,
// around the spire again and through the waves. At zero it swims along it.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { add3, mix3, place, turn, type Place, type Vec3 } from '../core/place.ts';
import { MID, SURFACE } from './water.ts';

type Row = readonly [x: number, y: number, z: number, upX: number, upY: number, upZ: number];
const RAD = Math.PI / 180;

function between(at: number, stops: readonly number[], values: readonly number[]): number {
  const k = Math.min(stops.length - 2, Math.max(0, stops.findLastIndex(s => s <= at)));
  return lerp(values[k]!, values[k + 1]!, clamp01((at - stops[k]!) / (stops[k + 1]! - stops[k]!)));
}
/** The sleeping coils. `degrees`: 0, 360 and 720 are in front. */
function coil(degrees: number): Row {
  const a = degrees * RAD, y = between(degrees, [-215, 0, 360, 720, 900, 990], [6.4, 3.2, -2.5, -8.1, -10.8, -11.2]);
  const thick = between(degrees, [-215, -190, -120, 0, 360, 720, 990], [0.04, 0.22, 0.52, 0.92, 1.14, 1.26, 1.22]), far = 2.5 + thick + 0.25 * Math.max(0, (degrees - 760) / 230);
  return [MID + Math.sin(a) * far, y, Math.cos(a) * far, Math.sin(a) * 0.45, 1, Math.cos(a) * 0.45];
}
/** The wide coils of the way up. */
function climb(degrees: number): Row {
  const a = degrees * RAD, u = (degrees - 60) / 640, far = 3.9 + 0.6 * u + 0.5 * Math.sin(a * 1.3);
  return [MID + Math.sin(a) * far, -9.4 + 13.6 * u, Math.cos(a) * far, Math.sin(a) * 0.5, 1, Math.cos(a) * 0.5];
}
const steps = (from: number, to: number, by: number): number[] => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, k) => from + k * by);
const NECK: readonly Row[] = [[-5.5, -11.25, 2.6, -0.2, 1, 0.1], [-4.6, -11.25, 4.9, -0.1, 1, 0.1], [-2.6, -11.25, 6.0, 0, 1, 0.1], [-0.8, -11.15, 6.2, 0, 1, 0.1], [0.35, -10.95, 6.15, 0, 1, 0.1]];
const UNDER_THE_BELL: readonly Row[] = [[2.8, -10.9, 6.9, 0, 1, 0.1], [5.2, -10.4, 5.6, 0.1, 1, 0.1], [6.0, -9.4, 2.9, 0.2, 1, 0], [4.4, -8.5, -1.2, 0.3, 1, -0.1]];
const THROUGH_THE_WAVES: readonly Row[] = [
  [1.6, 5.9, 4.4, 0.3, 1, 0.5], [5.2, 7.7, 2.0, 0.4, 1, 0.2], [6.8, 9.6, -1.4, 0.3, 1, 0], [4.8, 10.2, -4.2, 0, 1, -0.1], [0.8, 8.4, -5.6, 0, 1, -0.2], [-3.0, 6.4, -4.6, -0.3, 1, -0.2], [-6.0, 6.0, -1.6, -1, 0.5, -0.1],
  [-6.9, 8.4, 0.3, -1, 0.1, -0.1], [-7.1, 11.6, 0.9, -1, 0.2, -0.2], [-6.3, 14.6, 1.3, -0.9, 0.6, -0.3], [-4.4, 16.6, 1.3, -0.3, 1, -0.3], [-2.2, 16.8, 1.4, 0.1, 1, -0.2], [-0.7, 16.0, 2.0, 0.2, 1, -0.1],
];
const ROWS: readonly Row[] = [...steps(-215, 985, 15).map(coil), ...NECK, ...UNDER_THE_BELL, ...steps(150, 690, 15).map(climb), ...THROUGH_THE_WAVES];

/** How long the model is, from the tip of the tail to the neck; art/dive/leviathan.py knows it too. */
export const LONG = 86.51;
const FINE = 12;
export const SAMPLES = 1024;

function smooth(rows: readonly Row[]): number[][] {
  const row = (i: number): readonly number[] => rows[Math.min(rows.length - 1, Math.max(0, i))]!, out: number[][] = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const [a, b, c, d] = [row(i - 1), row(i), row(i + 1), row(i + 2)];
    for (let k = 0; k < FINE; k++) {
      const t = k / FINE;
      out.push(b.map((v, n) => 0.5 * (2 * v + (c[n]! - a[n]!) * t + (2 * a[n]! - 5 * v + 4 * c[n]! - d[n]!) * t * t + (3 * v - a[n]! - 3 * c[n]! + d[n]!) * t ** 3)));
    }
  }
  return [...out, [...row(rows.length - 1)]];
}
interface Road { readonly long: number; /** x, y, z and 0, per sample. */ readonly at: Float32Array; readonly up: Float32Array }
/** The same line with points at equal distances. */
function evenly(line: readonly (readonly number[])[]): { readonly long: number; readonly points: number[][] } {
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1]! + Math.hypot(line[i]![0]! - line[i - 1]![0]!, line[i]![1]! - line[i - 1]![1]!, line[i]![2]! - line[i - 1]![2]!));
  const long = far.at(-1)!, points: number[][] = [];
  for (let i = 0, k = 0; i < SAMPLES; i++) {
    const s = long * i / (SAMPLES - 1);
    while (k < far.length - 2 && far[k + 1]! < s) k++;
    const t = clamp01((s - far[k]!) / (far[k + 1]! - far[k]!));
    points.push(line[k]!.map((p, n) => lerp(p, line[k + 1]![n]!, t)));
  }
  return { long, points };
}
const ROUND = 8;
/** Takes the corners off: every point becomes the soft mean of its neighbours. The ends stay. */
function rounded(points: readonly (readonly number[])[]): number[][] {
  return points.map((p, i) => {
    const reach = Math.min(ROUND, i, points.length - 1 - i), sum = p.map(() => 0);
    let all = 0;
    for (let k = -reach; k <= reach; k++) { const w = Math.exp(-4 * (k / (reach + 1)) ** 2); all += w; points[i + k]!.forEach((v, n) => { sum[n]! += v * w; }); }
    return sum.map(v => v / all);
  });
}
function measured(): Road {
  const { long, points } = evenly(rounded(evenly(smooth(ROWS)).points)), at = new Float32Array(SAMPLES * 4), up = new Float32Array(SAMPLES * 4);
  points.forEach((v, i) => { at.set([v[0]!, v[1]!, v[2]!, 0], i * 4); up.set([v[3]!, v[4]!, v[5]!, 0], i * 4); });
  return { long, at, up };
}
/** For the graphics chip as well: dive/scene/materials.ts reads the same samples. */
export const ROAD = measured();
export const ROAD_LONG = ROAD.long;
/** How far Barcarole swims at the end. */
export const TRAVEL = ROAD_LONG - LONG;

// ── a place on the road ─────────────────────────────────────────────────────
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (v: Vec3): Vec3 => { const n = Math.hypot(...v) || 1; return [v[0] / n, v[1] / n, v[2] / n]; };
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const upright = (v: Vec3, way: Vec3): Vec3 => { const k = dot(v, way); return unit([v[0] - way[0] * k, v[1] - way[1] * k, v[2] - way[2] * k]); };

export interface Spot { readonly at: Vec3; readonly ahead: Vec3; readonly up: Vec3; readonly side: Vec3 }
function sampled(from: Float32Array, s: number): Vec3 {
  const x = clamp01(s / ROAD_LONG) * (SAMPLES - 1), i = Math.min(SAMPLES - 2, Math.floor(x)), t = x - i, v = (n: number) => lerp(from[i * 4 + n]!, from[(i + 1) * 4 + n]!, t);
  return [v(0), v(1), v(2)];
}
const LOOK = 0.25;
export function onRoad(s: number): Spot {
  const at = sampled(ROAD.at, s), a = sampled(ROAD.at, Math.max(0, s - LOOK)), b = sampled(ROAD.at, Math.min(ROAD_LONG, s + LOOK));
  const ahead = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), up = upright(sampled(ROAD.up, s), ahead);
  return { at, ahead, up, side: cross(up, ahead) };
}
/** What stands out of the sea rocks slowly: along x, y and z as [how far, how fast, begin]. */
export const ROCKS = [[0.30, 0.8, 0], [0.20, 0.62, 1], [0.16, 0.5, 2]] as const;
export const ROCKS_FROM = SURFACE - 1, ROCKS_FULL = SURFACE + 7;
/** `free`: 0 to 1. The shader of dive/scene/leviathan.ts does the same. */
export function rocked(at: Vec3, seconds: number, free: number): Vec3 {
  const k = free * smoothstep(ROCKS_FROM, ROCKS_FULL, at[1]);
  return at.map((v, i) => v + k * ROCKS[i]![0] * Math.sin(seconds * ROCKS[i]![1] + ROCKS[i]![2])) as unknown as Vec3;
}

// ── the head ────────────────────────────────────────────────────────────────
const ASLEEP = place([1.10, -10.85, 6.25], 1.12, 1.72, -0.05, 0.05), RISEN = place([0.05, 15.30, 2.60], 0.78, 2.15, 0, 0.22);
const BEFORE_NECK = 0.85, LEAVES = 5, ARRIVES = 9, HEADING = 4;
/** Which way it looks: the way ahead, seen over a longer piece, so that it does not spin where the road stands upright. */
function headingAt(s: number): number {
  let x = 0, z = 0;
  for (let d = -HEADING; d <= HEADING; d += HEADING / 4) { const { ahead } = onRoad(Math.min(ROAD_LONG, s + d)); x += ahead[0]; z += ahead[2]; }
  return Math.atan2(x, z);
}
const away = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** Every place of the head is measured from the end of the neck, so that it never leaves it. */
const LYING: Place = { ...ASLEEP, at: away(ASLEEP.at, onRoad(LONG).at) }, STANDING: Place = { ...RISEN, at: away(RISEN.at, onRoad(ROAD_LONG).at) };
function swimming(moved: number): Place {
  const { ahead } = onRoad(LONG + moved), size = lerp(ASLEEP.scale, RISEN.scale, moved / TRAVEL);
  return place([ahead[0] * BEFORE_NECK, ahead[1] * BEFORE_NECK, ahead[2] * BEFORE_NECK], headingAt(LONG + moved), size, 0, -Math.asin(ahead[1]));
}
const blended = (a: Place, b: Place, t: number): Place =>
  ({ at: mix3(a.at, b.at, t), yaw: turn(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), roll: lerp(a.roll, b.roll, t), scale: lerp(a.scale, b.scale, t) });
export function headAt(moved: number): Place {
  if (moved <= 0) return ASLEEP;
  const free = blended(LYING, swimming(moved), smoothstep(0, LEAVES, moved)), now = blended(free, STANDING, smoothstep(TRAVEL - ARRIVES, TRAVEL, moved));
  return { ...now, at: add3(onRoad(LONG + moved).at, now.at) };
}

// ── the seals on the body ───────────────────────────────────────────────────
/** The nearest place of the sleeping body to a point. */
function nearest(to: readonly number[]): number {
  let best = 0, least = Infinity;
  for (let s = 0; s <= LONG; s += 0.05) { const at = sampled(ROAD.at, s), far = Math.hypot(at[0] - to[0]!, at[1] - to[1]!, at[2] - to[2]!); if (far < least) { least = far; best = s; } }
  return best;
}
/** Three on every coil in front, counted from the tail. */
export const SEAL_AT: readonly number[] = [0, 1, 2].flatMap(k => [-36, 0, 36].map(a => nearest(coil(360 * k + a))));
/** At the end: eight on the parts that are in front under water, one on the neck. */
function riseSpots(): readonly number[] {
  const open = steps(0, LONG, 0.1).filter(q => { const { at: [, y, z], ahead } = onRoad(TRAVEL + q); return z > 1.9 && y < SURFACE - 2 && Math.abs(ahead[2]) < 0.6; }), pick = (k: number) => open[Math.round((0.06 + 0.88 * k / 7) * (open.length - 1))]!;
  const neck = steps(LONG * 0.7, LONG, 0.1).reduce((a, b) => { const far = (q: number) => { const p = onRoad(TRAVEL + q).at; return Math.hypot(p[0] + 6.8, p[1] - 13.3); }; return far(b) < far(a) ? b : a; });
  return [...Array.from({ length: 8 }, (_, k) => pick(k)), neck];
}
const SEAL_TO = riseSpots();
/** Which way round the body a seal looks, as an angle from its back. */
function facing(s: number, way: Vec3): number {
  const { ahead, up, side } = onRoad(s), n = upright(way, ahead);
  return Math.atan2(dot(n, side), dot(n, up));
}
const ASLEEP_ANGLE = SEAL_AT.map(q => { const [x, , z] = onRoad(q).at; return facing(q, [(x - MID) * 0.5, 0.32, z * 0.5 + 1.6]); }), RISEN_ANGLE = SEAL_TO.map(q => facing(TRAVEL + q, [0, 0.12, 1]));

/** How thick the body is there: the table of art/dive/leviathan.py. */
const THICK = [0.04, 0.482, 0.749, 0.933, 0.976, 1.018, 1.06, 1.102, 1.141, 1.164, 1.186, 1.208, 1.23, 1.252, 1.254, 1.244, 1.235, 1.226, 1.195, 1.068, 0.84];
function thickAt(q: number): number {
  const x = clamp01(q / LONG) * (THICK.length - 1), i = Math.min(THICK.length - 2, Math.floor(x));
  return lerp(THICK[i]!, THICK[i + 1]!, x - i);
}
interface OnBody { readonly at: Vec3; /** Out of the skin. */ readonly out: Vec3; readonly up: Vec3; readonly size: number }
/** A seal while Barcarole has swum `share` (0 to 1) of its way. It slides along the skin to its place of the end. */
export function sealAt(seal: number, share: number): OnBody {
  const t = smoothstep(0, 1, share), q = lerp(SEAL_AT[seal]!, SEAL_TO[seal]!, t), angle = turn(ASLEEP_ANGLE[seal]!, RISEN_ANGLE[seal]!, t);
  const { at, ahead, up, side } = onRoad(q + share * TRAVEL), s = Math.sin(angle), c = Math.cos(angle), out: Vec3 = [side[0] * s + up[0] * c, side[1] * s + up[1] * c, side[2] * s + up[2] * c];
  const r = thickAt(q) * 1.04, top = upright([0, 1, 0], out);
  return { at: add3(at, [out[0] * r, out[1] * r, out[2] * r]), out, up: Number.isFinite(top[0]) && Math.abs(out[1]) < 0.98 ? top : ahead, size: 0.60 * Math.sqrt(thickAt(q)) };
}

// ── the seam between stone and life ─────────────────────────────────────────
const AHEAD_OF_SEAL = 0.55, QUICK = 0.14;
const MARKS = [0, ...SEAL_AT, LONG], GRID = 0.05;
/** Behind the spire nobody sees the seam, so it hurries there. Sums up how much time each piece of the body deserves. */
const PACE = ((): readonly number[] => {
  const sum = [0];
  for (let s = GRID; s <= LONG + GRID; s += GRID) { const [x, , z] = sampled(ROAD.at, s), behind = smoothstep(1.2, -1.4, z) * smoothstep(4.4, 3.0, Math.abs(x - MID)); sum.push(sum.at(-1)! + GRID * lerp(1, QUICK, behind)); }
  return sum;
})();
const paceAt = (s: number): number => { const x = s / GRID, i = Math.min(PACE.length - 2, Math.floor(x)); return lerp(PACE[i]!, PACE[i + 1]!, x - i); };
/** Up to where the body is awake when `growth` (0 to 1) has woken; with every tenth it has just passed a seal. */
export function frontAt(growth: number): number {
  const x = clamp01(growth) * SEALS_AND_NECK, k = Math.min(SEALS_AND_NECK - 1, Math.floor(x)), want = lerp(paceAt(MARKS[k]!), paceAt(MARKS[k + 1]!), x - k);
  let low = MARKS[k]!, high = MARKS[k + 1]!;
  for (let i = 0; i < 24; i++) { const mid = (low + high) / 2; if (paceAt(mid) < want) low = mid; else high = mid; }
  return low + AHEAD_OF_SEAL;
}
const SEALS_AND_NECK = MARKS.length - 1;
