// From a stance to the joints of the giant: every part gets a place in the world.
import { mix3, type Vec3 } from '../core/place.ts';
import type { Plate } from './story.ts';
import type { Stance } from './stances.ts';
import { along, basis, cross3, limb, plus, pointOf, scale3, seenFrom, sub3, turned, unit3, within, type Joint, type Way } from '../core/rig.ts';

/** The giant in the world: where it stands, how it is turned, how it is thrown back by blows, and its stance. */
export interface Warden { readonly at: Vec3; readonly yaw: number; readonly scale: number; readonly stance: Stance; /** 0 to 1: how far the last blow bends it back. */ readonly jolt: number }

/** Drawn ten high; in the world it is so many times larger. */
export const GIANT = 5.2;
/** It stands far below, behind the edge of the arena. */
export const ABYSS: Vec3 = [0, -13, -48];

/** Names of the models that hang on the joints (art/duel/warden.py). */
export const WARDEN_BONES = [
  'trunk', 'mane', 'skull', 'jaw', 'shoulder_left', 'shoulder_right', 'upper_left', 'upper_right', 'fore_left', 'fore_right', 'hand_left', 'fist_left', 'hand_right',
  'low_upper_left', 'low_upper_right', 'low_fore_left', 'low_fore_right', 'low_hand_left', 'low_hand_right', 'thigh_left', 'thigh_right', 'shin_left', 'shin_right', 'foot_left', 'foot_right', 'cleaver',
] as const;
export type WardenBone = typeof WARDEN_BONES[number];
export interface WardenJoints {
  readonly bones: Readonly<Record<WardenBone, Joint>>;
  /** Five bones of each wing and its two arms, from the shoulder outwards: curves of three points in the world. */
  readonly wings: readonly [left: Wing, right: Wing];
  readonly places: WardenPlaces;
}
export interface Wing { readonly shoulder: Vec3; readonly elbow: Vec3; readonly wrist: Vec3; readonly fingers: readonly (readonly [Vec3, Vec3, Vec3])[]; /** The skin between the last finger and the body. */ readonly hem: readonly [Vec3, Vec3, Vec3]; readonly front: Vec3 }
export type WardenPlace = 'core' | 'head' | 'mouth' | 'eyeLeft' | 'eyeRight' | 'chestLeft' | 'chestRight' | 'belly' | 'shoulderLeft' | 'shoulderRight' | 'fistLeft' | 'fistRight' | 'edge' | 'edgeTip' | 'crown';
export type WardenPlaces = Readonly<Record<WardenPlace, Vec3>>;

/** The bone that carries a plate. */
export const PLATE_ON: Readonly<Record<Plate, WardenBone>> = {
  brow: 'skull', collar: 'trunk', collar_left: 'trunk', collar_right: 'trunk', belly1: 'trunk', belly2: 'trunk', belly3: 'trunk', chest_left: 'trunk', chest_right: 'trunk', skirt: 'trunk', skirt_left: 'trunk', skirt_right: 'trunk',
  left1: 'shoulder_left', left2: 'shoulder_left', left3: 'shoulder_left', right1: 'shoulder_right', right2: 'shoulder_right', right3: 'shoulder_right',
  left_wrist: 'fore_left', right_wrist: 'fore_right', left_thigh: 'thigh_left', right_thigh: 'thigh_right', left_shin: 'shin_left', right_shin: 'shin_right',
};

const AHEAD: Vec3 = [0, 0, 1], UP: Vec3 = [0, 1, 0];
const ARM = 2.35, LOW_ARM = 1.8, THIGH = 2.1, SHIN = 2.0, ARM_SIZE = 1.12, LOW_SIZE = 0.80, HEAD_SIZE = 0.98, FIST = 0.62;
/** The point of its cleaver that meets the thin sword, from the hand. */
export const EDGE = 7.1;
const FINGERS = [[0.20, 6.4], [-0.22, 6.6], [-0.66, 6.0], [-1.12, 5.2], [-1.62, 4.4]] as const;

type In = (at: Vec3, way: Way, scale?: number) => Joint;
function arms(at: In, s: Stance, side: 1 | -1, place: (x: number, y: number, z: number) => Vec3) {
  const left = side === 1, a = place(side * 2.25, 3.30, 0.10), { middle: b, end: c } = limb(a, left ? s.left : s.right, ARM, ARM, [side * 0.8, -0.35, -0.75]);
  const front = left ? plus(cross3(sub3(b, a), sub3(c, b)), [0, 0, 0.01], 1) : AHEAD, up = plus(scale3(unit3(sub3(a, b)), 0.35), [side * 0.25, 0.85, 0], 1);
  const la = place(side * 1.75, 1.95, 0.35), low = limb(la, left ? s.leftLow : s.rightLow, LOW_ARM, LOW_ARM, [side, -0.3, -0.6]);
  return {
    shoulder: at(a, basis(up, AHEAD)), upper: at(a, basis(sub3(a, b), front), ARM_SIZE), fore: at(b, basis(sub3(b, c), front), ARM_SIZE), hand: at(c, basis(sub3(b, c), front), ARM_SIZE),
    fist: plus(c, unit3(sub3(c, b)), FIST * ARM_SIZE),
    lowUpper: at(la, basis(sub3(la, low.middle), AHEAD), LOW_SIZE), lowFore: at(low.middle, basis(sub3(low.middle, low.end), AHEAD), LOW_SIZE), lowHand: at(low.end, basis(sub3(low.middle, low.end), AHEAD), LOW_SIZE),
  };
}
function legs(at: In, s: Stance, side: 1 | -1) {
  const hip = plus(s.hips, [side * 0.95, -0.55, 0], 1), { middle, end } = limb(hip, side === 1 ? s.leftFoot : s.rightFoot, THIGH, SHIN, [side * 0.55, 0, 1]), front = unit3([side * 0.35, 0, 1]);
  return { thigh: at(hip, basis(sub3(hip, middle), front)), shin: at(middle, basis(sub3(middle, end), front)), foot: at(end, basis(UP, front)) };
}
/** One wing in the directions of the chest, for the left side. `beat` moves it up and down. */
function wing(open: number, beat: number, side: 1 | -1, out: (p: Vec3) => Vec3, front: Vec3): Wing {
  const lift = 0.62 + 0.40 * open + beat, to = (p: Vec3, a: number, far: number, z: number): Vec3 => [p[0] + Math.cos(a) * far, p[1] + Math.sin(a) * far, p[2] + z], root: Vec3 = [0.9, 3.2, -1.0];
  const elbow = to(root, lift, 2.6, -1.3), wrist = to(elbow, lift + 0.32, 3.6, -0.5), world = (p: Vec3): Vec3 => out([p[0] * side, p[1], p[2]]);
  const fingers = FINGERS.map(([more, far], i): readonly [Vec3, Vec3, Vec3] => {
    const a = lift + more - 0.5 * (1 - open) * i / 4 - beat * 0.35 * (i / 4), tip = to(wrist, a, far, -0.9 + 0.25 * i), middle = plus(mix3(wrist, tip, 0.5), [-Math.sin(a), Math.cos(a), 0], 0.55);
    return [world(wrist), world(middle), world(tip)];
  });
  return { shoulder: world(root), elbow: world(elbow), wrist: world(wrist), fingers, hem: [world(elbow), world(plus(elbow, [0.5, -1.8, -0.3], 1)), world(plus(elbow, [0.4, -4.0, 0.1], 1))], front };
}

/** `beat` is the slow stroke of the wings, about -0.15 to 0.15. */
export function wardenJoints({ at: base, yaw, scale, stance: s, jolt }: Warden, beat = 0): WardenJoints {
  const root: Joint = { at: base, way: turned(0, yaw), scale }, spine = unit3(plus(s.spine, [0.02, 0.05, -0.26], jolt)), way = basis(spine, AHEAD);
  const place = (x: number, y: number, z: number): Vec3 => plus(s.hips, along(way, [x, y, z]), 1), at: In = (p, w, size = 1) => ({ at: pointOf(root, p), way: within(w, root.way), scale: scale * size }), world = (p: Vec3): Vec3 => pointOf(root, p);
  const neck = place(0, 4.15, 0.80), look = basis(UP, plus(s.look, [0, 0.34, 0], jolt)), skull = at(neck, look, HEAD_SIZE), face = (x: number, y: number, z: number): Vec3 => world(plus(neck, along(look, [x, y, z]), 1));
  const left = arms(at, s, 1, place), right = arms(at, s, -1, place), legL = legs(at, s, 1), legR = legs(at, s, -1), blade = basis(s.blade, s.cut), trunk = at(s.hips, way);
  const wings = ([1, -1] as const).map(side => wing(s.wings - jolt * 0.18, beat, side, p => world(place(...p)), along(root.way, way[2]))) as unknown as readonly [Wing, Wing];
  const bones: Readonly<Record<WardenBone, Joint>> = {
    trunk, mane: at(place(0, 3.8, 0), way), skull, jaw: { at: pointOf(skull, [0, 0.02, 0]), way: within(turned(s.jaw + jolt * 0.15), skull.way), scale: skull.scale },
    shoulder_left: left.shoulder, shoulder_right: right.shoulder, upper_left: left.upper, upper_right: right.upper, fore_left: left.fore, fore_right: right.fore, hand_left: left.hand, fist_left: left.hand, hand_right: right.hand,
    low_upper_left: left.lowUpper, low_upper_right: right.lowUpper, low_fore_left: left.lowFore, low_fore_right: right.lowFore, low_hand_left: left.lowHand, low_hand_right: right.lowHand,
    thigh_left: legL.thigh, thigh_right: legR.thigh, shin_left: legL.shin, shin_right: legR.shin, foot_left: legL.foot, foot_right: legR.foot, cleaver: at(right.fist, blade),
  };
  const places: WardenPlaces = {
    core: world(place(0, 2.75, 1.7)), head: face(0, 0.8, 1.2), mouth: face(0, -0.10, 1.3), eyeLeft: face(0.46, 0.72, 1.05), eyeRight: face(-0.46, 0.72, 1.05), crown: face(0, 1.9, -0.1), chestLeft: world(place(1.2, 3.0, 1.7)), chestRight: world(place(-1.2, 3.0, 1.7)), belly: world(place(0, 1.2, 1.3)),
    shoulderLeft: world(place(2.5, 3.9, 0.9)), shoulderRight: world(place(-2.5, 3.9, 0.9)), fistLeft: world(left.fist), fistRight: world(right.fist), edge: world(plus(right.fist, blade[1], EDGE)), edgeTip: world(plus(right.fist, blade[1], 7.4)),
  };
  return { bones, wings, places };
}

/** Where the giant must stand so that one of its places is exactly at a point of the world in this stance. */
export function standFor(place: WardenPlace, spot: Vec3, stance: Stance, yaw: number, scale = GIANT): Vec3 {
  return sub3(spot, wardenJoints({ at: [0, 0, 0], yaw, scale, stance, jolt: 0 }).places[place]);
}
/** A place of the world in the giant's own directions, for what is fixed to it. */
export const onWarden = ({ at, way, scale }: Joint, p: Vec3): Vec3 => scale3(seenFrom(way, sub3(p, at)), 1 / scale);
