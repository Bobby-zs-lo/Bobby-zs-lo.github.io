// Where we stand: beside the road and a little behind the rider, so that he rides
// into the picture and the first star stands over his way. The camera goes back and
// forth with the size of the mount; it is never cut.
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { plus } from '../core/rig.ts';
import { valuesFor, viewFor, type View, type Views } from '../render/camera.ts';
import type { Moment } from '../render/stage.ts';
import { glideAt } from './finale.ts';
import { EYE, STAR } from './way.ts';

const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390, RAD = Math.PI / 180;
export const CLIP = [0.4, 700] as const;
/** Any width: only the shape counts. */
const AHEAD = 10, WIDE = 1_000;
/** From an eye, turned to the left and up by so many degrees. */
const looking = (eye: Vec3, turn: number, up: number, fov: number): View => ({ target: [eye[0] - Math.sin(turn * RAD) * Math.cos(up * RAD) * AHEAD, eye[1] + Math.sin(up * RAD) * AHEAD, eye[2] - Math.cos(turn * RAD) * Math.cos(up * RAD) * AHEAD], azimuth: turn, elevation: -up, fov, distance: AHEAD });
/** Upright: the approved drawing. On a wide screen we stand further right: the clock has the upper left, the rider the middle, the star the right. */
export const RIDER_VIEWS: Views = [[PHONE_UP, looking(EYE, 0, 4.74, 52)], [TABLET_UP, looking([1.3, 2.1, 8.9], 4.5, 4.4, 48)], [TABLET_SIDE, looking([3.5, 2.1, 8.7], 14.5, 4.8, 43.5)], [PHONE_SIDE, looking([4.1, 2.1, 8.6], 17, 4.6, 41.5)]];
/** At the end: how far we stand from the point of the lance, and how the picture is turned around the star. */
const LAST_VIEWS: readonly (readonly [number, readonly [away: number, turn: number, up: number, fov: number]])[] = [[PHONE_UP, [14.5, 1.0, 4.6, 52]], [TABLET_UP, [13.5, 2.0, 4.6, 51]], [TABLET_SIDE, [12.2, 8, 3.8, 50]], [PHONE_SIDE, [12.2, 9, 4.2, 49]]];

/** Until the start the choices must hide neither rider nor star. */
const ASIDE: readonly (readonly [number, readonly [turn: number, up: number, wider: number]])[] = [[PHONE_UP, [0, 0, 1.06]], [TABLET_UP, [0, 0, 1.10]], [TABLET_SIDE, [3, 0, 1.06]], [PHONE_SIDE, [6, 0, 1.06]]];
export const GLIDE_MS = 2_800;
export const choosingAt = ({ phase, elapsedMs, calm }: Pick<Moment, 'phase' | 'elapsedMs' | 'calm'>): number => phase === 'ready' ? 1 : calm ? 0 : 1 - smoothstep(0, GLIDE_MS, elapsedMs);

/** A larger mount is seen from further away, but hardly from higher up. */
const HIGHER = 0.3;
/** Faster than a clock the picture opens a little. */
const RUSH = 0.035;
export interface Shown {
  /** How much room the mount needs. */ readonly size: number; /** Metres the camera rises with a leap. */ readonly lift: number;
  /** The point of the lance. */ readonly tip: Vec3; readonly finaleMs: number; /** From 0: rushOf in life.ts. */ readonly rush: number; /** 1 until the start, 0 soon after it. */ readonly choosing: number;
}
export function lookAt(from: View, shape: number, { size, lift, tip, finaleMs, rush, choosing }: Shown): View {
  const [turnAside, upAside, wider] = valuesFor(ASIDE, shape) as unknown as readonly [number, number, number], turn = from.azimuth + turnAside * choosing, up = -from.elevation + upAside * choosing;
  const level = looking([0, 0, 0], from.azimuth, -from.elevation, from.fov).target, eye: Vec3 = [(from.target[0] - level[0]) * size, (from.target[1] - level[1]) * size ** HIGHER + lift, (from.target[2] - level[2]) * size], hurried = 1 + RUSH * rush;
  const fov = from.fov * lerp(1, wider, choosing) * hurried, glide = finaleMs > 0 ? glideAt(finaleMs) : 0;
  if (glide <= 0) return looking(eye, turn, up, fov);
  const [away, lastTurn, lastUp, lastFov] = valuesFor(LAST_VIEWS, shape) as unknown as readonly [number, number, number, number], narrow = shape < PHONE_UP ? from.fov / 52 : 1, last = plus(tip, STAR, -away);
  const on = (a: number, b: number): number => lerp(a, b, glide);
  return looking([on(eye[0], last[0]), on(eye[1], last[1]), on(eye[2], last[2])], on(turn, lastTurn), on(up, lastUp), on(fov, lastFov * narrow));
}
/** Where the eye is. */
export function eyeOf({ target, azimuth, elevation, distance }: View): Vec3 { const a = azimuth * RAD, e = elevation * RAD; return [target[0] + Math.sin(a) * Math.cos(e) * distance, target[1] + Math.sin(e) * distance, target[2] + Math.cos(a) * Math.cos(e) * distance]; }
/** Where a point is seen in the picture, from -1 to 1, and how deep. */
export function seenAt(view: View, shape: number, p: Vec3): readonly [x: number, y: number, deep: number] {
  const eye = eyeOf(view), a = view.azimuth * RAD, e = view.elevation * RAD, d: Vec3 = [p[0] - eye[0], p[1] - eye[1], p[2] - eye[2]], half = Math.tan(view.fov * RAD / 2);
  const back: Vec3 = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)], right: Vec3 = [Math.cos(a), 0, -Math.sin(a)], top: Vec3 = [back[1] * right[2], back[2] * right[0] - back[0] * right[2], -back[1] * right[0]];
  const dot = (v: Vec3): number => d[0] * v[0] + d[1] * v[1] + d[2] * v[2], deep = -dot(back);
  return [dot(right) / (deep * half * shape), dot(top) / (deep * half), deep];
}
export const shapeView = (shape: number): View => viewFor(RIDER_VIEWS, shape * WIDE, WIDE);
