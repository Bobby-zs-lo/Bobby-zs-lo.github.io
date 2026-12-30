// Joints and directions of figures that move. The same conventions as in the drawings:
// a way is a set of three directions (sideways, up, front), and a part that hangs
// on a joint is written down in those directions.
import type { Vec3 } from './place.ts';

export type Way = readonly [side: Vec3, up: Vec3, front: Vec3];
/** Where a part sits, how it is turned and how large it is. */
export interface Joint { readonly at: Vec3; readonly way: Way; readonly scale: number }

export const sub3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale3 = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
/** a + b * k */
export const plus = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const dot3 = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross3 = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const long3 = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
/** Length one; `other` when there is no direction at all. */
export function unit3(a: Vec3, other: Vec3 = [0, 1, 0]): Vec3 {
  const l = long3(a);
  return l > 1e-9 ? [a[0] / l, a[1] / l, a[2] / l] : other;
}

/** The way of a part that points up along `up` and looks to `front` as well as it can. */
export function basis(up: Vec3, front: Vec3): Way {
  const y = unit3(up), across = cross3(y, front), x = long3(across) > 1e-6 ? unit3(across) : unit3(cross3(y, Math.abs(y[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]));
  return [x, y, cross3(x, y)];
}
/** Pitch nods forward, yaw turns, roll tilts to the side. */
export function turned(pitch: number, yaw = 0, roll = 0): Way {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw), cr = Math.cos(roll), sr = Math.sin(roll);
  const tilt: Way = [[1, 0, 0], [0, cp, sp], [0, -sp, cp]], round: Way = [[cy, 0, -sy], [0, 1, 0], [sy, 0, cy]], lean: Way = [[cr, sr, 0], [-sr, cr, 0], [0, 0, 1]];
  return within(within(lean, tilt), round);
}
/** A direction that is given in the directions of a way, in the world. */
export const along = (way: Way, v: Vec3): Vec3 => [
  v[0] * way[0][0] + v[1] * way[1][0] + v[2] * way[2][0], v[0] * way[0][1] + v[1] * way[1][1] + v[2] * way[2][1], v[0] * way[0][2] + v[1] * way[1][2] + v[2] * way[2][2],
];
/** The other way round: a direction in the world, in the directions of a way. */
export const seenFrom = (way: Way, v: Vec3): Vec3 => [dot3(way[0], v), dot3(way[1], v), dot3(way[2], v)];
/** A way that is given in the directions of another. */
export const within = (inner: Way, outer: Way): Way => [along(outer, inner[0]), along(outer, inner[1]), along(outer, inner[2])];
/** Where a point of a part is in the world. */
export const pointOf = ({ at, way, scale }: Joint, p: Vec3): Vec3 => plus(at, along(way, p), scale);

export interface Limb { readonly middle: Vec3; readonly end: Vec3 }
const NEARLY = 0.999;
/** Two bones from `root` towards `target`, bent towards `pole`. The end is as near to the target as the bones can reach. */
export function limb(root: Vec3, target: Vec3, a: number, b: number, pole: Vec3): Limb {
  const way = sub3(target, root), d = unit3(way), reach = Math.max(Math.abs(a - b) * 1.001 + 1e-6, Math.min(long3(way), (a + b) * NEARLY));
  const x = (a * a - b * b + reach * reach) / (2 * reach), side = unit3(plus(pole, d, -dot3(pole, d)), basis(d, [0, 0, 1])[0]);
  return { middle: plus(plus(root, d, x), side, Math.sqrt(Math.max(0, a * a - x * x))), end: plus(root, d, reach) };
}

/** Softly from one way to another; both stay at right angles. */
export function blendWay(a: Way, b: Way, t: number): Way {
  const between = (p: Vec3, q: Vec3): Vec3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  return t <= 0 ? a : t >= 1 ? b : basis(between(a[1], b[1]), between(a[2], b[2]));
}
