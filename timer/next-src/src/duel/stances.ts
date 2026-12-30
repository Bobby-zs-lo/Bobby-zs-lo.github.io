// The key stances of the giant. Drawn ten high, feet at the origin, front is +z, its left is +x.
// As with the fighter a stance only says where hips, hands and feet are.
import { lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';

export interface Stance {
  readonly hips: Vec3; readonly spine: Vec3; readonly look: Vec3;
  /** How far the jaw hangs open (radians), and how far the wings are spread (0 to 1). */
  readonly jaw: number; readonly wings: number;
  readonly left: Vec3; readonly right: Vec3; readonly leftLow: Vec3; readonly rightLow: Vec3; readonly leftFoot: Vec3; readonly rightFoot: Vec3;
  /** Where the great cleaver in the right hand points, and where its edge looks. */
  readonly blade: Vec3; readonly cut: Vec3;
  /** 1: the left hand is a fist. */
  readonly fist: number;
}
const ROAR: Stance = {
  hips: [0, 4.2, 0], spine: [0, 0.93, 0.36], look: [0, -0.42, 1], jaw: 0.55, wings: 0.75, left: [4.3, 6.9, 2.9], right: [-3.7, 9.6, 0.8], leftLow: [3.2, 3.7, 3.0], rightLow: [-3.2, 3.6, 2.8], leftFoot: [1.9, 0.5, 0.5], rightFoot: [-1.9, 0.5, -0.2],
  blade: [0.30, 0.92, 0.25], cut: [0.3, 0, 1], fist: 0,
};
const stance = (change: Partial<Stance>): Stance => ({ ...ROAR, ...change });

export const STANCES = {
  // ── from the drawing ──
  roar: ROAR,
  swing: stance({ hips: [0.2, 4.0, 0.2], spine: [0.10, 0.90, 0.42], look: [0.05, -0.38, 1], jaw: 0.60, wings: 0.55, left: [4.6, 7.0, 1.6], right: [-3.4, 7.7, 3.9], leftLow: [3.0, 3.3, 3.0], rightLow: [-3.0, 3.4, 2.6], leftFoot: [2.1, 0.5, 0.9], rightFoot: [-2.0, 0.5, -0.8], blade: [0.74, -0.24, 0.62], cut: [0.16, -1, 0] }),
  fury: stance({ hips: [0, 3.9, 0], spine: [0, 0.95, 0.30], look: [0, -0.36, 1], jaw: 0.80, wings: 1, left: [4.9, 7.2, 1.8], right: [-4.9, 6.6, 1.6], leftFoot: [2.2, 0.5, 0.5], rightFoot: [-2.2, 0.5, 0.2], blade: [-0.42, 0.90, 0.10], cut: [-0.6, 0, 1] }),
  rear: stance({ hips: [0.2, 4.2, -0.3], spine: [0.12, 0.98, -0.14], look: [0.25, -0.05, 1], jaw: 0.75, wings: 0.45, left: [4.4, 7.6, 1.2], right: [-4.3, 5.6, 1.4], leftLow: [3.2, 3.7, 2.0], rightLow: [-3.2, 3.6, 2.0], leftFoot: [1.9, 0.5, 0.3], rightFoot: [-2.0, 0.5, -0.6], blade: [-0.55, -0.80, 0.3], cut: [-0.4, 0, 1] }),
  // ── waiting ──
  loom: stance({ hips: [0, 4.15, 0], spine: [0, 0.94, 0.33], jaw: 0.18, wings: 0.55, left: [4.3, 5.6, 2.6], right: [-4.4, 6.4, 1.8], blade: [-0.34, 0.92, 0.18] }),
  // ── the great cleaver ──
  swingUp: stance({ hips: [-0.2, 4.2, -0.2], spine: [-0.14, 0.98, -0.04], look: [0.10, -0.30, 1], jaw: 0.35, wings: 0.85, left: [4.4, 6.2, 2.8], right: [-3.4, 11.4, -0.6], blade: [0.10, 0.78, -0.62], cut: [0.2, 0.6, 0.78] }),
  sweepUp: stance({ hips: [-0.3, 4.1, 0], spine: [-0.18, 0.95, 0.20], look: [0.20, -0.35, 1], jaw: 0.35, wings: 0.70, left: [4.2, 6.4, 2.6], right: [-5.6, 8.0, 0.4], blade: [-0.86, 0.36, -0.36], cut: [-0.3, 0.1, 0.95] }),
  sweep: stance({ hips: [0.1, 4.0, 0.2], spine: [0.06, 0.90, 0.42], look: [0.05, -0.38, 1], jaw: 0.60, wings: 0.60, left: [4.6, 7.0, 1.2], right: [-3.0, 6.6, 4.3], blade: [0.42, -0.20, 0.88], cut: [0.9, 0, -0.42] }),
  sweepOut: stance({ hips: [0.3, 4.0, 0.2], spine: [0.24, 0.90, 0.34], look: [-0.05, -0.38, 1], jaw: 0.60, wings: 0.50, left: [4.6, 6.6, 0.2], right: [0.6, 6.4, 4.4], blade: [0.95, 0.10, -0.10], cut: [-0.1, 0, -1] }),
  /** The cleaver lies in the arena like a road. */
  planted: stance({ hips: [0.1, 3.7, 0.5], spine: [0.06, 0.82, 0.57], look: [0, -0.32, 1], jaw: 0.45, wings: 0.60, left: [4.5, 6.6, 1.0], right: [-2.3, 5.3, 5.0], blade: [0.10, -0.44, 0.90], cut: [1, 0.05, -0.1] }),
  // ── the fist ──
  fistUp: stance({ hips: [0.2, 4.2, -0.2], spine: [0.14, 0.98, -0.04], look: [-0.10, -0.30, 1], jaw: 0.45, wings: 0.85, left: [3.6, 11.2, -0.4], right: [-4.4, 5.8, 1.6], blade: [-0.50, -0.80, 0.3], cut: [-0.4, 0, 1], fist: 1 }),
  fistDown: stance({ hips: [-0.1, 3.8, 0.5], spine: [-0.10, 0.82, 0.56], look: [0, -0.40, 1], jaw: 0.70, wings: 0.45, left: [1.7, 3.9, 5.0], right: [-4.5, 5.6, 0.8], blade: [-0.55, -0.78, 0.3], cut: [-0.4, 0, 1], fist: 1 }),
  punchBack: stance({ hips: [0.3, 4.1, -0.3], spine: [0.16, 0.97, 0.10], look: [-0.10, -0.36, 1], jaw: 0.40, wings: 0.70, left: [4.6, 7.0, -1.8], right: [-4.0, 6.6, 3.0], blade: [-0.5, 0.80, 0.3], cut: [-0.4, 0, 1], fist: 1 }),
  punch: stance({ hips: [-0.1, 3.9, 0.5], spine: [-0.12, 0.84, 0.54], look: [0, -0.36, 1], jaw: 0.75, wings: 0.55, left: [1.3, 6.2, 5.6], right: [-4.6, 6.0, -0.2], blade: [-0.6, 0.60, -0.5], cut: [-0.4, 0, 1], fist: 1 }),
  // ── its fire ──
  inhale: stance({ hips: [0, 4.2, -0.3], spine: [0, 0.99, -0.10], look: [0, 0.10, 1], jaw: 0.25, wings: 1, left: [4.8, 6.6, 0.6], right: [-4.8, 6.4, 0.6], blade: [-0.45, 0.85, -0.2], cut: [-0.6, 0, 1] }),
  breathe: stance({ hips: [0, 3.9, 0.5], spine: [0, 0.82, 0.57], look: [0, -0.46, 1], jaw: 0.95, wings: 0.80, left: [4.9, 5.4, 1.2], right: [-4.9, 5.4, 1.0], blade: [-0.62, 0.75, 0.1], cut: [-0.6, 0, 1] }),
  /** Throws burning stones with its left hand. */
  throwUp: stance({ hips: [0.2, 4.2, -0.2], spine: [0.14, 0.97, 0.02], jaw: 0.45, wings: 0.75, left: [5.0, 10.4, -0.8], right: [-4.4, 6.2, 1.8], blade: [-0.34, 0.92, 0.18] }),
  throwOut: stance({ hips: [0, 4.0, 0.3], spine: [-0.08, 0.86, 0.50], jaw: 0.65, wings: 0.50, left: [2.0, 6.4, 5.2], right: [-4.6, 6.0, 0.8], blade: [-0.40, 0.90, 0.10] }),
} as const satisfies Record<string, Stance>;
export type StanceName = keyof typeof STANCES;

const VECTORS = ['hips', 'spine', 'look', 'left', 'right', 'leftLow', 'rightLow', 'leftFoot', 'rightFoot', 'blade', 'cut'] as const satisfies readonly (keyof Stance)[];
export function mixStance(a: Stance, b: Stance, t: number): Stance {
  if (t <= 0 || a === b) return a;
  if (t >= 1) return b;
  const mixed: { -readonly [K in keyof Stance]: Stance[K] } = { ...a, jaw: lerp(a.jaw, b.jaw, t), wings: lerp(a.wings, b.wings, t), fist: lerp(a.fist, b.fist, t) };
  for (const k of VECTORS) mixed[k] = mix3(a[k], b[k], t);
  return mixed;
}
