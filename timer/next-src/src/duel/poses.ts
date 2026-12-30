// The key poses of the fighter. One unit tall, front is +z, the left hand is at +x.
// A pose says where hips, hands and feet are; knees and elbows follow (fighter.ts).
import { lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';

export interface Pose {
  readonly hips: Vec3; readonly spine: Vec3; readonly front: Vec3; readonly chest: Vec3; readonly look: Vec3;
  readonly leftHand: Vec3; readonly leftElbow: Vec3; readonly rightHand: Vec3; readonly rightElbow: Vec3;
  readonly leftFoot: Vec3; readonly leftKnee: Vec3; readonly leftToe: Vec3; readonly rightFoot: Vec3; readonly rightKnee: Vec3; readonly rightToe: Vec3;
  /** Where the sword points, and where its edge looks. */
  readonly blade: Vec3; readonly cut: Vec3;
  /** 1: the left hand holds the sword too. */
  readonly both: number;
}
const AHEAD: Vec3 = [0, 0, 1];
const BASE: Pose = {
  hips: [0, 0.50, 0], spine: [0, 1, 0], front: AHEAD, chest: AHEAD, look: AHEAD,
  leftHand: [0.20, 0.50, 0.06], leftElbow: [0.5, -0.4, -0.7], rightHand: [-0.20, 0.50, 0.06], rightElbow: [-0.5, -0.4, -0.7],
  leftFoot: [0.09, 0.05, 0.05], leftKnee: [0.2, 0, 1], leftToe: [0.15, 0, 1], rightFoot: [-0.09, 0.05, -0.05], rightKnee: [-0.2, 0, 1], rightToe: [-0.25, 0, 1],
  blade: [-0.2, -0.75, 0.6], cut: [0, -0.6, -0.8], both: 0,
};
const pose = (change: Partial<Pose>): Pose => ({ ...BASE, ...change });

/** Legs in the air: one knee up, the other leg trails. */
const FLYING = { leftFoot: [0.12, 0.32, 0.20], leftKnee: [0.4, 0.3, 1], leftToe: [0.1, -0.8, 0.5], rightFoot: [-0.13, 0.20, -0.32], rightToe: [0, -0.9, -0.1], rightKnee: [-0.2, 0, 1] } as const satisfies Partial<Pose>;
const LUNGE = { leftFoot: [0.13, 0.05, 0.30], leftKnee: [0.25, 0, 1], leftToe: [0.15, 0, 1], rightFoot: [-0.17, 0.06, -0.32], rightKnee: [-0.4, 0, 0.9], rightToe: [-0.4, -0.2, 0.9] } as const satisfies Partial<Pose>;

export const POSES = {
  // ── from the drawing ──
  dash: pose({
    hips: [0, 0.39, 0], spine: [0, 0.60, 0.80], front: [-0.15, 0, 1], chest: [-0.55, 0, 1], look: [-0.30, 0.16, 1], leftFoot: [0.07, 0.075, 0.33], leftKnee: [0, 0, 1], leftToe: [0, 0.1, 1], rightFoot: [-0.06, 0.17, -0.42], rightKnee: [0, 0, 1], rightToe: [0, -0.85, 0.5],
    leftHand: [0.22, 0.54, 0.47], leftElbow: [0.8, -0.5, 0], rightHand: [-0.30, 0.46, -0.02], rightElbow: [-0.6, 0.7, -0.4], blade: [-0.42, -0.10, -1], cut: [-0.4, -1, 0],
  }),
  /** The other half of a running step. */
  dashOther: pose({
    hips: [0, 0.40, 0], spine: [0, 0.62, 0.78], front: [0.10, 0, 1], chest: [-0.35, 0, 1], look: [-0.30, 0.16, 1], leftFoot: [0.06, 0.18, -0.40], leftKnee: [0, 0, 1], leftToe: [0, -0.85, 0.5], rightFoot: [-0.07, 0.085, 0.34], rightKnee: [0, 0, 1], rightToe: [0, 0.1, 1],
    leftHand: [0.24, 0.50, 0.20], leftElbow: [0.8, -0.2, -0.6], rightHand: [-0.30, 0.48, -0.06], rightElbow: [-0.6, 0.7, -0.4], blade: [-0.42, -0.06, -1], cut: [-0.4, -1, 0],
  }),
  block: pose({
    hips: [0, 0.62, 0], spine: [0.10, 0.92, 0.34], front: [-0.35, 0, 1], chest: [0.2, 0, 1], look: [0.1, 0.55, 1], leftFoot: [0.20, 0.34, 0.16], leftKnee: [0.4, 0.3, 1], leftToe: [0.1, -0.8, 0.5], rightFoot: [-0.16, 0.22, -0.30], rightKnee: [-0.35, 0, 1], rightToe: [0, -0.9, -0.2],
    leftHand: [0.05, 1.02, 0.30], leftElbow: [1, 0.1, -0.2], rightHand: [-0.09, 1.06, 0.28], rightElbow: [-1, 0.2, 0], blade: [-1, 0.42, 0.10], cut: [0, 0.5, 1], both: 1,
  }),
  cut: pose({
    hips: [0, 0.60, 0], spine: [-0.25, 0.85, 0.45], front: [0.35, 0, 1], chest: [0.9, 0, 0.8], look: [0.2, 0.1, 1], leftFoot: [0.10, 0.30, 0.28], leftKnee: [0.35, 0, 1], leftToe: [0, -0.7, 0.7], rightFoot: [-0.14, 0.28, -0.36], rightKnee: [0.35, 0, 1], rightToe: [0, -0.9, 0.2],
    leftHand: [0.30, 0.78, 0.04], leftElbow: [0.6, -0.6, -0.4], rightHand: [0.10, 0.92, 0.42], rightElbow: [-0.8, -0.3, 0.2], blade: [0.85, 0.12, 0.55], cut: [0.3, -1, 0.2],
  }),
  charge: pose({
    hips: [0, 0.455, 0], spine: [0.02, 0.96, 0.22], front: [-0.55, 0, 1], chest: [-0.75, 0, 1], look: [0, 0.30, 1], leftFoot: [0.17, 0.05, 0.20], leftKnee: [0.35, 0, 1], leftToe: [0.3, 0, 1], rightFoot: [-0.24, 0.05, -0.12], rightKnee: [-0.8, 0, 0.7], rightToe: [-0.8, 0, 0.6],
    leftHand: [-0.07, 0.60, 0.20], leftElbow: [0.7, -0.6, 0], rightHand: [-0.16, 0.58, 0.12], rightElbow: [-0.8, -0.2, -0.6], blade: [-0.62, -0.42, -0.70], cut: [-0.4, -1, 0.3], both: 1,
  }),
  landed: pose({
    hips: [0, 0.285, 0], spine: [0.06, 0.93, 0.30], front: [0.10, 0, 1], chest: [-0.45, 0, 1], look: [0.16, -0.14, 1], leftFoot: [0.12, 0.05, 0.26], leftKnee: [0.15, 0.9, 0.6], leftToe: [0.10, 0, 1], rightFoot: [-0.10, 0.075, -0.30], rightKnee: [-0.1, -0.4, 1], rightToe: [0, -0.75, 0.55],
    leftHand: [0.20, 0.33, 0.30], leftElbow: [0.9, 0.1, -0.2], rightHand: [-0.36, 0.50, 0.16], rightElbow: [-0.4, -0.6, -0.6], blade: [-0.93, -0.16, 0.30], cut: [0, -1, 0.2],
  }),
  // ── standing ──
  stand: pose({ hips: [0, 0.50, 0], spine: [0, 0.99, -0.04], front: [-0.25, 0, 1], chest: [-0.35, 0, 1], look: [0, 0.32, 1], leftHand: [0.19, 0.47, 0.03], rightHand: [-0.24, 0.47, 0.02], blade: [-0.38, -0.86, 0.12], cut: [0, -0.2, -1], leftFoot: [0.12, 0.05, 0.10], rightFoot: [-0.13, 0.05, -0.08] }),
  // ── blows: raised, on the way, hit, through ──
  downRaised: pose({ ...FLYING, hips: [0, 0.62, 0], spine: [0, 0.97, -0.22], look: [0, 0.15, 1], rightHand: [-0.05, 1.14, -0.02], rightElbow: [-1, 0.3, 0.2], leftHand: [0.04, 1.10, 0.00], leftElbow: [1, 0.3, 0.2], blade: [0, 0.30, -1], cut: [0, 1, 0.3], both: 1 }),
  downPassing: pose({ ...FLYING, hips: [0, 0.61, 0], spine: [0, 0.98, 0.16], rightHand: [-0.03, 1.10, 0.27], rightElbow: [-1, 0.2, 0.2], leftHand: [0.03, 1.03, 0.27], leftElbow: [1, 0.2, 0.2], blade: [0, 0.96, 0.28], cut: [0, -0.28, 0.96], both: 1 }),
  downHit: pose({ ...FLYING, hips: [0, 0.58, 0], spine: [0, 0.84, 0.54], rightHand: [-0.02, 0.84, 0.52], rightElbow: [-1, -0.2, 0], leftHand: [0.04, 0.78, 0.48], leftElbow: [1, -0.2, 0], blade: [0, 0.10, 1], cut: [0, -1, 0.10], both: 1 }),
  downThrough: pose({ ...FLYING, hips: [0, 0.54, 0], spine: [0, 0.74, 0.67], look: [0, 0.10, 1], rightHand: [-0.05, 0.46, 0.38], rightElbow: [-1, -0.1, -0.3], leftHand: [0.04, 0.46, 0.32], leftElbow: [1, -0.1, -0.3], blade: [-0.15, -0.86, 0.45], cut: [0, -0.45, -0.86], both: 1 }),

  leftRaised: pose({ ...LUNGE, hips: [0, 0.42, -0.03], spine: [-0.06, 0.97, 0.16], front: [-0.55, 0, 1], chest: [-0.95, 0, 0.55], rightHand: [-0.40, 0.80, -0.14], rightElbow: [-0.7, 0.2, -0.7], leftHand: [-0.26, 0.78, 0.04], leftElbow: [0.6, -0.3, 0.8], blade: [-0.55, 0.25, -0.80], cut: [-0.80, 0, 0.55], both: 1 }),
  leftPassing: pose({ ...LUNGE, hips: [0, 0.41, 0.01], spine: [-0.04, 0.94, 0.28], front: [-0.30, 0, 1], chest: [-0.50, 0, 0.9], rightHand: [-0.32, 0.77, 0.24], rightElbow: [-0.9, -0.2, -0.3], leftHand: [-0.18, 0.76, 0.26], leftElbow: [0.7, -0.4, 0.5], blade: [-0.96, 0.10, 0.26], cut: [0.26, 0, 0.96], both: 1 }),
  leftHit: pose({ ...LUNGE, hips: [0, 0.40, 0.04], spine: [0, 0.90, 0.40], front: [0, 0, 1], chest: [0.10, 0, 1], rightHand: [-0.03, 0.74, 0.46], rightElbow: [-0.9, -0.4, 0], leftHand: [0.06, 0.73, 0.42], leftElbow: [0.9, -0.4, 0], blade: [-0.06, 0.06, 1], cut: [1, 0, 0.06], both: 1 }),
  leftThrough: pose({ ...LUNGE, hips: [0, 0.40, 0.05], spine: [0.10, 0.93, 0.28], front: [0.35, 0, 1], chest: [0.90, 0, 0.5], rightHand: [0.27, 0.66, 0.26], rightElbow: [-0.6, -0.6, 0.6], leftHand: [0.36, 0.66, 0.14], leftElbow: [0.7, -0.5, -0.5], blade: [0.95, -0.14, -0.20], cut: [-0.20, 0, -0.95], both: 1 }),

  rightRaised: pose({ ...LUNGE, hips: [0, 0.42, -0.02], spine: [0.06, 0.97, 0.14], front: [0.45, 0, 1], chest: [0.95, 0, 0.55], rightHand: [0.25, 0.80, 0.12], rightElbow: [-0.5, -0.2, 0.9], leftHand: [0.36, 0.78, 0.02], leftElbow: [0.8, 0, -0.6], blade: [0.60, 0.30, -0.75], cut: [0.78, 0, 0.60], both: 1 }),
  rightPassing: pose({ ...LUNGE, hips: [0, 0.41, 0.01], spine: [0.03, 0.94, 0.28], front: [0.20, 0, 1], chest: [0.50, 0, 0.9], rightHand: [0.17, 0.79, 0.38], rightElbow: [-0.7, -0.3, 0.6], leftHand: [0.34, 0.72, 0.18], leftElbow: [0.9, -0.2, -0.3], blade: [0.97, 0.10, 0.24], cut: [-0.24, 0, 0.97], both: 0.4 }),
  rightHit: pose({ ...LUNGE, hips: [0, 0.40, 0.04], spine: [0, 0.91, 0.38], chest: [-0.05, 0, 1], rightHand: [-0.05, 0.78, 0.46], rightElbow: [-0.9, -0.3, 0.1], leftHand: [0.34, 0.66, 0.10], leftElbow: [0.8, -0.3, -0.5], blade: [0.08, 0.06, 1], cut: [-1, 0, 0.08] }),
  rightThrough: pose({ ...LUNGE, hips: [0, 0.40, 0.05], spine: [-0.08, 0.94, 0.26], front: [-0.20, 0, 1], chest: [-0.85, 0, 0.6], rightHand: [-0.40, 0.76, 0.12], rightElbow: [-0.6, -0.5, -0.6], leftHand: [0.28, 0.60, -0.10], leftElbow: [0.7, 0, -0.8], blade: [-0.93, 0.10, -0.30], cut: [-0.30, 0, -0.93] }),

  riseRaised: pose({ ...LUNGE, hips: [0, 0.34, 0], spine: [-0.10, 0.86, 0.46], front: [-0.35, 0, 1], chest: [-0.80, 0, 0.7], look: [0, 0.35, 1], rightHand: [-0.36, 0.40, -0.12], rightElbow: [-0.7, 0.4, -0.5], leftHand: [-0.20, 0.42, 0.08], leftElbow: [0.7, -0.4, 0.5], blade: [-0.40, -0.35, -0.85], cut: [0, -0.92, 0.38], both: 1 }),
  risePassing: pose({ ...FLYING, hips: [0, 0.46, 0.02], spine: [-0.05, 0.92, 0.34], front: [-0.15, 0, 1], chest: [-0.35, 0, 1], look: [0, 0.35, 1], rightHand: [-0.20, 0.52, 0.28], rightElbow: [-0.9, 0, 0], leftHand: [-0.08, 0.54, 0.30], leftElbow: [0.9, 0, 0], blade: [-0.16, -0.72, 0.68], cut: [0, 0.68, 0.72], both: 1 }),
  riseHit: pose({ ...FLYING, hips: [0, 0.60, 0], spine: [0, 0.97, 0.16], chest: [0.05, 0, 1], look: [0, 0.40, 1], rightHand: [-0.03, 0.92, 0.36], rightElbow: [-1, 0, 0.2], leftHand: [0.05, 0.88, 0.33], leftElbow: [1, 0, 0.2], blade: [0.10, 0.45, 0.90], cut: [0, 0.90, -0.45], both: 1 }),
  riseThrough: pose({ ...FLYING, hips: [0, 0.64, 0], spine: [0.05, 0.98, -0.16], front: [0.15, 0, 1], chest: [0.30, 0, 1], look: [0, 0.45, 1], rightHand: [0.08, 1.20, 0.14], rightElbow: [-0.9, 0.4, 0.3], leftHand: [0.36, 0.72, -0.08], leftElbow: [0.8, 0.2, -0.6], blade: [0.28, 0.92, -0.26], cut: [0, -0.26, -0.92] }),

  thrustRaised: pose({ ...FLYING, hips: [0, 0.60, -0.04], spine: [0, 0.96, 0.10], front: [-0.50, 0, 1], chest: [-0.95, 0, 0.45], look: [0.1, 0.25, 1], rightHand: [-0.32, 0.88, -0.24], rightElbow: [-0.6, 0.4, -0.7], leftHand: [0.14, 0.94, 0.46], leftElbow: [0.8, -0.3, 0], blade: [0.12, 0.10, 1], cut: [0, 1, -0.1] }),
  thrustHit: pose({ ...FLYING, hips: [0, 0.58, 0.04], spine: [0, 0.74, 0.68], front: [0.20, 0, 1], chest: [0.60, 0, 0.9], look: [0, 0.25, 1], rightHand: [-0.04, 0.88, 0.56], rightElbow: [-0.9, 0, 0], leftHand: [0.28, 0.68, -0.20], leftElbow: [0.7, 0.2, -0.8], blade: [0, 0.10, 1], cut: [0, 1, -0.1], rightFoot: [-0.08, 0.32, -0.40], rightToe: [0, -0.4, -0.9] }),
  // ── in the air ──
  leap: pose({ ...FLYING, hips: [0, 0.58, 0], spine: [0, 0.90, 0.40], chest: [-0.45, 0, 1], look: [0, 0.35, 1], leftHand: [0.28, 0.98, 0.30], leftElbow: [0.8, -0.2, 0], rightHand: [-0.40, 0.68, -0.12], rightElbow: [-0.6, 0.3, -0.7], blade: [-0.50, -0.30, -0.85], cut: [-0.3, -1, 0] }),
  tuck: pose({ hips: [0, 0.50, 0], spine: [0, 0.80, 0.55], look: [0, -0.10, 1], leftFoot: [0.10, 0.36, 0.14], leftKnee: [0.3, 0.8, 1], leftToe: [0, -0.7, 0.7], rightFoot: [-0.10, 0.34, 0.08], rightKnee: [-0.3, 0.8, 1], rightToe: [0, -0.7, 0.7], leftHand: [0.17, 0.52, 0.28], rightHand: [-0.24, 0.60, 0.16], rightElbow: [-1, 0, 0], blade: [-0.80, 0.10, -0.55], cut: [0, -1, 0] }),
  /** Slides to a stop on the floor. */
  skid: pose({ ...LUNGE, hips: [0, 0.30, 0], spine: [0.05, 0.80, 0.58], front: [-0.45, 0, 1], chest: [-0.55, 0, 1], look: [0.1, 0.30, 1], leftFoot: [0.20, 0.05, 0.30], rightFoot: [-0.28, 0.05, -0.20], leftHand: [0.22, 0.06, 0.30], leftElbow: [0.9, 0.2, 0], rightHand: [-0.32, 0.50, -0.06], rightElbow: [-0.6, 0.5, -0.6], blade: [-0.70, 0.35, -0.62], cut: [-0.4, -1, 0] }),
  /** One hand up: the swords of light obey. */
  call: pose({ hips: [0, 0.60, 0], spine: [0, 0.98, -0.10], front: [0.25, 0, 1], chest: [0.35, 0, 1], look: [0, 0.35, 1], leftHand: [0.12, 1.20, 0.10], leftElbow: [1, 0, 0.2], rightHand: [-0.30, 0.62, 0.02], rightElbow: [-0.7, 0, -0.7], blade: [-0.55, -0.80, 0.10], cut: [0, -0.2, -1], leftFoot: [0.08, 0.16, 0.06], leftToe: [0.1, -0.8, 0.5], rightFoot: [-0.10, 0.20, -0.14], rightToe: [0, -0.9, 0.3] }),
  release: pose({ ...FLYING, hips: [0, 0.60, 0], spine: [0, 0.88, 0.44], front: [-0.20, 0, 1], chest: [-0.55, 0, 1], look: [0, 0.25, 1], leftHand: [0.10, 0.94, 0.58], leftElbow: [0.8, -0.3, 0], rightHand: [-0.31, 0.62, 0.00], rightElbow: [-0.6, 0.2, -0.8], blade: [-0.60, -0.55, -0.60], cut: [-0.3, -1, 0] }),
} as const satisfies Record<string, Pose>;
export type PoseName = keyof typeof POSES;

const VECTORS = ['hips', 'spine', 'front', 'chest', 'look', 'leftHand', 'leftElbow', 'rightHand', 'rightElbow', 'leftFoot', 'leftKnee', 'leftToe', 'rightFoot', 'rightKnee', 'rightToe', 'blade', 'cut'] as const satisfies readonly (keyof Pose)[];
export function mixPose(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0 || a === b) return a;
  if (t >= 1) return b;
  const mixed: { -readonly [K in keyof Pose]: Pose[K] } = { ...a, both: lerp(a.both, b.both, t) };
  for (const k of VECTORS) mixed[k] = mix3(a[k], b[k], t);
  return mixed;
}
