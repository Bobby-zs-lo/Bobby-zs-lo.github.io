// Where a thing is and how it is turned, and how things fly from one place to another.
import { lerp } from './ease.ts';

export type Vec3 = readonly [number, number, number];
/** Turned first by roll, then by pitch (above 0 nods down), then by yaw (above 0 turns to the viewer's right). */
export interface Place { readonly at: Vec3; readonly yaw: number; readonly pitch: number; readonly roll: number; readonly scale: number }

export const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const add3 = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const place = (at: Vec3, yaw = 0, scale = 1, roll = 0, pitch = 0): Place => ({ at, yaw, pitch, roll, scale });
/** A throw: straight on the ground, a curve in the air. */
export const arc = (from: Vec3, to: Vec3, height: number, t: number): Vec3 => add3(mix3(from, to, t), [0, 4 * height * t * (1 - t), 0]);

/** Where a point of a thing is in the world. */
export function pointOn({ at, yaw, pitch, roll, scale }: Place, [px, py, pz]: Vec3): Vec3 {
  const x = px * scale, y = py * scale, z = pz * scale;
  const rx = x * Math.cos(roll) - y * Math.sin(roll), ry = x * Math.sin(roll) + y * Math.cos(roll);
  const qy = ry * Math.cos(pitch) - z * Math.sin(pitch), qz = ry * Math.sin(pitch) + z * Math.cos(pitch);
  return [at[0] + rx * Math.cos(yaw) + qz * Math.sin(yaw), at[1] + qy, at[2] - rx * Math.sin(yaw) + qz * Math.cos(yaw)];
}

/** The shortest way round. */
export function turn(from: number, to: number, t: number): number {
  const gap = ((to - from) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
  return from + gap * t;
}
export function flight(from: Place, to: Place, height: number, t: number): Place {
  return { at: arc(from.at, to.at, height, t), yaw: turn(from.yaw, to.yaw, t), pitch: lerp(from.pitch, to.pitch, t), roll: lerp(from.roll, to.roll, t), scale: lerp(from.scale, to.scale, t) };
}

/** Smooth closed way through the points; `t` from 0 to 1 is one round. */
export function roundTrip(points: readonly Vec3[], t: number): Vec3 {
  const n = points.length, s = ((t % 1) + 1) % 1 * n, k = Math.floor(s), u = s - k;
  const p = (i: number) => points[(k + i + n) % n]!;
  const [a, b, c, d] = [p(-1), p(0), p(1), p(2)];
  const on = (i: 0 | 1 | 2) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3);
  return [on(0), on(1), on(2)];
}
