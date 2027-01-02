// How the rider sits on every mount. One unit is his height; left is +x, front is
// +z. Places are measured in the space of the mount when it stands, hips and all.
import { mix3, type Vec3 } from '../core/place.ts';
import { lerp } from '../core/ease.ts';

export interface Pose {
  readonly hips: Vec3; readonly spine: Vec3; readonly chest: Vec3; readonly look: Vec3;
  readonly leftFoot: Vec3; readonly rightFoot: Vec3; readonly leftToe: Vec3; readonly rightToe: Vec3; readonly knees: Vec3;
  readonly leftHand: Vec3; readonly leftElbow: Vec3; readonly rightHand: Vec3; readonly rightElbow: Vec3;
  /** Where the lance points. */
  readonly lance: Vec3;
  /** The cape: directions along its length, its length, and half its width at the neck and at the end. */
  readonly cape: readonly [Vec3, Vec3, Vec3, Vec3, Vec3]; readonly long: number; readonly wide: readonly [number, number];
  /** 0 to 1: how much of the swaying of the mount he takes up with his knees. */
  readonly calm: number;
}
const FLOWS: Pose['cape'] = [[0, -0.90, -0.90], [0, -0.14, -1], [0.04, 0.24, -1], [0, 0.34, -1], [-0.06, 0.10, -1]];
const BASE: Pose = {
  hips: [0, 0.9, -0.02], spine: [0, 0.90, 0.42], chest: [-0.35, 0, 1], look: [-0.06, 0.10, 1], leftFoot: [0.235, 0.545, 0.02], rightFoot: [-0.235, 0.545, 0.02], leftToe: [0.1, -0.1, 1], rightToe: [-0.1, -0.1, 1], knees: [0.6, 0.5, 1],
  leftHand: [0.05, 0.965, 0.31], leftElbow: [0.7, -0.5, -0.3], rightHand: [-0.27, 1.20, 0.17], rightElbow: [-0.8, -0.4, -0.5], lance: [-0.05, 0.50, 0.86], cape: FLOWS, long: 1.30, wide: [0.125, 0.50], calm: 0.55,
};
const pose = (change: Partial<Pose>): Pose => ({ ...BASE, ...change });
/** The same seat higher or lower, further ahead and wider: for a broader back. */
const moved = (p: Pose, [x, y, z]: Vec3, feetUp = 0): Pose => {
  const on = (v: Vec3, side: number): Vec3 => [v[0] + x * side, v[1] + y + feetUp * Math.abs(side), v[2] + z];
  return { ...p, hips: on(p.hips, 0), leftFoot: on(p.leftFoot, 1), rightFoot: on(p.rightFoot, -1), leftHand: on(p.leftHand, 0), rightHand: on(p.rightHand, 0) };
};
const LION = pose({ hips: [0, 1.115, -0.02], spine: [0, 0.80, 0.60], leftFoot: [0.300, 0.760, -0.08], rightFoot: [-0.300, 0.760, -0.08], leftToe: [0.1, -0.3, 1], rightToe: [-0.1, -0.3, 1], leftHand: [0.05, 1.19, 0.32], rightHand: [-0.27, 1.36, 0.20], rightElbow: [-0.8, -0.1, -0.7], lance: [-0.06, 0.52, 0.85], cape: [[0, -0.9, -0.8], [0, -0.4, -1], [0.04, 0.08, -1], [0, 0.32, -1], [-0.06, 0.12, -1]] });
const TALL = pose({ hips: [0, 1.735, 0.25], spine: [0, 0.97, 0.22], chest: [-0.45, 0, 1], look: [-0.06, 0.14, 1], leftFoot: [0.300, 1.39, 0.31], rightFoot: [-0.300, 1.39, 0.31], leftToe: [0.2, -0.1, 1], rightToe: [-0.2, -0.1, 1], leftHand: [0.07, 1.83, 0.58], rightHand: [-0.25, 2.10, 0.36], rightElbow: [-0.8, -0.1, -0.5], lance: [-0.14, 0.82, 0.55], long: 1.35, wide: [0.125, 0.52], calm: 0.7 });

export const POSES = {
  bike: pose({ hips: [0, 0.495, -0.235], spine: [0, 0.66, 0.75], chest: [-0.30, 0, 1], look: [-0.10, 0.06, 1], leftFoot: [0.135, 0.265, -0.20], rightFoot: [-0.135, 0.265, -0.20], leftToe: [0, -0.35, 0.9], rightToe: [0, -0.35, 0.9], leftHand: [0.195, 0.575, 0.245], rightHand: [-0.27, 0.80, 0.12], rightElbow: [-0.8, -0.2, -0.6], lance: [-0.12, 0.46, 0.88], cape: [[0, -0.55, -0.9], [0, -0.05, -1], [0.05, 0.30, -1], [0, 0.22, -1], [-0.05, -0.02, -1]], long: 1.25, wide: [0.12, 0.44], calm: 0 }),
  horse: BASE,
  /** He stands in the car and leans into the reins. */
  car: pose({ hips: [0, 0.800, -0.06], spine: [0, 0.96, 0.28], look: [-0.06, 0.10, 1], leftFoot: [0.10, 0.345, 0.07], rightFoot: [-0.13, 0.345, -0.17], leftToe: [0.15, 0, 1], rightToe: [-0.45, 0, 1], knees: [0.3, 0, 1], leftHand: [0.08, 0.945, 0.24], rightHand: [-0.29, 1.07, 0.12], calm: 0.8 }),
  lion: LION,
  mammoth: moved(TALL, [0.10, -0.13, -0.25], 0.07),
  saurian: moved(TALL, [0.045, 0.11, 0]),
  dragon: moved(LION, [0.02, -0.066, 0.36]),
  /** On the rearing horse: the lance goes up to the star. */
  stars: pose({ hips: [0, 0.9, -0.02], spine: [0, 0.99, 0.10], chest: [-0.50, 0, 1], look: [-0.10, 0.55, 1], rightHand: [-0.20, 1.38, 0.20], rightElbow: [-0.9, 0.2, -0.3], lance: [-0.06, 0.98, 0.16], cape: [[0, -1, -0.55], [0, -0.65, -1], [0.05, -0.05, -1], [0, 0.32, -1], [-0.06, 0.16, -1]], long: 1.45, wide: [0.125, 0.56], calm: 0.72 }),
} as const satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0 || a === b) return a;
  if (t >= 1) return b;
  const v = (k: 'hips' | 'spine' | 'chest' | 'look' | 'leftFoot' | 'rightFoot' | 'leftToe' | 'rightToe' | 'knees' | 'leftHand' | 'leftElbow' | 'rightHand' | 'rightElbow' | 'lance'): Vec3 => mix3(a[k], b[k], t), c = (i: 0 | 1 | 2 | 3 | 4): Vec3 => mix3(a.cape[i], b.cape[i], t);
  return {
    hips: v('hips'), spine: v('spine'), chest: v('chest'), look: v('look'), leftFoot: v('leftFoot'), rightFoot: v('rightFoot'), leftToe: v('leftToe'), rightToe: v('rightToe'), knees: v('knees'),
    leftHand: v('leftHand'), leftElbow: v('leftElbow'), rightHand: v('rightHand'), rightElbow: v('rightElbow'), lance: v('lance'), cape: [c(0), c(1), c(2), c(3), c(4)], long: lerp(a.long, b.long, t), wide: [lerp(a.wide[0], b.wide[0], t), lerp(a.wide[1], b.wide[1], t)], calm: lerp(a.calm, b.calm, t),
  };
}
