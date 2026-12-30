// How a mouse holds itself. Measures are in the mouse's own size: about 2.8
// high with its hat, feet at 0, looking along +z. The first of a pair is the side of -x.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { mix3, place, pointOn, type Place, type Vec3 } from '../core/place.ts';

type Pair = readonly [Vec3, Vec3];
export type Eyes = 'open' | 'happy' | 'shut';
export interface Pose {
  readonly hands: Pair;
  /** How far each foot is from where it stands. */
  readonly feet: Pair;
  /** The head's middle and how it is turned. */
  readonly head: Place;
  readonly eyes: Eyes;
  readonly mouth: 'smile' | 'open';
  /** The whole mouse leans forward (above 0) or back. */
  readonly lean: number;
  /** Below 1 the mouse is pressed flat, above 1 stretched. */
  readonly tall: number;
  /** The tail swings to the side. */
  readonly wag: number;
  /** Above 1 the cheeks are full. */
  readonly cheeks: number;
}

const NECK: Vec3 = [0, 1.15, 0.05], STILL: Pair = [[0, 0, 0], [0, 0, 0]];
/** Middle of the head above the neck. */
const HEAD_UP: Vec3 = [0, 0.45, -0.05];
/** look above 0 turns to the viewer's right, nod above 0 looks down, tilt leans the head to a side. */
export function headOn(look = 0, nod = 0, tilt = 0): Place {
  return { at: pointOn({ at: NECK, yaw: look, pitch: nod, roll: tilt, scale: 1 }, HEAD_UP), yaw: look, pitch: nod, roll: tilt, scale: 1 };
}
const pose = (hands: Pair, more: Partial<Pose> = {}): Pose => ({ hands, feet: STILL, head: headOn(), eyes: 'open', mouth: 'smile', lean: 0, tall: 1, wag: 0, cheeks: 1, ...more });
export const POSES = {
  stand: pose([[-0.52, 0.66, 0.34], [0.52, 0.66, 0.34]]),
  eat: pose([[-0.40, 1.06, 0.98], [0.40, 1.06, 0.98]], { cheeks: 1.06 }),
  plate: pose([[-0.36, 0.84, 0.70], [0.36, 0.84, 0.70]]),
  cheer: pose([[-0.98, 1.72, 0.22], [0.98, 1.72, 0.22]], { eyes: 'happy', mouth: 'open' }),
  wave: pose([[-0.50, 0.70, 0.36], [1.00, 1.66, 0.24]], { eyes: 'happy', mouth: 'open' }),
  reach: pose([[-0.62, 1.30, 0.62], [0.62, 1.34, 0.62]]),
  lift: pose([[-0.50, 2.80, 0.42], [0.50, 2.80, 0.42]], { eyes: 'happy', mouth: 'open' }),
  belly: pose([[-0.25, 0.80, 0.66], [0.25, 0.84, 0.64]], { eyes: 'shut' }),
  climb: pose([[-0.40, 1.50, 0.62], [0.40, 1.72, 0.62]], { feet: [[0, 0.02, 0.05], [0, 0.34, 0.12]] }),
  yawn: pose([[-0.50, 0.66, 0.34], [0.22, 1.20, 0.98]], { eyes: 'shut', mouth: 'open', head: headOn(0, -0.18) }),
} as const satisfies Record<string, Pose>;

const pair = (p: Pair, q: Pair, t: number): Pair => [mix3(p[0], q[0], t), mix3(p[1], q[1], t)];
const mixPlace = (a: Place, b: Place, t: number): Place => ({ at: mix3(a.at, b.at, t), yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), roll: lerp(a.roll, b.roll, t), scale: lerp(a.scale, b.scale, t) });
/** Part of the way from one pose to another. The face changes in the middle. */
export function blend(a: Pose, b: Pose, t: number): Pose {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const face = t < 0.5 ? a : b;
  return {
    hands: pair(a.hands, b.hands, t), feet: pair(a.feet, b.feet, t), head: mixPlace(a.head, b.head, t), eyes: face.eyes, mouth: face.mouth,
    lean: lerp(a.lean, b.lean, t), tall: lerp(a.tall, b.tall, t), wag: lerp(a.wag, b.wag, t), cheeks: lerp(a.cheeks, b.cheeks, t),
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

export type Phase = readonly [from: number, pose: () => Pose];
/** One movement after the other, each with a soft beginning. A movement must know its pose a little after its own end, too. */
export function phased(phases: readonly Phase[], t: number, soft: number): Pose {
  const k = Math.max(0, phases.findLastIndex(([from]) => from <= t)), [from, pose] = phases[k]!;
  return k > 0 && t < from + soft ? blend(phases[k - 1]![1](), pose(), smoothstep(from, from + soft, t)) : pose();
}

const STEP = 0.62, LIFT = 0.17;
/** Little steps, with the ears bobbing: `distance` counts in the mouse's own size. */
export function walking(base: Pose, distance: number): Pose {
  const turned = distance / (2 * STEP) * 2 * Math.PI, bob = 0.05 * Math.abs(Math.sin(turned));
  const foot = (k: 0 | 1): Vec3 => [0, LIFT * Math.max(0, Math.sin(turned + k * Math.PI)), -STEP / 2 * Math.cos(turned + k * Math.PI) * 0.8];
  const swing = 0.16 * Math.cos(turned), hand = (k: 0 | 1): Vec3 => [base.hands[k][0], base.hands[k][1], base.hands[k][2] + (k ? -swing : swing)];
  return { ...base, feet: [foot(0), foot(1)], hands: [hand(0), hand(1)], head: headOn(0, 0.04, 0.06 * Math.sin(turned)), lean: 0.06, tall: 1 + bob * 0.4, wag: 0.25 * Math.sin(turned) };
}
/** In the air: stretched on the way up, feet hanging; pressed flat on landing. */
export function hopping(base: Pose, t: number): Pose {
  const up = Math.sin(Math.PI * clamp01(t)), land = Math.max(0, 1 - Math.abs(t - 1) / 0.10) + Math.max(0, 1 - Math.abs(t) / 0.10);
  return { ...base, feet: [[0, -0.05 * up, -0.10 * up], [0, -0.02 * up, 0.08 * up]], tall: 1 + 0.07 * up - 0.12 * Math.min(1, land), wag: 0.4 * up };
}
/** A happy bounce on the spot; `beat` counts the bounces. Returns how high the mouse is, too. */
export function bouncing(base: Pose, beat: number): { readonly pose: Pose; readonly up: number } {
  const t = ((beat % 1) + 1) % 1, up = Math.sin(Math.PI * t), flat = Math.max(0, 1 - Math.min(t, 1 - t) / 0.16);
  return { pose: { ...base, tall: 1 + 0.05 * up - 0.09 * flat, wag: 0.3 * Math.sin(beat * Math.PI) }, up: 0.30 * up };
}
export function looking(base: Pose, look: number, nod = 0, tilt = 0): Pose {
  return { ...base, head: headOn(base.head.yaw + look, base.head.pitch + nod, base.head.roll + tilt) };
}

/** Sitting up in bed, and the head on the pillow, both in the measures of a mouse that sits in bed. */
export const IN_BED = place([-0.55, 0.10, 0.05], 0, 0.82);
export const ON_PILLOW: Place = { at: [(-1.18 + 0.55) / 0.82, 1.0 / 0.82, 0.15 / 0.82], yaw: 0.18, pitch: -0.10, roll: 0.55, scale: 1 };
const PAWS: Pair = [[(-0.52 + 0.55) / 0.82, 0.83 / 0.82, 0.57 / 0.82], [(-0.18 + 0.55) / 0.82, 0.83 / 0.82, 0.57 / 0.82]];
export const SLEEPING: Pose = pose(PAWS, { eyes: 'shut', head: ON_PILLOW });
