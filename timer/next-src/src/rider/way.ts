// The curve of the road. The rider stays where he is; road and land come towards
// him along this one line. It runs from behind him in a long bend up to the first star.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { basis, long3, plus, scale3, sub3, unit3, type Way } from '../core/rig.ts';

/** From the rider so far back and so far ahead, in metres of road. */
export const BEHIND = -30, FAR = 190;
// ── the drawing: places in its picture, and its camera ──────────────────────
const HALF = Math.tan(26 * Math.PI / 180), ASPECT = 780 / 1688, UP = 0.17 * HALF;
const PITCH = Math.atan(UP), LOOK: Vec3 = [0, Math.sin(PITCH), -Math.cos(PITCH)], TOP: Vec3 = [0, Math.cos(PITCH), Math.sin(PITCH)];
/** The eye of the drawing, seen from the ground under the horse. */
export const EYE: Vec3 = [0.426, 2.1, 8.57];
const spot = (x: number, y: number, far: number): Vec3 => plus(plus(plus(EYE, LOOK, far), [1, 0, 0], x * far * HALF * ASPECT), TOP, y * far * HALF);
/** Where the first star stands: a direction, the same from everywhere. */
export const STAR: Vec3 = unit3(sub3(spot(0.16, 0.27, 1), EYE));
/** He rides to the right, and the road behind him is straight. */
const HEADING = 0.96, STRAIGHT: Vec3 = [Math.sin(HEADING), 0, -Math.cos(HEADING)];
/** Near him it swings out to the right, so that we see him and his mount from the side. */
const BEND: readonly Vec3[] = [[5.0, 0, -5.2], [7.5, 0, -12.2], [8.2, 0.1, -21], [7.5, 0.5, -31]];
const DRAWN: readonly Vec3[] = [[0.22, -0.165, 60], [-0.34, -0.055, 86], [-0.46, 0.065, 114], [-0.10, 0.175, 144], [0.15, 0.262, 182]].map(([x, y, far]) => spot(x!, y!, far!));

/** A smooth line through points that need not lie at even distances. */
function through(points: readonly Vec3[], t: number): Vec3 {
  const k = Math.min(points.length - 2, Math.max(0, Math.floor(t))), u = t - k, p = (i: number): Vec3 => points[Math.min(points.length - 1, Math.max(0, i))]!, [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)];
  const long = long3(sub3(c, b)), left = long3(sub3(b, a)) || long, right = long3(sub3(d, c)) || long;
  const on = (i: 0 | 1 | 2): number => {
    const m = (c[i] - b[i]) / long, m0 = ((b[i] - a[i]) / left * long + m * left) / (left + long) * long, m1 = (m * right + (d[i] - c[i]) / right * long) / (right + long) * long;
    return (2 * u ** 3 - 3 * u * u + 1) * b[i] + (u ** 3 - 2 * u * u + u) * m0 + (3 * u * u - 2 * u ** 3) * c[i] + (u ** 3 - u * u) * m1;
  };
  return [on(0), on(1), on(2)];
}
/** The same line with a point every `step` metres; the one with number `zero` has the distance 0. */
function even(line: readonly Vec3[], zero: number, step: number, from: number, count: number): readonly Vec3[] {
  const far = [0];
  for (let i = 1; i < line.length; i++) far.push(far[i - 1]! + long3(sub3(line[i]!, line[i - 1]!)));
  let k = 0;
  return Array.from({ length: count }, (_, n) => {
    const s = far[zero]! + from + n * step;
    while (k < far.length - 2 && far[k + 1]! < s) k++;
    return mix3(line[k]!, line[k + 1]!, (s - far[k]!) / (far[k + 1]! - far[k]!));
  });
}
const softer = (line: readonly Vec3[]): readonly Vec3[] => line.map((p, i) => i === 0 || i === line.length - 1 ? p : plus(scale3(p, 0.5), plus(line[i - 1]!, line[i + 1]!, 1), 0.25));
const STEP = 2, SPARE = 3, POINTS = (FAR - BEHIND) / STEP + 1 + 2 * SPARE, SOFTER = 10;
/** The line with a point every other metre, and a few more at both ends. */
const LINE: readonly Vec3[] = (() => {
  const back = [-60, -48, -36, -24, -12, 0].map(s => scale3(STRAIGHT, s)), last = DRAWN[DRAWN.length - 1]!, points = [...back, ...BEND, ...DRAWN, plus(last, STAR, 30)], FINE = 60;
  let line = even(Array.from({ length: (points.length - 1) * FINE + 1 }, (_, i) => through(points, i / FINE)), 5 * FINE, STEP, BEHIND - 8 * STEP, POINTS + 16);
  for (let i = 0; i < SOFTER; i++) line = softer(line);
  const zero = (8 * STEP - BEHIND) / STEP, here = line[zero]!;
  return even(line.map(p => sub3(p, here)), zero, STEP, BEHIND - SPARE * STEP, POINTS);
})();
/** Where the road is, `s` metres ahead of the rider. */
export const wayAt = (s: number): Vec3 => through(LINE, (Math.min(FAR, Math.max(BEHIND, s)) - BEHIND) / STEP + SPARE);
/** The direction in which he rides. */
export const AHEAD: Vec3 = (() => { const [x, , z] = sub3(wayAt(1), wayAt(-1)); return unit3([x, 0, z]); })();
const LEAN = 7;
/** Across, up and along: the road leans into its bends. */
export function wayOfRoad(s: number): Way {
  const d = unit3(sub3(wayAt(s + 1.5), wayAt(s - 1.5))), a = unit3(sub3(wayAt(s - 1), wayAt(s - 4))), b = unit3(sub3(wayAt(s + 4), wayAt(s + 1)));
  return basis(plus([0, 1, 0], sub3(b, a), LEAN * 0.2), d);
}

// ── the land ────────────────────────────────────────────────────────────────
/** The ground lies so far below the road. */
export const GROUND = -7;
/** A place on the ground: so far along the road and so far to its right. */
export function landAt(s: number, x: number): Vec3 {
  const at = Math.min(FAR - BEHIND, Math.max(0, s - BEHIND)) * FINE, k = Math.min(MIDDLES.length - 2, Math.floor(at)), t = at - k, a = MIDDLES[k]!, b = MIDDLES[k + 1]!;
  return [lerp(a[0], b[0], t) + x, GROUND, lerp(a[1], b[1], t)];
}
/** The middle of the road four times a metre: hundreds of things ask for it in every picture. */
const FINE = 4, MIDDLES: readonly (readonly [x: number, z: number])[] = Array.from({ length: (FAR - BEHIND) * FINE + 1 }, (_, i) => { const [x, , z] = wayAt(BEHIND + i / FINE); return [x, z] as const; });

/** The same line for the graphics chip: for even steps of depth, how far along the road that is and where its middle lies. */
export const TABLE = 64, NEAR_Z = wayAt(BEHIND)[2], FAR_Z = wayAt(FAR)[2];
export const WAY_TABLE: readonly (readonly [s: number, x: number])[] = (() => {
  let s = BEHIND;
  return Array.from({ length: TABLE }, (_, i) => { const z = lerp(NEAR_Z, FAR_Z, i / (TABLE - 1)); while (s < FAR && wayAt(s)[2] > z) s += 0.05; return [s, wayAt(s)[0]] as const; });
})();

// ── coming and going ────────────────────────────────────────────────────────
/** Things rise out of the haze at the far end, and are gone long after they have left the picture. */
const RISES_FROM = FAR - 4, WHOLE_AT = FAR - 46;
export const risen = (s: number): number => smoothstep(RISES_FROM, WHOLE_AT, s);
/** A thing that comes back after `round` metres: where it is, and how many times it has come round. */
export function roundAt(start: number, behind: number, round: number): { readonly s: number; readonly lap: number } {
  const q = start - behind, lap = Math.floor((FAR - q) / round);
  return { s: q + lap * round, lap };
}
/** The road gets narrower towards the star. */
export const narrowed = (s: number): number => clamp01((FAR - s) / 78 + 0.02) ** 0.8;
