// Short words for writing shots.
import { add3, type Vec3 } from '../../core/place.ts';
import { heroAt, type Cam, type Key, type Pace, type Shot, type Stand, type Step, type Track } from '../film.ts';
import { POSES, type Pose, type PoseName } from '../poses.ts';
import { scale3 } from '../../core/rig.ts';
import { aimFor } from '../../render/shot.ts';
import { STANCES, type StanceName } from '../stances.ts';
import { ABYSS, GIANT, wardenJoints, type WardenPlace } from '../warden.ts';

/** An exchange of blows, and a technique: how long they are. Their blows land at .45, 1.45, 2.45 and 3.45 seconds. */
export const EXCHANGE_MS = 3_000, TECHNIQUE_MS = 4_000;
/** Before a shot begins the fighter is already on the way; so long before. */
const EARLIER = -300;

/** The angle that looks from one place to another. Straight away from us is half a turn. */
export function facing(from: Vec3, to: Vec3): number { const a = Math.atan2(to[0] - from[0], to[2] - from[2]); return a < 0 ? a + TURN : a; }
export const TURN = 2 * Math.PI, AWAY = Math.PI;

type Turned = Partial<Omit<Step, 'at'>>;
export const go = (ms: number, at: Vec3, pace: Pace = 'soft', { yaw = AWAY, pitch = 0, roll = 0, arch = 0 }: Turned = {}): Key<Step> => ({ ms, pace, to: { at, yaw, pitch, roll, arch } });
export const strike = (ms: number, pose: PoseName, pace: Pace = 'soft'): Key<Pose> => ({ ms, pace, to: POSES[pose] });
export const looms = (ms: number, stance: StanceName, pace: Pace = 'soft', at: Vec3 = ABYSS, yaw = 0): Key<Stand> => ({ ms, pace, to: { stance: STANCES[stance], at, yaw } });

// ── camera ──────────────────────────────────────────────────────────────────
interface Look { readonly roll?: number; readonly fov?: number; readonly near?: number; readonly pace?: Pace }
/** A camera that is placed by hand. */
export const see = (ms: number, eye: Vec3, aim: Vec3, { roll = 0, fov = 62, near = 0, pace = 'soft' }: Look = {}): Written => ({ ms, pace, cam: () => ({ eye, aim, roll, fov, near }) });
/** A camera that is so far from the fighter's chest and shows them at this place of an upright phone's picture (-1 to 1). It goes with them by `near`. */
export const follow = (ms: number, from: Vec3, on: readonly [x: number, y: number], { roll = 0, fov = 62, near = 0.9, pace = 'soft' }: Look = {}): Written => ({
  ms, pace, cam: hero => { const chest = add3(hero, [0, CHEST, 0]), eye = add3(chest, from), aim = aimFor(eye, chest, on, fov, roll), back = scale3(hero, -near); return { eye: add3(eye, back), aim: add3(aim, back), roll, fov, near }; },
});
interface Written { readonly ms: number; readonly pace: Pace; readonly cam: (hero: Vec3) => Cam }
const CHEST = 1.4;

// ── blows ───────────────────────────────────────────────────────────────────
export type Blow = 'down' | 'left' | 'right' | 'rise';
/** One blow that lands at `hit`: swing back, wait, through in a flash, hold, and out. */
export const blow = (kind: Blow, hit: number, { back = 330 }: { readonly back?: number } = {}): Track<Pose> => [
  strike(hit - back, `${kind}Raised`, 'out'), strike(hit - 95, `${kind}Raised`, 'even'), strike(hit - 35, `${kind}Passing`, 'in'), strike(hit, `${kind}Hit`, 'even'), strike(hit + 90, `${kind}Hit`, 'even'), strike(hit + 240, `${kind}Through`, 'out'),
];
export const thrust = (hit: number, back = 330): Track<Pose> => [strike(hit - back, 'thrustRaised', 'out'), strike(hit - 80, 'thrustRaised', 'even'), strike(hit, 'thrustHit', 'in')];
/** The two halves of a running step, again and again. */
export const running = (from: number, to: number, stepMs = 150): Track<Pose> => Array.from({ length: Math.max(1, Math.round((to - from) / stepMs)) + 1 }, (_, i) => strike(from + i * stepMs, i % 2 ? 'dashOther' : 'dash', 'soft'));
/** When the blade of a blow leaves light. */
export const swish = (hit: number): readonly [number, number] => [hit - 110, hit + 170];

/** Where a place of the giant is in a stance; `by` moves it. */
export function spot(stance: StanceName, place: WardenPlace, more: Vec3 = [0, 0, 0], at: Vec3 = ABYSS): Vec3 { return add3(wardenJoints({ at, yaw: 0, scale: GIANT, stance: STANCES[stance], jolt: 0 }).places[place], more); }
/** `v` moved by x, y and z. */
export const by = (v: Vec3, x: number, y: number, z: number): Vec3 => [v[0] + x, v[1] + y, v[2] + z];
/** Where the fighter's feet must be so that a blow reaches this place from the front. */
export const before = (v: Vec3, x = 0, y = 0): Vec3 => [v[0] + x, v[1] - 1.75 + y, v[2] + 3.0];

type Draft = Pick<Shot, 'name' | 'ms' | 'steps' | 'poses' | 'giant' | 'hits'> & Partial<Omit<Shot, 'camera'>> & { readonly camera: readonly Written[] };
const early = <V>(track: Track<V>): Track<V> => { const sorted = [...track].sort((a, b) => a.ms - b.ms); return sorted[0]!.ms > EARLIER ? [{ ...sorted[0]!, ms: EARLIER }, ...sorted] : sorted; };
export function shot({ camera, ...draft }: Draft): Shot {
  const steps = early(draft.steps), base: Shot = { marks: [], trails: [], ghosts: [], rush: [], rocks: [], still: draft.ms / 2, ...draft, camera: [], steps, poses: early(draft.poses), giant: early(draft.giant) };
  return { ...base, camera: early(camera.map(({ ms, pace, cam }) => ({ ms, pace, to: cam(heroAt(base, ms).at) }))) };
}
