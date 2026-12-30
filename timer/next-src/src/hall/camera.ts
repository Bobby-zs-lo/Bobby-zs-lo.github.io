// Where the camera is in the hall. Upright and sideways screens have their own way through the
// film; every shape between them gets something in between.
import { lerp, part, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import type { View } from '../render/camera.ts';
import { FILM_MS } from './film.ts';
import { STEP } from './place.ts';

export interface Camera { readonly eye: Vec3; readonly to: Vec3; readonly fov: number }
interface Key extends Camera { readonly ms: number }
type Way = readonly Key[];
const key = (ms: number, eye: Vec3, to: Vec3, fov: number): Key => ({ ms, eye, to, fov });

const MENU = { upright: { eye: [0, 2.7, 3.4], to: [0, 4.3, -17], fov: 58 }, sideways: { eye: [0, 2.7, 3.4], to: [0, 4.9, -17], fov: 45 } } as const satisfies Record<string, Camera>;
const UPRIGHT: Way = [
  key(0, [-1.5, 0.2, 38.5], [0, 7.6, 17], 62), key(1_700, [-1.5, 1.2, 26.0], [0, 3.8, 17], 56), key(3_300, [-0.7, 1.7, 23.6], [0, 4.0, 14], 58),
  key(4_900, [0, 2.6, 18.6], [0, 9.6, 0], 65), key(6_500, [0, 3.9, 13.2], [0, 17.0, -4.5], 72), key(9_100, [0, 8.4, 12.4], [0, 9.2, -14], 69),
  key(11_100, [0, 7.4, 9.4], [0, 5.6, -16], 63), key(FILM_MS, MENU.upright.eye, MENU.upright.to, MENU.upright.fov)];
const SIDEWAYS: Way = [
  key(0, [-3.4, 0.2, 36.5], [0, 6.0, 17], 46), key(1_700, [-2.1, 1.2, 25.4], [0, 2.9, 17], 44), key(3_300, [-0.8, 1.6, 23.2], [0, 3.0, 14], 48),
  key(4_900, [0, 2.4, 18.6], [0, 8.4, 0], 55), key(6_500, [0, 3.7, 13.2], [0, 16.4, -4.0], 60), key(9_100, [0, 8.2, 12.4], [0, 8.2, -14], 55),
  key(11_100, [0, 7.0, 9.4], [0, 5.6, -16], 50), key(FILM_MS, MENU.sideways.eye, MENU.sideways.to, MENU.sideways.fov)];
const NARROW = 0.46, BROAD = 2.16;

const flat = ({ eye, to, fov }: Camera): readonly number[] => [...eye, ...to, fov];
const solid = (n: readonly number[]): Camera => ({ eye: [n[0]!, n[1]!, n[2]!], to: [n[3]!, n[4]!, n[5]!], fov: n[6]! });
const between = (a: Camera, b: Camera, t: number): Camera => { const p = flat(a), q = flat(b); return solid(p.map((v, k) => lerp(v, q[k]!, t))); };
const sidewaysness = (shape: number): number => Math.min(1, Math.max(0, Math.log(shape / NARROW) / Math.log(BROAD / NARROW)));

/** Through all keys in one smooth curve: at every key the speed is the mean of both sides, and at both ends it is nothing. */
function through(way: Way, ms: number): Camera {
  const k = Math.min(way.length - 2, Math.max(0, way.findLastIndex(p => p.ms <= ms))), a = way[k]!, b = way[k + 1]!, long = b.ms - a.ms, t = Math.min(1, Math.max(0, (ms - a.ms) / long));
  const speedAt = (i: number): readonly number[] | null => { const before = way[i - 1], after = way[i + 1]; if (!before || !after) return null; const p = flat(before), q = flat(after); return p.map((v, j) => (q[j]! - v) / (after.ms - before.ms)); };
  const va = speedAt(k), vb = speedAt(k + 1), p = flat(a), q = flat(b), t2 = t * t, t3 = t2 * t;
  return solid(p.map((v, j) => (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * long * (va?.[j] ?? 0) + (3 * t2 - 2 * t3) * q[j]! + (t3 - t2) * long * (vb?.[j] ?? 0)));
}
export const cameraAt = (ms: number, shape: number): Camera => between(through(UPRIGHT, ms), through(SIDEWAYS, ms), sidewaysness(shape));
export const menuCamera = (shape: number): Camera => between(MENU.upright, MENU.sideways, sidewaysness(shape));

/** Before the doors the camera comes slowly nearer. Whoever touches them early is carried on from where it is just then. */
const APPROACH = { back: [20, 4], up: [0.6, 0.2], looksUp: [4.2, 2.6], ms: 16_000 } as const, CATCHES_UP_MS = 2_300;
export function openingAt(ms: number, waitedMs: number, shape: number): Camera {
  const { eye, to, fov } = cameraAt(ms, shape), left = (1 - part(0, APPROACH.ms, waitedMs)) ** 2 * (1 - smoothstep(0, CATCHES_UP_MS, ms));
  const by = ([upright, sideways]: readonly [number, number]): number => lerp(upright, sideways, sidewaysness(shape)) * left;
  return { eye: [eye[0], eye[1] + by(APPROACH.up), eye[2] + by(APPROACH.back)], to: [to[0], to[1] + by(APPROACH.looksUp), to[2]], fov };
}

/** The same camera, turned around the middle of the hall by so many windows. */
export function turnedBy({ eye, to, fov }: Camera, windows: number): Camera {
  const c = Math.cos(windows * STEP), s = Math.sin(windows * STEP), turn = ([x, y, z]: Vec3): Vec3 => [x * c - z * s, y, x * s + z * c];
  return { eye: turn(eye), to: turn(to), fov };
}
/** As the stage wants to have it. */
export function asView({ eye, to, fov }: Camera): View {
  const [x, y, z] = [eye[0] - to[0], eye[1] - to[1], eye[2] - to[2]], distance = Math.hypot(x, y, z), deg = 180 / Math.PI;
  return { target: to, azimuth: Math.atan2(x, z) * deg, elevation: Math.asin(y / distance) * deg, fov, distance };
}
