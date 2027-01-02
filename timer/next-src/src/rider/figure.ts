// From a seat to the joints of the rider: every part gets a place in the space of the road.
import type { Vec3 } from '../core/place.ts';
import { basis, limb, plus, pointOf, scale3, sub3, unit3, within, type Joint, type Way } from '../core/rig.ts';
import type { Pose } from './poses.ts';

/** Names of the models that hang on the joints (art/rider/knight.py). */
export const RIDER_BONES = ['torso', 'head', 'plume', 'guard_left', 'guard_right', 'upper_left', 'upper_right', 'fore_left', 'fore_right', 'hand_left', 'hand_right', 'thigh_left', 'thigh_right', 'shin_left', 'shin_right', 'foot_left', 'foot_right', 'lance'] as const;
export type RiderBone = typeof RIDER_BONES[number];
export interface RiderJoints { readonly parts: Readonly<Record<RiderBone, Joint>>; /** Where the cape hangs, in directions of his shoulders. */ readonly cape: Joint; /** The point of the lance. */ readonly tip: Vec3 }

const THIGH = 0.245, SHIN = 0.235, UPPER = 0.155, FORE = 0.150, SPINE = 0.31, SHOULDER = 0.122, HIP = 0.060, HELM = 1.12;
/** From the hand to the point of the lance. */
export const REACH = 1.385;
const FRONT: Vec3 = [0, 0, 1], UP: Vec3 = [0, 1, 0];

/** `saddle` is where his hips are; the pose tells the rest. */
export function riderJoints(saddle: Joint, pose: Pose): RiderJoints {
  const o = pose.hips, from = (p: Vec3): Vec3 => sub3(p, o), spine = unit3(pose.spine), high = basis(spine, pose.chest), low = basis([spine[0] * 0.5, spine[1] * 0.5 + 0.5, spine[2] * 0.5], FRONT);
  const joint = (at: Vec3, way: Way, scale = 1): Joint => ({ at: pointOf(saddle, at), way: within(way, saddle.way), scale: saddle.scale * scale });
  const arm = (side: 1 | -1) => {
    const shoulder = plus(scale3(spine, 0.270), high[0], side * SHOULDER), { middle, end } = limb(shoulder, from(side > 0 ? pose.leftHand : pose.rightHand), UPPER, FORE, side > 0 ? pose.leftElbow : pose.rightElbow);
    return {
      end, guard: joint(plus(shoulder, [0, 0.012, 0], 1), basis(plus(scale3(UP, 0.8), unit3(sub3(shoulder, middle)), 0.4), FRONT)),
      upper: joint(shoulder, basis(sub3(shoulder, middle), plus(sub3(end, middle), UP, 0.01))), fore: joint(middle, basis(sub3(middle, end), plus(sub3(shoulder, middle), [0, 0.02, 0.02], 1))), hand: joint(end, basis(side > 0 ? high[0] : pose.lance, sub3(end, middle))),
    };
  };
  const leg = (side: 1 | -1) => {
    const hip = plus(scale3(low[0], side * HIP), low[1], -0.015), { middle, end } = limb(hip, from(side > 0 ? pose.leftFoot : pose.rightFoot), THIGH, SHIN, [pose.knees[0] * side, pose.knees[1], pose.knees[2]]), toe = side > 0 ? pose.leftToe : pose.rightToe;
    return { thigh: joint(hip, basis(sub3(hip, middle), FRONT)), shin: joint(middle, basis(sub3(middle, end), FRONT)), foot: joint(end, basis(plus(UP, unit3(toe), -unit3(toe)[1]), toe)) };
  };
  const l = arm(1), r = arm(-1), p = leg(1), q = leg(-1), neck = scale3(spine, SPINE + 0.016), head = joint(neck, basis([spine[0] * 0.35, spine[1] * 0.35 + 0.65, spine[2] * 0.35], pose.look), HELM);
  const lance = joint(r.end, basis(pose.lance, [0, -unit3(pose.lance)[2], unit3(pose.lance)[1]]));
  return {
    parts: {
      torso: joint([0, 0, 0], basis(spine, [pose.chest[0] * 0.6, pose.chest[1] * 0.6, pose.chest[2] * 0.6 + 0.4])), head, plume: head, guard_left: l.guard, guard_right: r.guard, upper_left: l.upper, upper_right: r.upper, fore_left: l.fore, fore_right: r.fore, hand_left: l.hand, hand_right: r.hand,
      thigh_left: p.thigh, thigh_right: q.thigh, shin_left: p.shin, shin_right: q.shin, foot_left: p.foot, foot_right: q.foot, lance,
    },
    cape: joint(plus(plus(neck, low[1], -0.030), high[2], -0.070), high), tip: pointOf(lance, [0, REACH, 0]),
  };
}
