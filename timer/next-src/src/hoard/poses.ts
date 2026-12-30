// How a thief holds itself. Measures are in the thief's own size: 1.9 high,
// feet at 0, looking along +z. The first of a pair is the side of -x.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';

type Pair = readonly [Vec3, Vec3];
export interface Pose {
  readonly hip: Vec3;
  readonly chest: Vec3;
  readonly feet: Pair;
  readonly hands: Pair;
  /** Above 0 looks down. */
  readonly nod: number;
  /** Above 0 looks to its left hand's side, +x. */
  readonly look: number;
  /** 0 folded feathers, 1 spread. */
  readonly wings: number;
}

const pose = (hip: Vec3, chest: Vec3, feet: Pair, hands: Pair, nod = 0, wings = 0): Pose => ({ hip, chest, feet, hands, nod, look: 0, wings });
export const POSES = {
  stand: pose([0, 0.98, 0], [0, 1.48, 0.03], [[-0.17, 0, 0.02], [0.17, 0, -0.02]], [[-0.38, 0.88, 0.10], [0.36, 0.90, 0.12]]),
  sneak: pose([0, 0.74, -0.10], [0, 1.16, 0.20], [[-0.20, 0, 0.36], [0.20, 0.02, -0.38]], [[-0.34, 0.82, 0.52], [0.36, 0.92, 0.38]], -0.10),
  reach: pose([0, 0.72, -0.12], [0, 1.10, 0.26], [[-0.24, 0, 0.26], [0.22, 0, -0.30]], [[-0.18, 0.62, 0.74], [0.30, 0.74, 0.66]], 0.16),
  haul: pose([0, 0.90, -0.04], [0, 1.36, 0.14], [[-0.18, 0, 0.34], [0.18, 0.06, -0.36]], [[-0.10, 1.46, -0.10], [0.34, 0.96, 0.28]]),
  run: pose([0, 0.92, 0], [0, 1.38, 0.22], [[-0.14, 0.02, 0.52], [0.14, 0.30, -0.56]], [[-0.36, 1.02, -0.30], [0.34, 1.16, 0.46]], -0.06),
  crouch: pose([0, 0.46, -0.16], [0, 0.92, 0.08], [[-0.26, 0, 0.20], [0.24, 0, 0.06]], [[-0.26, 0.34, 0.44], [0.36, 0.56, 0.30]], 0.05),
  glide: pose([0, 0.95, -0.36], [0, 1.16, 0.16], [[-0.12, 0.72, -1.18], [0.14, 0.60, -1.10]], [[-0.62, 1.24, 0.16], [0.62, 1.24, 0.16]], -0.55, 1),
  fall: pose([0, 0.90, 0], [0, 1.32, -0.20], [[-0.34, 0.22, 0.50], [0.28, 0.40, 0.34]], [[-0.66, 1.60, 0.10], [0.66, 1.54, 0.14]], 0.10, 1),
  cast: pose([0, 0.94, 0.04], [0, 1.42, 0.18], [[-0.18, 0, 0.30], [0.18, 0.03, -0.30]], [[-0.36, 1.00, -0.10], [0.34, 1.84, 0.50]], -0.20),
  wind: pose([0, 0.86, -0.10], [0, 1.34, -0.04], [[-0.18, 0, 0.30], [0.18, 0, -0.30]], [[-0.32, 1.12, 0.38], [0.46, 0.92, -0.48]], -0.10),
  catch: pose([0, 0.94, 0], [0, 1.44, 0], [[-0.18, 0, 0.24], [0.18, 0, -0.20]], [[-0.22, 1.72, 0.42], [0.26, 1.76, 0.40]], -0.25),
  fling: pose([0, 0.90, 0.05], [0, 1.34, 0.26], [[-0.18, 0, 0.36], [0.18, 0.05, -0.34]], [[-0.16, 1.32, 0.70], [0.24, 1.30, 0.72]], -0.05),
  startle: pose([0, 0.92, -0.10], [0, 1.40, -0.16], [[-0.28, 0, 0.10], [0.26, 0, -0.10]], [[-0.52, 1.62, 0.16], [0.52, 1.58, 0.18]], 0.05),
} as const satisfies Record<string, Pose>;

export function blend(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const pair = (p: Pair, q: Pair): Pair => [mix3(p[0], q[0], t), mix3(p[1], q[1], t)];
  return {
    hip: mix3(a.hip, b.hip, t), chest: mix3(a.chest, b.chest, t), feet: pair(a.feet, b.feet), hands: pair(a.hands, b.hands),
    nod: lerp(a.nod, b.nod, t), look: lerp(a.look, b.look, t), wings: lerp(a.wings, b.wings, t),
  };
}
/** Soft change from pose to pose along `t`. */
export function keyed(keys: readonly (readonly [at: number, pose: Pose])[], t: number): Pose {
  const next = keys.findIndex(([at]) => at > t);
  if (next === 0) return keys[0]![1];
  if (next < 0) return keys[keys.length - 1]![1];
  const [from, a] = keys[next - 1]!, [to, b] = keys[next]!;
  return blend(a, b, smoothstep(from, to, t));
}

/** Walks `distance` far in this pose, each step as long as the feet of the pose stand apart. */
export function walking(base: Pose, distance: number, lift = 0.16): Pose {
  const stride = (Math.abs(base.feet[0][2] - base.feet[1][2])) / 2, middle = (base.feet[0][2] + base.feet[1][2]) / 2;
  const turned = distance / (4 * stride) * 2 * Math.PI, bob = 0.035 * Math.cos(turned * 2);
  const foot = (k: 0 | 1): Vec3 => {
    const phase = turned + k * Math.PI;
    return [base.feet[k][0], lift * Math.max(0, Math.sin(phase)), middle - stride * Math.cos(phase)];
  };
  const swing = 0.10 * Math.cos(turned), hand = (k: 0 | 1): Vec3 => [base.hands[k][0], base.hands[k][1] + bob, base.hands[k][2] + (k ? -swing : swing)];
  return { ...base, hip: [base.hip[0], base.hip[1] + bob, base.hip[2]], chest: [base.chest[0], base.chest[1] + bob, base.chest[2]], feet: [foot(0), foot(1)], hands: [hand(0), hand(1)] };
}

/** Beats the wings: `beat` counts the strokes. */
export function flapping(base: Pose, beat: number, strength = 1): Pose {
  const s = Math.sin(beat * 2 * Math.PI) * 0.26 * strength, trail = 0.05 * Math.sin(beat * 2 * Math.PI - 1.2);
  const hand = ([x, y, z]: Vec3): Vec3 => [x * (1 - 0.10 * Math.abs(s)), y + s, z];
  const foot = ([x, y, z]: Vec3): Vec3 => [x, y + trail, z];
  return { ...base, hands: [hand(base.hands[0]), hand(base.hands[1])], feet: [foot(base.feet[0]), foot(base.feet[1])], chest: [base.chest[0], base.chest[1] - 0.10 * s, base.chest[2]] };
}
export const looking = (base: Pose, look: number, nod = 0): Pose => ({ ...base, look: base.look + look, nod: base.nod + nod });
export const spread = (base: Pose, wings: number): Pose => ({ ...base, wings: clamp01(wings) });
