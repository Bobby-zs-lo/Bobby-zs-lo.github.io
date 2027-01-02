// How every mount moves: trunk, neck, tail and legs, as joints in the mount's own
// space (front +z, the road at 0). The same moment always gives the same joints.
import { clamp01, lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { along, basis, limb, long3, plus, pointOf, sub3, turned, unit3, type Joint, type Way } from '../core/rig.ts';
import { footAt, mixFeet, RESTING, swing, type Foot, type Loop } from './gait.ts';
import { posed, SKELETONS, spanOf, turnedTo, type Frame, type Skeleton } from './skeleton.ts';

/** What a mount is doing. */
export interface Going {
  /** Time for legs: it stops and hurries softly. */
  readonly strideMs: number;
  /** 0 stands, 1 runs. */
  readonly gait: number;
  /** Seconds for breathing and for tails; 0 with reduced motion. */
  readonly seconds: number;
  /** 0 on the road, 1 in the middle of a great leap. */
  readonly leap: number;
  /** 0 on four legs, 1 on two. */
  readonly rear: number;
}
type Names = readonly [upper: string, lower: string, shank: string, foot: string];
/** A leg: when it lands, its round, and how it is held in a leap and when the mount rears: metres from its shoulder or hip, in the directions of the body. */
interface Leg { readonly names: Names; readonly isFore: boolean; readonly lands: number; readonly loop: Loop; readonly leaping: Held; readonly rearing: Held }
interface Held { readonly to: Vec3; readonly lean: number; readonly curl: number }
interface Trunk {
  /** Lower in the gait; up and down; nodding; bending and stretching of the back. The second number is the part of the round at which it is greatest. */
  readonly sink: number; readonly bob: readonly [number, number]; readonly nod: readonly [number, number]; readonly arch: readonly [number, number];
  /** The neck reaches forward in the gait, and swings against the body. */
  readonly reach: number; readonly neck: number; readonly tail: number;
}
interface Runner { readonly frame: Frame; readonly periodMs: number; readonly trunk: Trunk; readonly legs: readonly Leg[] }
interface Glider { readonly frame: Frame; readonly periodMs: number }

const fours = (names: Names, isFore: boolean, lands: readonly [number, number], loop: Loop, leaping: readonly [Held, Held], rearing: readonly [Held, Held]): readonly Leg[] =>
  (['+', '-'] as const).map((mark, i) => ({ names: names.map(n => n + mark) as unknown as Names, isFore, lands: lands[i]!, loop, leaping: leaping[i]!, rearing: rearing[i]! }));
const held = (ahead: number, up: number, lean: number, curl: number): Held => ({ to: [0, up, ahead], lean, curl });
const FORE: Names = ['arm', 'fore', 'shank', 'hoof'], HIND: Names = ['thigh', 'gask', 'hank', 'heel'];

const HORSE: Runner = {
  frame: 'horse', periodMs: 500, trunk: { sink: 0.07, bob: [0.055, 0.84], nod: [0.075, 0.30], arch: [0.07, 0.02], reach: 0.20, neck: 0.10, tail: 0.75 },
  legs: [
    ...fours(FORE, true, [0.36, 0.48], { duty: 0.19, front: 0.42, back: -0.36, lean: [0, 0], air: [[0.32, -0.42, 0.40, 0, 1.3], [0.50, 0.00, 0.62, 0, 1.5], [0.68, 0.58, 0.66, 0, 0.7], [0.86, 0.72, 0.26, 0, 0.1]] }, [held(0.82, -0.42, 0, 0.4), held(0.30, -0.44, 0, 1.5)], [held(0.44, -0.50, 0, 1.4), held(0.20, -0.62, 0, 1.6)]),
    ...fours(HIND, false, [0, 0.09], { duty: 0.19, front: 0.50, back: -0.30, lean: [0.35, -0.45], air: [[0.32, -0.62, 0.20, -1.0, 1.2], [0.48, -0.50, 0.42, -1.2, 1.5], [0.68, 0.15, 0.40, -0.9, 0.8], [0.86, 0.62, 0.20, 0.1, 0.1]] }, [held(-0.72, -0.72, -0.95, 1.1), held(-0.52, -0.82, -0.8, 0.9)], [held(0.10, -1.02, 0.10, 0), held(-0.16, -1.06, 0, 0)]),
  ],
};
const CAT: Runner = {
  frame: 'cat', periodMs: 500, trunk: { sink: 0.10, bob: [0.08, 0.88], nod: [0.09, 0.32], arch: [0.20, 0.06], reach: 0.18, neck: 0.16, tail: 0.55 },
  legs: [
    ...fours(FORE, true, [0.42, 0.55], { duty: 0.20, front: 0.50, back: -0.40, lean: [0, 0], air: [[0.33, -0.55, 0.30, 0, 1.2], [0.50, -0.05, 0.55, 0, 1.4], [0.68, 0.65, 0.66, 0, 0.6], [0.86, 0.85, 0.28, 0, 0.1]] }, [held(1.02, -0.50, 0, 0.2), held(0.74, -0.80, 0, 0.3)], [held(0.70, -0.40, 0, 0.5), held(0.50, -0.70, 0, 0.9)]),
    ...fours(HIND, false, [0, 0.10], { duty: 0.20, front: 0.62, back: -0.34, lean: [0.40, -0.50], air: [[0.33, -0.75, 0.25, -1.0, 1.1], [0.50, -0.60, 0.50, -1.0, 1.4], [0.70, 0.25, 0.52, -0.2, 0.7], [0.87, 0.78, 0.22, 0.4, 0.1]] }, [held(-1.02, -0.70, -1.0, 1.1), held(-0.80, -0.92, -0.9, 0.9)], [held(0.10, -1.30, 0.1, 0), held(-0.20, -1.34, 0, 0)]),
  ],
};
const MAMMOTH: Runner = {
  frame: 'mammoth', periodMs: 667, trunk: { sink: 0.08, bob: [0.07, 0.15], nod: [0.030, 0.40], arch: [0.025, 0.1], reach: 0.06, neck: 0.05, tail: 0.5 },
  legs: [
    ...fours(FORE, true, [0.25, 0.75], { duty: 0.34, front: 0.75, back: -0.65, lean: [0, 0], air: [[0.50, -0.55, 0.22, 0, 0.6], [0.68, 0.05, 0.38, 0, 0.7], [0.86, 0.62, 0.22, 0, 0.2]] }, [held(0.90, -1.00, 0, 0.3), held(0.60, -1.00, 0, 0.9)], [held(0.90, -0.70, 0, 0.6), held(0.60, -1.00, 0, 0.9)]),
    ...fours(HIND, false, [0, 0.5], { duty: 0.34, front: 0.70, back: -0.65, lean: [0.20, -0.35], air: [[0.50, -0.55, 0.18, -0.5, 0.5], [0.68, 0.05, 0.30, -0.1, 0.5], [0.86, 0.60, 0.16, 0.2, 0.1]] }, [held(-0.85, -1.10, -0.6, 0.5), held(-0.60, -1.20, -0.5, 0.4)], [held(0, -1.38, 0, 0), held(-0.2, -1.38, 0, 0)]),
  ],
};
const SAURIAN: Runner = {
  frame: 'saurian', periodMs: 800, trunk: { sink: 0.10, bob: [0.07, 0.20], nod: [0.035, 0.10], arch: [0, 0], reach: 0.10, neck: 0.05, tail: 0 },
  legs: fours(['thigh', 'shin', 'meta', 'toe'], false, [0, 0.5], { duty: 0.36, front: 1.25, back: -0.95, lean: [0.35, -0.85], air: [[0.50, -1.25, 0.55, -1.3, 0.9], [0.66, -0.35, 0.95, -0.9, 1.1], [0.82, 0.75, 0.85, 0.1, 0.6], [0.92, 1.25, 0.40, 0.35, 0.2]] }, [held(1.10, -1.55, 0.2, 0.4), held(-1.20, -1.60, -1.1, 0.9)], [held(0.6, -2.2, 0.1, 0), held(0.1, -2.2, 0, 0)]),
};
export const MOVES = { horse: HORSE, cat: CAT, mammoth: MAMMOTH, saurian: SAURIAN, dragon: { frame: 'dragon', periodMs: 1_200 }, bike: { frame: 'bike', periodMs: 1_200 }, car: { frame: 'car', periodMs: 700 } } as const satisfies Record<string, Runner | Glider>;
export type Move = keyof typeof MOVES;

/** The whole front turns around the hips when a mount rears. */
const REAR = 0.92, HIPS: Vec3 = [0, 1.28, -0.74];
interface Turns { readonly set: (name: string, pitch: number, yaw?: number, roll?: number) => void; readonly ways: Map<number, Way> }
function turns({ of }: Skeleton): Turns { const ways = new Map<number, Way>(); return { ways, set: (name, pitch, yaw = 0, roll = 0) => void ways.set(of(name), turned(pitch, yaw, roll)) }; }

/** Back, neck and tail of a mount on four legs or two. */
function trunkOf({ trunk: t, frame }: Runner, { gait, seconds, leap, rear }: Going, phase: number): { readonly root: Vec3; readonly ways: Map<number, Way> } {
  const s = SKELETONS[frame], { set, ways } = turns(s), runs = gait * (1 - leap) * (1 - rear), breath = Math.sin(seconds * 1.7), at = s.bones[0]!.at;
  const nod = t.nod[0] * swing(phase, t.nod[1]) * runs - 0.10 * leap, arch = t.arch[0] * swing(phase, t.arch[1]) * runs - 0.10 * leap * Math.sign(t.arch[0]), up = -REAR * rear, body = nod + up;
  set('loin', body); if (frame !== 'saurian') set('hips', nod * 0.6 + up * 0.90 - arch);
  const neck = lerp(0.015 * breath + 0.02 * Math.sin(seconds * 0.9), t.reach + t.neck * swing(phase, t.nod[1] + 0.45), runs) + 0.10 * leap;
  set('chest', body + arch + 0.006 * breath); set('neck', body * 0.55 + neck); set('nape', body * 0.45 + neck * 1.1 + 0.30 * rear);
  set('head', body * 0.3 + neck * 0.45 - 0.07 * runs * swing(phase, t.nod[1] + 0.55) + 0.55 * rear);
  const back = sub3(at, HIPS), lifted = along(turned(up), back);
  return { root: [0, at[1] - t.sink * gait + t.bob[0] * swing(phase, t.bob[1]) * runs + (lifted[1] - back[1]), at[2] + (lifted[2] - back[2])], ways };
}
/** Tails stream in the wind of the ride and swing in the calm. Two even swings are mixed: one that changed its speed would tremble, the more the longer the page is open. */
function tailOf(names: readonly string[], lift: number, { gait, seconds, leap }: Going, set: Turns['set']): void {
  const flies = Math.max(gait, leap);
  names.forEach((name, i) => set(name, lift * flies * (1 + 0.15 * i) + (0.05 + 0.05 * i) * lerp(Math.sin(seconds * 2.0 - i * 1.1), Math.sin(seconds * 5.1 - i * 1.1), flies), (0.10 + 0.08 * i) * Math.sin(seconds * 1.9 - i * 0.9)));
}

/** Knees and stifles bend to the front of the leg, wherever the leg points. */
const bendOf = (from: Vec3, to: Vec3): Vec3 => [0, to[2] - from[2], from[1] - to[1]];

/** Never less than `least`, with a soft bend where that begins: a hind leg that folds too far would lift its knee over the back. */
function atLeast(x: number, least: number, soft: number): number { const h = clamp01(0.5 + 0.5 * (least - x) / soft); return lerp(x, least, h) + soft * h * (1 - h); }

/** One leg, from the joint that carries it to the foot on the road. */
function legOf(s: Skeleton, leg: Leg, joints: readonly Joint[], going: Going, phase: number, ways: Map<number, Way>, places: Map<number, Vec3>): void {
  const [a, b, c, d] = leg.names.map(s.of) as [number, number, number, number], bone = (i: number) => s.bones[i]!, body = joints[bone(a).parent]!, rest = spanOf(bone(c));
  const run: Foot = mixFeet(RESTING, footAt(leg.loop, phase - leg.lands), going.gait * (1 - going.leap)), air = Math.max(going.leap, going.rear), hold = going.rear > 0 ? leg.rearing : leg.leaping;
  const shoulder = pointOf(body, plus(sub3(bone(a).at, bone(bone(a).parent).at), [0, 0, 1], leg.isFore ? 0.25 * run.ahead * (1 - air) : 0));
  const ground = plus(bone(c).to, [0, run.up, run.ahead], 1), stays = going.rear > 0 && !leg.isFore, target = stays ? ground : mix3(ground, plus(shoulder, along(body.way, hold.to), 1), air), lean = lerp(run.lean, hold.lean, air);
  ways.set(d, turned(lerp(run.curl, hold.curl, air))); places.set(a, shoulder);
  if (leg.isFore) {
    const way = turned(-0.85 * lerp(run.ahead, hold.to[2] * 0.9, air) / s.size), elbow = plus(shoulder, along(way, spanOf(bone(a))), 1), { middle, end } = limb(elbow, target, long3(spanOf(bone(b))), long3(rest), bendOf(elbow, target));
    ways.set(a, way); ways.set(b, turnedTo(spanOf(bone(b)), sub3(middle, elbow))); ways.set(c, turnedTo(rest, sub3(end, middle)));
    places.set(b, elbow); places.set(c, middle); places.set(d, end);
    return;
  }
  const slant = Math.atan2(rest[2], -rest[1]) + lean, thigh = long3(spanOf(bone(a))), gask = long3(spanOf(bone(b))), high: Vec3 = plus(target, [0, Math.cos(slant), -Math.sin(slant)], long3(rest));
  const way = unit3(sub3(high, shoulder)), far = long3(sub3(high, shoulder)), hock = plus(shoulder, way, atLeast(far, Math.sqrt(Math.max(0, gask * gask - thigh * thigh)) + 0.36 * thigh, 0.3 * thigh)), toe = plus(target, sub3(hock, high), 1), { middle, end } = limb(shoulder, hock, thigh, gask, bendOf(shoulder, hock));
  ways.set(a, turnedTo(spanOf(bone(a)), sub3(middle, shoulder))); ways.set(b, turnedTo(spanOf(bone(b)), sub3(end, middle))); ways.set(c, turnedTo(rest, sub3(toe, hock)));
  places.set(b, middle); places.set(c, end); places.set(d, plus(end, sub3(toe, hock), 1));
}

function runnerJoints(runner: Runner, going: Going): readonly Joint[] {
  const s = SKELETONS[runner.frame], phase = going.strideMs / runner.periodMs, { root, ways } = trunkOf(runner, going, phase), set: Turns['set'] = (name, p, y = 0, r = 0) => void ways.set(s.of(name), turned(p, y, r));
  if (runner.frame === 'saurian') saurianMore(going, phase, set);
  else tailOf(runner.frame === 'cat' ? ['tail', 'whip', 'tuft'] : ['tail', 'whip'], runner.trunk.tail, going, set);
  if (runner.frame === 'mammoth') trunkSwings(going, phase, set);
  if (runner.frame === 'cat') set('jaw', 0.30 * going.leap + 0.45 * going.rear + 0.10 + 0.04 * Math.sin(going.seconds * 2.2));
  const before = posed(s, { root, ways }), places = new Map<number, Vec3>();
  for (const leg of runner.legs) legOf(s, leg, before, going, phase, ways, places);
  return posed(s, { root, ways, places });
}
/** The tail of the giant swings against its steps, its head stays level, its jaws open in the leap. */
function saurianMore({ gait, seconds, leap }: Going, phase: number, set: Turns['set']): void {
  for (let i = 1; i <= 5; i++) set(`tail${i}`, 0.03 * i * swing(phase * 2, 0.2 + 0.08 * i) * gait, 0.11 * i * (gait * swing(phase, 0.25 + 0.09 * i) + (1 - gait) * 0.5 * Math.sin(seconds * 1.1 - 0.5 * i)));
  set('loin', 0.02 * swing(phase * 2, 0) * gait - 0.06 * leap, 0.05 * swing(phase, 0.1) * gait, 0.04 * swing(phase, 0) * gait);
  set('jaw', 0.16 + 0.05 * Math.sin(seconds * 2) + 0.42 * leap);
  for (const mark of ['+', '-']) { set(`arm${mark}`, 0.25 * swing(phase, mark === '+' ? 0.3 : 0.8) * gait); set(`claw${mark}`, -0.3 + 0.2 * swing(phase, mark === '+' ? 0.4 : 0.9) * gait); }
}
function trunkSwings({ gait, seconds, leap }: Going, phase: number, set: Turns['set']): void {
  const sway = 0.14 * Math.sin(seconds * 1.3);
  ['trunk', 'coil', 'tip'].forEach((name, i) => set(name, -0.16 * gait * (i + 1) * 0.7 - 1.1 * leap * (i + 1) * 0.6 + 0.10 * swing(phase, 0.2 + 0.1 * i) * gait, sway * (i + 1)));
  for (const [mark, side] of [['+', 1], ['-', -1]] as const) set(`ear${mark}`, 0, side * (0.20 * Math.sin(seconds * 2.1) - 0.35 * gait));
}
/** The sea dragon swims over the road: a wave runs down its body, and its fins beat. */
function dragonJoints({ strideMs, gait, seconds, leap }: Going): readonly Joint[] {
  const s = SKELETONS.dragon, { set, ways } = turns(s), phase = strideMs / MOVES.dragon.periodMs, calm = Math.sin(seconds * 1.1), on = 0.35 + 0.65 * gait, wave = (i: number, top: number): number => on * swing(phase, top + 0.13 * i) + (1 - gait) * 0.25 * Math.sin(seconds * 1.1 - 0.7 * i);
  set('loin', -0.10 * wave(0, 0.10) - 0.15 * leap, 0.05 * wave(0, 0)); set('chest', -0.16 * wave(-1, 0.10) - 0.20 * leap, 0.08 * wave(-1, 0)); set('neck', 0.10 * wave(-2, 0.3) + 0.10 * gait, 0.06 * wave(-2, 0)); set('nape', 0.10 * wave(-2, 0.4) + 0.12 * gait, 0.03 * wave(-3, 0)); set('head', 0.05 * calm + 0.10 * gait);
  for (let i = 1; i <= 6; i++) set(`tail${i}`, 0.15 * wave(i, 0.35) * (1 + 0.12 * i) - 0.05, 0.30 * wave(i, 0.10) * (0.5 + 0.18 * i));
  set('jaw', 0.14 + 0.45 * leap + 0.04 * calm);
  for (const [mark, side] of [['+', 1], ['-', -1]] as const) { const beat = 0.50 * swing(phase, 0.2) * on, late = 0.60 * swing(phase, 0.36) * on; set(`fin${mark}`, 0.15, 0, side * beat); set(`tip${mark}`, 0.2, 0, side * (beat + late)); set(`sail${mark}`, 0.1, 0, side * 0.35 * swing(phase, 0.5) * on); }
  const bones = s.bones[0]!.at;
  return posed(s, { root: [0, bones[1] + 0.30 + 0.09 * swing(phase, 0.25) * on, bones[2]], ways });
}
const RIM = 2 * Math.PI;
/** Wheels turn a little slower than the road: at their true speed a screen shows them running backwards. */
const SPIN = 0.8;
export const spinAt = (strideMs: number): number => (strideMs / 1_000 * SPIN % 1) * RIM;
function wheelsJoints(move: 'bike' | 'car', { strideMs, gait, seconds, leap }: Going): readonly Joint[] {
  const s = SKELETONS[move], { set, ways } = turns(s), hum = 0.010 * Math.sin(seconds * 9) * gait, turn = spinAt(strideMs), at = s.bones[0]!.at, sway = 0.035 * Math.sin(seconds * 1.7) * gait;
  set('loin', (move === 'bike' ? -0.16 : -0.05) * leap + hum * 0.5, 0, move === 'bike' ? 0.10 * gait + sway : 0.3 * hum);
  for (const wheel of move === 'bike' ? ['front', 'rear'] : ['wheel+', 'wheel-']) ways.set(s.of(wheel), turned(turn, 0, 0));
  return posed(s, { root: [0, at[1] + hum + (move === 'bike' ? 0.05 + 0.02 * Math.sin(seconds * 2.3) * (1 - gait) : 0), at[2]], ways });
}

/** Every joint of a mount, in its own space and at its own size. */
export function jointsOf(move: Move, going: Going): readonly Joint[] {
  const m = MOVES[move];
  if ('legs' in m) return runnerJoints(m, going);
  return m.frame === 'dragon' ? dragonJoints(going) : wheelsJoints(m.frame, going);
}
/** Where a point of the model is now, when it hangs on one bone only. */
export const carriedBy = (move: Move, joints: readonly Joint[], name: string, point: Vec3): Joint => {
  const s = SKELETONS[MOVES[move].frame], i = s.of(name), joint = joints[i]!;
  return { ...joint, at: pointOf(joint, sub3(point, s.bones[i]!.at)) };
};
export const upright = (way: Way, share: number): Way => basis(mix3(way[1], [0, 1, 0], share), way[2]);
