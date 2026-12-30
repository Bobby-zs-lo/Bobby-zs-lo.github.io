// From a pose to the joints of the mech: every part of its armour gets a place in the world.
import { clamp01 } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { along, basis, cross3, dot3, limb, plus, pointOf, scale3, sub3, turned, unit3, within, type Joint, type Way } from '../core/rig.ts';
import type { Arm, Leg, Pose } from './poses.ts';
import { WING_ARMS, wingArms, type WingArmName } from './wings.ts';

/** The mech in the world: the place under it, how the whole body is turned, and the pose. */
export interface Body { readonly at: Vec3; readonly yaw: number; readonly pitch: number; readonly roll: number; readonly scale: number; readonly pose: Pose }

const SINGLE = ['trunk', 'hips', 'head', 'string'] as const;
const PAIRS = ['guard', 'skirt', 'pauldron', 'upper', 'fore', 'fist', 'thigh', 'shin', 'foot', 'sword', 'link', 'inner', 'outer', 'middle', 'hip'] as const;
type Side = 'left' | 'right';
export type MechBone = typeof SINGLE[number] | `${typeof PAIRS[number]}_${Side}`;
/** Names of the models that hang on the joints (art/angel/mech.py). */
export const MECH_BONES: readonly MechBone[] = [...SINGLE, ...PAIRS.flatMap(p => [`${p}_left`, `${p}_right`] as const)];
export type MechJoints = Readonly<Record<MechBone, Joint>>;

// ── measures of the drawing (body.py, arms.py) ──────────────────────────────
const HIP: Vec3 = [0.50, 5.72, 0], THIGH = 2.40, SHIN = 2.45, SHOULDER: Vec3 = [1.36, 8.12, -0.02], UPPER = 1.62, FORE = 1.72, NECK: Vec3 = [0, 8.86, 0.04], HEAD = 0.80, FIST = 1.10;
/** The chest turns on the waist, and the whole body on the middle of the hips. */
const WAIST: Vec3 = [0, 6.10, 0];
export const MIDDLE: Vec3 = [0, 5.90, 0];
const GUARD: Vec3 = [0.46, 5.98, 0.40], SKIRT: Vec3 = [0.74, 5.98, -0.16], BESIDE = 0.075;
/** Models of the wing arms are so long, and are stretched to fit. */
export const ARM_LONG: Readonly<Record<WingArmName, number>> = { link: 1, inner: 1.6, outer: 1.6, middle: 1, hip: 1 };
/** From the hand to the point of the blade, and how far the point bends towards its edge: in one hand, and held as a tuning fork. */
export const BLADE = 6.02, BEND = 0.42, BEND_HELD = 0.20;
export const bendOf = (apart: number): number => BEND_HELD + (BEND - BEND_HELD) * apart;
const NOTHING = 0.001;

const SELF: Joint = { at: [0, 0, 0], way: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scale: 1 };
const hang = (parent: Joint, at: Vec3, way: Way, scale = 1): Joint => ({ at: pointOf(parent, at), way: within(way, parent.way), scale: parent.scale * scale });
/** A part that is written down in the space of its parent, turned around a point of it. */
const around = (parent: Joint, middle: Vec3, way: Way): Joint => hang(parent, plus(middle, along(way, middle), -1), way);

export function bodyJoint({ at, yaw, pitch, roll, scale }: Body): Joint {
  const way = turned(pitch, yaw, roll);
  return { at: plus(plus(at, MIDDLE, scale), along(way, MIDDLE), -scale), way, scale };
}
const trunkOf = (pose: Pose): Joint => around(SELF, WAIST, turned(...pose.chest));
const sided = (v: Vec3, s: 1 | -1): Vec3 => [v[0] * s, v[1], v[2]];

/** The blade wheels around the hand, in the plane that its flat side looks out of. */
function whirled({ blade, flat }: Arm, turns: number): { readonly blade: Vec3; readonly flat: Vec3 } {
  const b = unit3(blade), f = unit3(plus(flat, b, -dot3(flat, b)), basis(b, [0, 0, 1])[2]), a = turns * 2 * Math.PI;
  return { blade: plus(scale3(b, Math.cos(a)), cross3(f, b), Math.sin(a)), flat: f };
}
interface Held { readonly shoulder: Vec3; readonly elbow: Vec3; readonly hand: Vec3; readonly blade: Vec3; readonly flat: Vec3 }
function armOf(pose: Pose, trunk: Joint, s: 1 | -1): Held {
  const arm = s === 1 ? pose.left : pose.right, shoulder = pointOf(trunk, sided(SHOULDER, s)), { middle, end } = limb(shoulder, arm.hand, UPPER, FORE, arm.elbow);
  return { shoulder, elbow: middle, hand: end, ...whirled(arm, pose.whirl * s) };
}
/** Where a sword sits: in the hand, or beside the other one while both are held together. */
function swordIn(pose: Pose, held: Held, other: Held, s: 1 | -1): Joint {
  const together: Vec3 = plus(plus(scale3(plus(held.hand, other.hand, 1), 0.5), [0, 0, 1], 0.08), [1, 0, 0], s * BESIDE);
  return { at: mix3(together, held.hand, pose.apart), way: basis(scale3(held.blade, -1), held.flat), scale: 1 };
}

function armParts(root: Joint, trunk: Joint, held: Held, s: 1 | -1): Readonly<Record<'pauldron' | 'upper' | 'fore' | 'fist', Joint>> {
  const { shoulder, elbow, hand, blade } = held, out = along(trunk.way, unit3([s * 0.75, 0.10, 0.85])), way = unit3(sub3(hand, elbow)), grip = scale3(blade, -1);
  const ahead = plus(way, grip, -dot3(way, grip)), raised = clamp01(dot3(unit3(sub3(elbow, shoulder)), trunk.way[1]) + 0.35);
  return {
    pauldron: hang(root, plus(shoulder, along(trunk.way, [s * 0.02, 0.10, 0.02]), 1), within(basis([-s * (0.12 + 0.75 * raised), 1, 0], [s * 0.16, 0, 1]), trunk.way)),
    upper: hang(root, shoulder, basis(sub3(shoulder, elbow), out)), fore: hang(root, elbow, basis(sub3(elbow, hand), out)),
    fist: hang(root, hand, basis(grip, Math.hypot(...ahead) > 0.25 ? ahead : cross3(grip, [s, 0, 0.2])), FIST),
  };
}
function legParts(root: Joint, { foot, knee, toe }: Leg, s: 1 | -1, flare: number): Readonly<Record<'thigh' | 'shin' | 'foot' | 'guard' | 'skirt', Joint>> {
  const hip = sided(HIP, s), ahead = unit3(knee), { middle, end } = limb(hip, foot, THIGH, SHIN, ahead), shin = unit3(sub3(middle, end)), point = unit3(toe), across = cross3(shin, point);
  const side = Math.hypot(...across) > 0.17 ? unit3(across) : [1, 0, 0] as const, right: Vec3 = side[0] < 0 ? scale3(side, -1) : side, top = cross3(point, right), kept = dot3(top, shin) > -0.2 && top[2] >= -0.9 ? top : scale3(top, -1);
  const lifted = clamp01(unit3(sub3(middle, hip))[2]), behind = clamp01(-unit3(sub3(middle, hip))[2]);
  return {
    thigh: hang(root, hip, basis(sub3(hip, middle), ahead)), shin: hang(root, middle, basis(shin, ahead)), foot: hang(root, end, basis(kept, point)),
    guard: hang(root, sided(GUARD, s), basis([-s * 0.10, 1, -0.10 - 0.5 * flare - 1.1 * lifted], [s * 0.22, 0, 1])),
    skirt: hang(root, sided(SKIRT, s), basis([-s * (0.12 + 0.42 * flare), 1, 0.10 + 0.62 * flare + 0.4 * behind], [s, 0.1, 0.30])),
  };
}
function wingParts(trunk: Joint, pose: Pose, s: 1 | -1): Readonly<Record<WingArmName, Joint>> {
  const arms = wingArms(pose.open);
  return Object.fromEntries(WING_ARMS.map(name => {
    const { from, to, front } = arms[name], d = sub3(sided(to, s), sided(from, s)), way = basis(d, sided(front, s)), long = Math.hypot(...d) / ARM_LONG[name];
    return [name, hang(trunk, sided(from, s), [way[0], scale3(way[1], long), way[2]])];
  })) as Record<WingArmName, Joint>;
}

export function mechJoints(body: Body): MechJoints {
  const { pose } = body, root = bodyJoint(body), inner = trunkOf(pose), trunk = hang(root, inner.at, inner.way), held = { left: armOf(pose, inner, 1), right: armOf(pose, inner, -1) };
  const parts = (side: Side, s: 1 | -1, other: Side): Record<string, Joint> => {
    const { at, way } = swordIn(pose, held[side], held[other], s), all = { ...armParts(root, inner, held[side], s), ...legParts(root, side === 'left' ? pose.leftLeg : pose.rightLeg, s, pose.flare), ...wingParts(trunk, pose, s), sword: hang(root, at, way) };
    return Object.fromEntries(Object.entries(all).map(([name, joint]) => [`${name}_${side}`, joint]));
  };
  const middle = swordIn(pose, held.left, held.right, 1), other = swordIn(pose, held.right, held.left, -1);
  return {
    ...parts('left', 1, 'right'), ...parts('right', -1, 'left'),
    trunk, hips: root, head: hang(trunk, NECK, turned(...pose.head), HEAD), string: hang(root, mix3(middle.at, other.at, 0.5), middle.way, Math.max(NOTHING, 1 - pose.apart * 4)),
  } as unknown as MechJoints;
}

/** One sword alone, for the light it leaves: from the hilt to the point. */
export function swordOf(body: Body, side: Side): readonly [root: Vec3, tip: Vec3] {
  const { pose } = body, root = bodyJoint(body), trunk = trunkOf(pose), s = side === 'left' ? 1 : -1, joint = swordIn(pose, armOf(pose, trunk, s), armOf(pose, trunk, s === 1 ? -1 : 1), s), seen = hang(root, joint.at, joint.way);
  return [pointOf(seen, [0, -0.72, 0]), pointOf(seen, [s * bendOf(pose.apart), -BLADE, 0])];
}
/** The core in its chest. */
export const heartOf = (body: Body): Vec3 => pointOf(hang(bodyJoint(body), trunkOf(body.pose).at, trunkOf(body.pose).way), [0, 7.76, 1.02]);
