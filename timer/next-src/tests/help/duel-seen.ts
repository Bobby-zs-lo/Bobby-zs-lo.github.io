// Where things of the duel are in the picture, without drawing it.
import type { Vec3 } from '../../src/core/place.ts';
import { camAt, heroAt, wardenAt, type Shot } from '../../src/duel/film.ts';
import { cross3, dot3, sub3, unit3 } from '../../src/core/rig.ts';
import { viewOf } from '../../src/duel/views.ts';
import { wardenJoints, type WardenPlace } from '../../src/duel/warden.ts';

export const SHAPES = { 'phone-up': 390 / 844, 'tablet-up': 820 / 1180, 'tablet-side': 1180 / 820, 'phone-side': 844 / 390 } as const;
const RAD = Math.PI / 180;
/** Right and up in the picture, -1 to 1, and how far in front of the camera. */
export function seenAt(shot: Shot, ms: number, point: Vec3, shape: number): readonly [x: number, y: number, depth: number] {
  const cam = camAt(shot, ms), { target, fov, roll = 0 } = viewOf(cam, shape), ahead = unit3(sub3(target, cam.eye)), side = unit3(cross3(ahead, [0, 1, 0])), over = cross3(side, ahead), to = sub3(point, cam.eye), depth = dot3(to, ahead);
  const x = dot3(to, side) / depth / Math.tan(fov * RAD / 2) / shape, y = dot3(to, over) / depth / Math.tan(fov * RAD / 2), c = Math.cos(roll * RAD), s = Math.sin(roll * RAD), px = x * shape * c + y * s, py = y * c - x * shape * s;
  return [px / shape, py, depth];
}
export const chestOf = (shot: Shot, ms: number): Vec3 => { const { at } = heroAt(shot, ms); return [at[0], at[1] + 1.4, at[2]]; };
export const placeAt = (shot: Shot, ms: number, on: Vec3 | WardenPlace): Vec3 => typeof on === 'string' ? wardenJoints(wardenAt(shot, ms)).places[on] : on;
