// How a shot is written down, and what it shows at any moment of it. A shot is
// data: tracks of keys for camera, fighter and giant, blows, and strike effects.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { add3, mix3, type Vec3 } from '../core/place.ts';
import type { Body } from './fighter.ts';
import { mixPose, type Pose } from './poses.ts';
import { scale3 } from '../core/rig.ts';
import { read, type Track, type Window } from '../core/track.ts';
import { mixStance, type Stance } from './stances.ts';
import { GIANT, type Warden, type WardenPlace } from './warden.ts';

export { read, strengthIn, within, type Key, type Pace, type Track, type Window } from '../core/track.ts';

/** The fighter is so many units tall. */
export const TALL = 2.25;

/** Where the fighter is. `arch` is how high the jump to this key goes. */
export interface Step { readonly at: Vec3; readonly yaw: number; readonly pitch: number; readonly roll: number; readonly arch: number }
/** `near` is how far the camera goes with the fighter, 0 to 1; then `eye` and `aim` are measured from the fighter. */
export interface Cam { readonly eye: Vec3; readonly aim: Vec3; /** Degrees. */ readonly roll: number; readonly fov: number; readonly near: number }
export interface Stand { readonly stance: Stance; readonly at: Vec3; readonly yaw: number }

export interface Hit { readonly ms: number; readonly on: WardenPlace | Vec3; /** 1 is a normal blow. */ readonly force: number; /** False when blade meets blade: the giant is not hurt. */ readonly hurts: boolean; /** Radius of the burst; without it large on the giant and small near the fighter. */ readonly size?: number }
interface Timed { readonly ms: number }
interface Hued { /** Which sword of light gives the colour; -1 is the fighter's own ice. */ readonly hue?: number }
/** Things that a strike leaves in the air for a moment. */
export type Mark =
  | Timed & Hued & { readonly kind: 'wave'; readonly from: Vec3; readonly to: Vec3 | WardenPlace; readonly size: number; readonly roll: number; readonly takes: number }
  | Timed & Hued & { readonly kind: 'cut'; readonly at: Vec3 | WardenPlace; readonly size: number; readonly roll: number; /** A straight line instead of a crescent. */ readonly line?: boolean; readonly lasts?: number }
  | Timed & Hued & { readonly kind: 'ring'; readonly at: Vec3 | WardenPlace; readonly size: number; readonly up: Vec3 }
  | Timed & Hued & { readonly kind: 'bolt'; readonly from: Vec3; readonly to: Vec3; readonly lasts?: number }
  | Timed & { readonly kind: 'slam'; readonly at: Vec3; readonly size: number }
  | Timed & Hued & { readonly kind: 'ghost'; readonly body: Body; readonly lasts: number }
  | Timed & { readonly kind: 'fire'; readonly to: Vec3; readonly until: number; readonly splitFrom: number }
  | Timed & { readonly kind: 'stone'; readonly from: Vec3; readonly to: Vec3; readonly size: number; readonly lands: number; readonly cutAt: number }
  | Timed & Hued & { readonly kind: 'spear'; readonly sword: number; readonly to: Vec3 | WardenPlace; readonly takes: number };
export type MarkOf<K extends Mark['kind']> = Extract<Mark, { kind: K }>;

export interface Shot {
  readonly name: string;
  readonly ms: number;
  readonly camera: Track<Cam>;
  readonly steps: Track<Step>;
  readonly poses: Track<Pose>;
  readonly giant: Track<Stand>;
  readonly hits: readonly Hit[];
  readonly marks: readonly Mark[];
  /** When the blade leaves a trail of light, and when the fighter is so fast that pictures of them stay behind. */
  readonly trails: readonly Window[];
  readonly ghosts: readonly Window[];
  /** When lines of speed run through the picture. */
  readonly rush: readonly Window[];
  /** Floating rocks that belong to the shot: where one can stand. */
  readonly rocks: readonly { readonly at: Vec3; readonly size: number }[];
  /** The moment that is shown when things should not move. */
  readonly still: number;
  /** At least so much is everything behind the fighter dimmed (hurry.ts), 0 to 1: for shots with so many lights that their speed alone does not tell. */
  readonly dim?: number;
}

const mixStep = (a: Step, b: Step, t: number, even: number): Step => ({ at: add3(mix3(a.at, b.at, t), [0, 4 * b.arch * even * (1 - even), 0]), yaw: lerp(a.yaw, b.yaw, t), pitch: lerp(a.pitch, b.pitch, t), roll: lerp(a.roll, b.roll, t), arch: b.arch });
const mixCam = (a: Cam, b: Cam, t: number): Cam => ({ eye: mix3(a.eye, b.eye, t), aim: mix3(a.aim, b.aim, t), roll: lerp(a.roll, b.roll, t), fov: lerp(a.fov, b.fov, t), near: lerp(a.near, b.near, t) });
const mixStand = (a: Stand, b: Stand, t: number): Stand => ({ stance: mixStance(a.stance, b.stance, t), at: mix3(a.at, b.at, t), yaw: lerp(a.yaw, b.yaw, t) });

export function heroAt(shot: Shot, ms: number): Body {
  const { at, yaw, pitch, roll } = read(shot.steps, ms, mixStep);
  return { at, yaw, pitch, roll, scale: TALL, pose: read(shot.poses, ms, mixPose) };
}

const JOLT_IN_MS = 60, JOLT_OUT_MS = 650;
/** How far the blows of this shot bend the giant back at a moment. */
export const joltAt = ({ hits }: Pick<Shot, 'hits'>, ms: number): number => hits.reduce((most, { ms: hit, force, hurts }) => {
  const since = ms - hit;
  return !hurts || since < 0 ? most : Math.max(most, Math.min(1, force * 0.55) * clamp01(since / JOLT_IN_MS) * (1 - smoothstep(JOLT_IN_MS, JOLT_OUT_MS, since)));
}, 0);

export function wardenAt(shot: Shot, ms: number): Warden {
  const { stance, at, yaw } = read(shot.giant, ms, mixStand);
  return { at, yaw, scale: GIANT, stance, jolt: joltAt(shot, ms) };
}

/** The camera goes with the fighter a little late, so that they can run away from it, but only so far. */
const LATE_MS = 65, LATE_MOST = 1.3;
/** Over the arena it never goes through the floor. */
const LOWEST = 0.5, FLOOR_ENDS = -14;
export function camAt(shot: Shot, ms: number): Cam {
  const cam = read(shot.camera, ms, mixCam), now = heroAt(shot, ms).at, then = heroAt(shot, ms - LATE_MS).at, late: Vec3 = [then[0] - now[0], then[1] - now[1], then[2] - now[2]], k = Math.min(1, LATE_MOST / Math.max(1e-6, Math.hypot(...late))), by = scale3(add3(now, scale3(late, k)), cam.near);
  const eye = add3(cam.eye, by);
  return { ...cam, eye: eye[2] > FLOOR_ENDS ? [eye[0], Math.max(LOWEST, eye[1]), eye[2]] : eye, aim: add3(cam.aim, by) };
}

export { kickAt } from '../render/shot.ts';
/** All goes dark for a moment, except for the strike: as the great blow of a technique lands. */
const DARK_MS = 70, GREAT = 2;
export const darkAt = ({ hits }: Pick<Shot, 'hits'>, ms: number): number => hits.some(h => h.force >= GREAT && ms >= h.ms && ms < h.ms + DARK_MS) ? 1 : 0;
