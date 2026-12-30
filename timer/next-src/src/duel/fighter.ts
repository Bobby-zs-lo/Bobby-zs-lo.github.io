// From a pose to the joints of the fighter: every part gets a place in the world.
import { mix3, type Vec3 } from '../core/place.ts';
import type { Pose } from './poses.ts';
import { along, basis, cross3, limb, plus, pointOf, scale3, sub3, turned, unit3, within, type Joint, type Way } from '../core/rig.ts';

/** The fighter in the world: the place between the feet, how the whole body is turned, and the pose. */
export interface Body { readonly at: Vec3; readonly yaw: number; readonly pitch: number; readonly roll: number; readonly scale: number; readonly pose: Pose }

/** Names of the models that hang on the joints (art/duel/fighter.py). */
export const FIGHTER_BONES = [
  'torso', 'head', 'upper_left', 'upper_right', 'fore_left', 'fore_right', 'hand_left', 'hand_right', 'guard',
  'thigh_left', 'thigh_right', 'shin_left', 'shin_right', 'foot_left', 'foot_right', 'sword',
] as const;
export type FighterBone = typeof FIGHTER_BONES[number];
export type FighterJoints = Readonly<Record<FighterBone, Joint>> & { readonly neck: Vec3; /** The hips, upright, for the tails of the coat. */ readonly skirt: Joint };

const THIGH = 0.245, SHIN = 0.235, UPPER = 0.150, FORE = 0.150, SPINE = 0.31, SHOULDER = 0.112, HEAD = 1.14;
/** Length of the blade from the hand to its point. */
export const BLADE = 0.88;
const UP: Vec3 = [0, 1, 0];

/** The body as a joint: turned around the hips, so that a flip does not swing around the feet. */
export function bodyJoint({ at, yaw, pitch, roll, scale, pose }: Body): Joint {
  const way = turned(pitch, yaw, roll), upright = turned(0, yaw), hips = scale3(pose.hips, scale);
  return { at: plus(plus(at, along(upright, hips), 1), along(way, hips), -1), way, scale };
}

function arm(body: Joint, pose: Pose, side: 1 | -1, shoulder: Vec3, high: Way): readonly [upper: Joint, fore: Joint, hand: Joint, elbow: Vec3] {
  const left = side === 1, { middle, end } = limb(shoulder, left ? pose.leftHand : pose.rightHand, UPPER, FORE, left ? pose.leftElbow : pose.rightElbow);
  const free: Vec3 = high[0], grip = left ? mix3(free, pose.blade, pose.both) : pose.blade;
  const joint = (at: Vec3, way: Way): Joint => ({ at: pointOf(body, at), way: within(way, body.way), scale: body.scale });
  return [
    joint(shoulder, basis(sub3(shoulder, middle), plus(sub3(end, middle), UP, 0.01))),
    joint(middle, basis(sub3(middle, end), plus(sub3(shoulder, middle), [0, 0.02, 0.02], 1))),
    joint(end, basis(grip, sub3(end, middle))),
    middle,
  ];
}
function leg(body: Joint, pose: Pose, side: 1 | -1, low: Way, front: Vec3): readonly [thigh: Joint, shin: Joint, foot: Joint] {
  const left = side === 1, hip = plus(plus(pose.hips, low[0], side * 0.055), low[1], -0.015), { middle, end } = limb(hip, left ? pose.leftFoot : pose.rightFoot, THIGH, SHIN, left ? pose.leftKnee : pose.rightKnee);
  const toe = unit3(left ? pose.leftToe : pose.rightToe), joint = (at: Vec3, way: Way): Joint => ({ at: pointOf(body, at), way: within(way, body.way), scale: body.scale });
  const flat = Math.abs(toe[1]) < 0.95 ? cross3(toe, cross3(UP, toe)) : front;
  return [joint(hip, basis(sub3(hip, middle), front)), joint(middle, basis(sub3(middle, end), front)), joint(end, basis(flat, toe))];
}

export function fighterJoints(body: Body): FighterJoints {
  const { pose } = body, root = bodyJoint(body), spine = unit3(pose.spine), front = pose.front;
  const low = basis([spine[0] * 0.5, spine[1] * 0.5 + 0.5, spine[2] * 0.5], front), high = basis(spine, pose.chest);
  const joint = (at: Vec3, way: Way, scale = 1): Joint => ({ at: pointOf(root, at), way: within(way, root.way), scale: root.scale * scale });
  const neck = plus(pose.hips, spine, SPINE + 0.012), shoulder = (side: 1 | -1): Vec3 => plus(plus(pose.hips, spine, 0.272), high[0], side * SHOULDER);
  const [upperL, foreL, handL, elbowL] = arm(root, pose, 1, shoulder(1), high), [upperR, foreR, handR] = arm(root, pose, -1, shoulder(-1), high);
  const [thighL, shinL, footL] = leg(root, pose, 1, low, front), [thighR, shinR, footR] = leg(root, pose, -1, low, front);
  const guardUp = plus(scale3(unit3(sub3(shoulder(1), elbowL)), 0.5), UP, 0.7);
  return {
    torso: joint(pose.hips, basis(spine, mix3(pose.chest, front, 0.4))), head: joint(neck, basis([spine[0] * 0.45, spine[1] * 0.45 + 0.55, spine[2] * 0.45], pose.look), HEAD),
    upper_left: upperL, upper_right: upperR, fore_left: foreL, fore_right: foreR, hand_left: handL, hand_right: handR, guard: joint(shoulder(1), basis(guardUp, [0, 0, 1])),
    thigh_left: thighL, thigh_right: thighR, shin_left: shinL, shin_right: shinR, foot_left: footL, foot_right: footR,
    sword: { at: handR.at, way: within(basis(pose.blade, pose.cut), root.way), scale: root.scale },
    neck: pointOf(root, neck), skirt: joint(pose.hips, low),
  };
}

/** The sword alone, for the trail it leaves: from the guard to the point. */
export function swordOf(body: Body): readonly [root: Vec3, tip: Vec3] {
  const { pose } = body, root = bodyJoint(body), spine = unit3(pose.spine), high = basis(spine, pose.chest);
  const shoulder = plus(plus(pose.hips, spine, 0.272), high[0], -SHOULDER), { end } = limb(shoulder, pose.rightHand, UPPER, FORE, pose.rightElbow), blade = unit3(pose.blade);
  return [pointOf(root, plus(end, blade, 0.14)), pointOf(root, plus(end, blade, BLADE))];
}
