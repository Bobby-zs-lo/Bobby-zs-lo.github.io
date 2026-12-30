// Cameras of a film. A shot is written for an upright phone; on wider screens the
// picture is lower, so we stand as if nearer, and look a little further down,
// where the fighter is.
import { smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import type { PerspectiveCamera } from 'three';
import { cross3, dot3, long3, plus, sub3, unit3, type Way } from '../core/rig.ts';
import { randomAt } from '../core/rng.ts';
import { valuesFor, type View } from './camera.ts';

/** Where the camera is, what it looks at, how it leans and how wide it sees; both in degrees. */
export interface ShotCam { readonly eye: Vec3; readonly aim: Vec3; readonly roll: number; readonly fov: number }

export const PHONE_UP = 390 / 844;
const TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;
/** Share of the height that is seen, and how far the middle moves down, in halves of the picture. */
export const SCREENS: readonly (readonly [number, readonly [height: number, lower: number]])[] = [[PHONE_UP, [1, 0]], [TABLET_UP, [0.90, 0.03]], [TABLET_SIDE, [0.72, 0.12]], [PHONE_SIDE, [0.62, 0.17]]];
const RAD = Math.PI / 180;

export function viewOf({ eye, aim, roll, fov }: ShotCam, shape: number, screens = SCREENS): View {
  const [height, lower] = valuesFor(screens, shape) as unknown as readonly [number, number], narrow = shape < PHONE_UP ? PHONE_UP / shape : 1;
  const back = sub3(eye, aim), distance = long3(back), azimuth = Math.atan2(back[0], back[2]), elevation = Math.asin(back[1] / distance), half = Math.tan(fov * RAD / 2) * height * narrow, down = Math.atan(half * lower);
  // the eye stays where it is; only the direction changes
  const e = elevation + down, target: Vec3 = [eye[0] - Math.sin(azimuth) * Math.cos(e) * distance, eye[1] - Math.sin(e) * distance, eye[2] - Math.cos(azimuth) * Math.cos(e) * distance];
  return { target, azimuth: azimuth / RAD, elevation: e / RAD, fov: 2 * Math.atan(half) / RAD, distance, roll };
}
/** So far from the eye is the point a camera looks at. */
const FAR = 60;
/** Where a camera must look so that a point appears at a place of the picture. */
export function aimFor(eye: Vec3, point: Vec3, [x, y]: readonly [number, number], fov: number, roll: number): Vec3 {
  const up = Math.tan(fov * Math.PI / 360), c = Math.cos(roll * Math.PI / 180), s = Math.sin(roll * Math.PI / 180), wide = x * up * PHONE_UP, high = y * up, right = wide * c - high * s, over = wide * s + high * c, to = unit3(sub3(point, eye));
  let ahead = to;
  for (let i = 0; i < 8; i++) {
    const side = unit3(cross3(ahead, [0, 1, 0])), top = cross3(side, ahead), deep = dot3(to, ahead);
    ahead = unit3(plus(plus(ahead, side, dot3(to, side) / deep - right), top, dot3(to, top) / deep - over));
  }
  return plus(eye, ahead, FAR);
}

const KICK_IN_MS = 45, KICK_MS = 480;
/** Every blow pushes the picture once, and it comes back softly. It must never tremble: that would make every bright edge flicker. */
export const kickAt = ({ hits }: { readonly hits: readonly { readonly ms: number; readonly force: number }[] }, ms: number): readonly [x: number, y: number] => hits.reduce<readonly [number, number]>((sum, { ms: hit, force }) => {
  const since = ms - hit;
  if (since < 0 || since > KICK_MS) return sum;
  const k = force * smoothstep(0, KICK_IN_MS, since) * (1 - smoothstep(KICK_IN_MS, KICK_MS, since)), way = randomAt(41, Math.round(hit)) * 2 * Math.PI;
  return [sum[0] + k * Math.cos(way), sum[1] + k * Math.sin(way)];
}, [0, 0]);

/** Where a camera has its right, its up and its back, in the world. */
export const wayOf = (camera: PerspectiveCamera): Way => { const e = camera.matrixWorld.elements; return [[e[0]!, e[1]!, e[2]!], [e[4]!, e[5]!, e[6]!], [e[8]!, e[9]!, e[10]!]]; };
