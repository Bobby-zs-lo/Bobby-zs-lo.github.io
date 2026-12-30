// The last cage, and how the mech cuts its way out: ten great spikes of ice shoot
// up around it, and it takes them all with two swords. Written down as keys, for
// an upright phone. Times are milliseconds after zero; every cut falls on a beat
// or half a beat of the music.
import { lerp } from '../core/ease.ts';
import { add3, mix3, type Vec3 } from '../core/place.ts';
import { plus, pointOf, scale3, sub3 } from '../core/rig.ts';
import { read, type Key, type Pace, type Track, type Window } from '../core/track.ts';
import type { ShotCam } from '../render/shot.ts';
import { bodyJoint, type Body } from './mech.ts';
import { HOVERS_AT, MECH, SLEEPS_AT, STANDS } from './place.ts';
import { mixPose, POSES, type Pose, type PoseName } from './poses.ts';

// ── the great moments ───────────────────────────────────────────────────────
/** The spikes shut; the blade parts; it leaps; it hangs in the air; the last cut; it rises; the wings snap open and the pose is held. */
export const CAGE_MS = 450, PARTS_MS = 1_000, LEAPS_MS = 3_000, HANGS_MS = 4_150, LAST_CUT_MS = 5_000, RISES_MS = 5_700, POSE_MS = 6_600;

// ── the cage ────────────────────────────────────────────────────────────────
export interface Spike { /** On the ice, from the middle of the lake's dial. */ readonly at: Vec3; readonly high: number; readonly wide: number; /** How far it leans inwards. */ readonly lean: number; readonly risesMs: number; readonly cutMs: number; /** When it falls apart: at once, or all together with the last cut. */ readonly fallsMs: number; /** Where it is cut: a share of its height, and how the cut slants. */ readonly cutAt: number; readonly slant: number }
const RISE_EVERY_MS = 70;
/** Where, how high, how wide, and when it is cut. In the order in which they rise. */
const CAGE: readonly (readonly [x: number, z: number, high: number, wide: number, cutMs: number, cutAt: number, slant: number])[] = [
  [0.4, -4.4, 11.6, 1.05, LAST_CUT_MS, 0.42, 0.75], [-4.7, 0.9, 8.6, 0.80, 2_500, 0.48, 0.05], [4.8, 0.7, 8.9, 0.82, 2_500, 0.46, -0.05], [-2.0, 4.2, 6.9, 0.70, 1_750, 0.56, 0.06], [2.3, 4.1, 6.6, 0.70, 2_000, 0.52, 0.85],
  [-3.9, 3.0, 8.0, 0.76, 3_250, 0.55, 0.60], [4.1, 2.8, 8.3, 0.78, 3_500, 0.60, -0.60], [-4.6, -2.4, 9.8, 0.90, 3_750, 0.62, 0.55], [4.4, -2.7, 10.2, 0.92, 4_000, 0.66, -0.70], [-2.2, -4.2, 9.4, 0.86, 2_500, 0.44, 0.05],
];
const AT_ONCE_MS = 90, LEAN = 0.17;
export const SPIKES: readonly Spike[] = CAGE.map(([x, z, high, wide, cutMs, cutAt, slant], k) => ({ at: [STANDS[0] + x, 0, STANDS[2] + z], high, wide, lean: LEAN, risesMs: CAGE_MS + k * RISE_EVERY_MS, cutMs, fallsMs: cutMs < LEAPS_MS ? cutMs + AT_ONCE_MS : LAST_CUT_MS + (k % 5) * 40, cutAt, slant }));

// ── where it is ─────────────────────────────────────────────────────────────
/** `arch` is how high the jump to this key goes. */
interface Step { readonly at: Vec3; readonly yaw: number; readonly pitch: number; readonly roll: number; readonly arch: number }
/** So far the ankle is above the ice when a foot stands on it, in the mech's own measure. */
const SOLE = 0.34;
/** Height at which the lower foot of a pose stands on the ice. */
export const onIce = (name: PoseName): number => -(Math.min(POSES[name].leftLeg.foot[1], POSES[name].rightLeg.foot[1]) - SOLE) * MECH;
const Z = STANDS[2], TURN = 2 * Math.PI;
const go = (ms: number, at: Vec3, pace: Pace = 'soft', { yaw = 0, pitch = 0, roll = 0, arch = 0 }: Partial<Omit<Step, 'at'>> = {}): Key<Step> => ({ ms, pace, to: { at, yaw, pitch, roll, arch } });
/** After the wheel it has turned once around itself; from there on it is written down from zero again. */
const STEPS: Track<Step> = [
  go(0, [0, SLEEPS_AT, Z]), go(900, [0, 0.45, Z]), go(1_250, [0, onIce('parts'), Z], 'in'),
  go(1_500, [0.15, onIce('flatRaised'), Z - 0.2]), go(1_750, [0.10, onIce('flatHit'), Z + 0.9], 'in'), go(1_850, [0.10, onIce('flatThrough'), Z + 1.0], 'out'),
  go(2_000, [-0.15, onIce('riseHit'), Z + 1.2]), go(2_120, [-0.15, onIce('riseThrough'), Z + 1.1], 'out'),
  go(2_250, [0, 0.35, Z + 0.3], 'soft', { yaw: -0.5 }), go(2_720, [0, 0.55, Z], 'even', { yaw: TURN * 1.0 }), go(2_721, [0, 0.55, Z], 'cut'),
  go(2_900, [0, onIce('coils'), Z], 'in'), go(3_010, [0, onIce('coils'), Z], 'even', { yaw: -0.7 }),
  go(3_250, [-2.5, 0.9, Z + 1.2], 'out', { yaw: -0.75, pitch: 0.45, roll: 0.30 }), go(3_500, [2.6, 2.0, Z + 1.0], 'soft', { yaw: 0.75, pitch: 0.40, roll: -0.35, arch: 0.5 }),
  go(3_750, [-2.5, 3.6, Z - 0.8], 'soft', { yaw: -0.80, pitch: 0.35, roll: 0.40, arch: 0.5 }), go(4_000, [2.3, 5.2, Z - 1.0], 'soft', { yaw: 0.65, pitch: 0.30, roll: -0.30, arch: 0.4 }),
  go(4_380, [0, 7.1, Z - 0.4], 'out', { yaw: 0, pitch: -0.12 }), go(4_750, [0, 7.35, Z - 0.3], 'even', { pitch: -0.16 }), go(4_990, [0, onIce('cross') + 0.2, Z + 3.7], 'in', { pitch: 0.30 }), go(5_000, [0, onIce('cross'), Z + 4.0], 'even', { pitch: 0.12 }),
  go(5_500, [0, onIce('rests'), Z + 4.7], 'out'), go(RISES_MS - 1, [0, onIce('rests'), Z + 4.7], 'even'),
  go(RISES_MS, [0, HOVERS_AT - 0.45, Z], 'cut'), go(POSE_MS, [0, HOVERS_AT, Z], 'soft'),            // the picture is cut here, and it already hangs in the air
];
const mixStep = (a: Step, b: Step, t: number, even: number): Step => ({ at: add3(mix3(a.at, b.at, t), [0, 4 * b.arch * even * (1 - even), 0]), yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), roll: lerp(a.roll, b.roll, t), arch: b.arch });

// ── what it does ────────────────────────────────────────────────────────────
const strike = (ms: number, name: PoseName, pace: Pace = 'soft'): Key<Pose> => ({ ms, pace, to: POSES[name] });
/** A blow: raised, through in a flash, held for a moment, and out. */
const blow = (hit: number, name: 'flat' | 'rise'): Track<Pose> => [strike(hit - 60, `${name}Raised`, 'even'), strike(hit - 28, `${name}Passing`, 'in'), strike(hit, `${name}Hit`, 'even'), strike(hit + 60, `${name}Hit`, 'even'), strike(hit + 130, `${name}Through`, 'out')];
const ACTS: Track<Pose> = [
  strike(0, 'defies', 'cut'), strike(900, 'defies'), strike(1_250, 'parts', 'out'), strike(1_400, 'parts', 'even'), strike(1_600, 'flatRaised', 'out'), ...blow(1_750, 'flat'), ...blow(2_000, 'rise').slice(1),
  strike(2_250, 'riseThrough', 'even'), strike(2_400, 'wheel', 'out'), strike(2_680, 'wheel', 'even'), strike(2_900, 'coils', 'out'), strike(3_010, 'coils', 'even'),
  strike(3_150, 'dash', 'out'), strike(3_250, 'dashRight', 'in'), strike(3_310, 'dashRight', 'even'), strike(3_400, 'dash'), strike(3_500, 'dashLeft', 'in'), strike(3_560, 'dashLeft', 'even'), strike(3_650, 'dash'), strike(3_750, 'dashRight', 'in'), strike(3_810, 'dashRight', 'even'), strike(3_900, 'dash'), strike(4_000, 'dashLeft', 'in'), strike(4_060, 'dashLeft', 'even'),
  strike(4_400, 'aloft', 'out'), strike(4_760, 'aloft', 'even'), strike(4_890, 'falls', 'soft'), strike(5_000, 'cross', 'even'), strike(5_100, 'cross', 'even'), strike(5_500, 'rests'), strike(RISES_MS - 1, 'rests', 'even'), strike(RISES_MS, 'hangs', 'cut'),
  strike(6_080, 'wheels'), strike(6_420, 'gathers'), strike(POSE_MS, 'rise', 'out'),
];
/** The first pose of the film is the one in which the song has left it. */
export function mechAt(ms: number, before: Body): Body {
  const step = read(STEPS, ms, mixStep), pose = read(ACTS, ms, mixPose), t = Math.min(1, ms / 450);
  return above({ at: step.at, yaw: step.yaw, pitch: step.pitch, roll: step.roll, scale: MECH, pose: t < 1 ? mixPose(before.pose, pose, t * t * (3 - 2 * t)) : pose });
}
/** Between two stances a foot may reach lower than in both: then the whole mech rises a little, so that it never sinks into the ice. */
function above(body: Body): Body {
  const root = bodyJoint(body), low = Math.min(pointOf(root, body.pose.leftLeg.foot)[1], pointOf(root, body.pose.rightLeg.foot)[1]), lift = Math.max(0, SOLE * body.scale - low);
  return lift > 0 ? { ...body, at: plus(body.at, [0, 1, 0], lift) } : body;
}

// ── what the swords leave behind ────────────────────────────────────────────
export interface Cut { readonly ms: number; readonly spikes: readonly number[]; readonly hand: 'left' | 'right' | 'both'; readonly force: number }
export const CUTS: readonly Cut[] = [...new Set(CAGE.map(c => c[4]))].sort((a, b) => a - b).map(ms => {
  const spikes = CAGE.flatMap((c, k) => c[4] === ms ? [k] : []);
  return { ms, spikes, hand: ms === 2_500 || ms === LAST_CUT_MS ? 'both' : ms === 2_000 || ms === 3_500 || ms === 4_000 ? 'left' : 'right', force: ms === LAST_CUT_MS ? 2.2 : ms === 2_500 ? 1.3 : 1 };
});
/** When the left and the right sword leave light in the air. */
export const TRAILS: Readonly<Record<'left' | 'right', readonly Window[]>> = {
  right: [[1_640, 1_960], [2_270, 2_760], [3_160, 3_335], [3_660, 3_835], [4_800, 5_180], [5_800, 6_520]],
  left: [[1_900, 2_220], [2_270, 2_760], [3_410, 3_585], [3_910, 4_085], [4_800, 5_180], [5_800, 6_520]],
};
/** While it wheels, both blades draw their light through half the picture: so it is weaker. */
export const arcAt = (ms: number): number => ms > 2_230 && ms < 2_990 ? 0.45 : 1;
/** When pictures of it stay behind, and when lines of speed run through the picture. */
export const GHOSTS: readonly Window[] = [[3_010, 4_200], [4_780, 5_120]], RUSH: readonly Window[] = [[3_060, 4_150], [4_780, 5_060]];

// ── the camera ──────────────────────────────────────────────────────────────
/** `aim` is measured from the mech by `near`: 0 stays where it is, 1 goes with it. */
interface Cam extends ShotCam { readonly near: number }
const see = (ms: number, eye: Vec3, aim: Vec3, near: number, fov: number, roll = 0, pace: Pace = 'soft'): Key<Cam> => ({ ms, pace, to: { eye, aim, near, fov, roll } });
const CHEST = 4.9, GOES = 0.80, HELD = 1 - GOES;
const CAMERA: Track<Cam> = [
  see(0, [-0.6, 2.0, 3.6], [0, 4.4, 0], 1, 56), see(1_300, [-2.6, 1.7, -0.6], [0, CHEST, 0], 1, 58, -4), see(1_750, [-1.9, 1.35, -0.7], [0.2, CHEST, 0], 1, 56, -6), see(2_150, [0.4, 1.2, -0.9], [0, CHEST - 0.2, 0], 1, 58, 3), see(2_720, [2.3, 1.5, -0.7], [0, CHEST - 0.3, 0], 1, 60, 5),
  see(3_050, [1.2, 1.4, -0.4], [0, 3.9 - 3.9 * GOES + 4.4 * GOES, Z * HELD], GOES, 66, 2), see(4_050, [-0.5, 1.5, -0.3], [0, 4.6 * HELD + 4.2 * GOES, Z * HELD], GOES, 68, -3),
  see(4_420, [1.5, 0.9, -2.0], [0, 5.3, 0], 1, 62, -7), see(4_800, [1.0, 0.8, -2.3], [0, 5.4, 0], 1, 58, -8), see(4_960, [-0.8, 1.0, 2.2], [0.1, 3.4, 0], 1, 58, 5, 'cut'), see(5_700, [-0.6, 1.1, 1.6], [0, 3.6, 0], 1, 54, 2, 'out'),
];
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ eye: mix3(a.eye, b.eye, t), aim: mix3(a.aim, b.aim, t), near: lerp(a.near, b.near, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll, b.roll, t) });
/** The camera looks after the mech a little late, so that it can run away from it, but only so far. */
const LATE_MS = 60, LATE_MOST = 1.1;
export function camAt(ms: number): ShotCam {
  const { eye, aim, near, fov, roll } = read(CAMERA, ms, mixCam), now = read(STEPS, ms, mixStep).at, behind = sub3(read(STEPS, Math.max(0, ms - LATE_MS), mixStep).at, now), k = Math.min(1, LATE_MOST / Math.max(1e-6, Math.hypot(...behind)));
  return { eye, fov, roll, aim: add3(aim, scale3(add3(now, scale3(behind, k)), near)) };
}
