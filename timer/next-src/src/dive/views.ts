// How the slice of the sea is seen on every screen: upright only the spire and
// its reefs, sideways also the drowned city left and right of it.
import { lerp } from '../core/ease.ts';
import { valuesFor, viewFor, type View, type Views } from '../render/camera.ts';

type Table = readonly (readonly [shape: number, values: readonly number[]])[];
const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;

export const DIVE_VIEWS: Views = [
  [PHONE_UP, { target: [0, 0, 0], azimuth: 0, elevation: 12.1, fov: 42, distance: 55 }],
  [TABLET_UP, { target: [0, 0.2, 0], azimuth: 0, elevation: 12, fov: 41, distance: 55 }],
  [TABLET_SIDE, { target: [-0.4, -0.9, 0], azimuth: 0, elevation: 11, fov: 34, distance: 55 }],
  [PHONE_SIDE, { target: [-1.0, 0.75, 0], azimuth: 0, elevation: 10, fov: 33.5, distance: 55 }],
];
/** Where it looks once Barcarole has risen. */
const RISEN: Views = [
  [PHONE_UP, { target: [0, 11.3, 0], azimuth: 0, elevation: 3, fov: 42, distance: 55 }],
  [TABLET_UP, { target: [0, 12.0, 0], azimuth: 0, elevation: 3, fov: 41, distance: 55 }],
  [TABLET_SIDE, { target: [0, 12.8, 0], azimuth: 0, elevation: 3, fov: 31, distance: 55 }],
  [PHONE_SIDE, { target: [0, 14.0, 0], azimuth: 0, elevation: 3, fov: 24.5, distance: 55 }],
];
/** Any height will do: only the shape counts. */
const SCREEN = 1_000;
/** `up`: 0 at work, 1 at the end. */
export function lookAt(from: View, shape: number, up: number): View {
  if (up <= 0) return from;
  const to = viewFor(RISEN, shape * SCREEN, SCREEN), f = (a: number, b: number) => lerp(a, b, up);
  return { target: [f(from.target[0], to.target[0]), f(from.target[1], to.target[1]), f(from.target[2], to.target[2])], azimuth: f(from.azimuth, to.azimuth), elevation: f(from.elevation, to.elevation), fov: f(from.fov, to.fov), distance: f(from.distance, to.distance) };
}
export const isTall = (shape: number): boolean => shape < 1;
/** From here on more than the slice of the drawing is seen, and the wide models are shown. */
export const isWide = (shape: number): boolean => shape > 0.52;

// Places in the picture: x and y from -1 to 1, size in units of the scene.
const SUN: Table = [[PHONE_UP, [-0.80, 0.74, 1.55]], [TABLET_UP, [-0.80, 0.74, 1.7]], [TABLET_SIDE, [0.70, 0.84, 1.4]], [PHONE_SIDE, [0.62, 0.80, 1.35]]];
/** How far the sun has to go until it is under the horizon. */
const SINKS: Table = [[PHONE_UP, [0.30]], [TABLET_UP, [0.32]], [TABLET_SIDE, [0.36]], [PHONE_SIDE, [0.38]]];
const MOON: Table = [[PHONE_UP, [-0.80, 0.73, 1.35]], [TABLET_UP, [-0.80, 0.73, 1.5]], [TABLET_SIDE, [0.70, 0.82, 1.25]], [PHONE_SIDE, [0.62, 0.80, 1.2]]];
const GREAT_MOON: Table = [[PHONE_UP, [0.06, 0.27, 7.6]], [TABLET_UP, [0.04, 0.24, 7.8]], [TABLET_SIDE, [0.05, 0.22, 7.8]], [PHONE_SIDE, [0.03, 0.20, 7.6]]];
export type Orb = readonly [x: number, y: number, size: number];
export function sunAt(shape: number, up: number): Orb {
  const [x, y, size] = valuesFor(SUN, shape) as unknown as Orb;
  return [x, y - valuesFor(SINKS, shape)[0]! * 1.35 * (1 - up), size * (1 + 0.35 * (1 - up))];
}
export function moonAt(shape: number, up: number, great: number): Orb {
  const a = valuesFor(MOON, shape), b = valuesFor(GREAT_MOON, shape), k = [a[0]!, a[1]! - valuesFor(SINKS, shape)[0]! * 1.35 * (1 - up), a[2]!];
  return [lerp(k[0]!, b[0]!, great), lerp(k[1]!, b[1]!, great), lerp(k[2]!, b[2]!, great)];
}

/** Clouds: x, y and size of each, at work and at the end. */
export const CLOUDS: Table = [
  [PHONE_UP, [-0.86, 0.580, 1.15, 0.84, 0.590, 1.35, 0.06, 0.565, 0.85, 1.02, 0.79, 1.0, -1.02, 0.84, 0.85]],
  [TABLET_UP, [-0.80, 0.590, 1.30, 0.80, 0.600, 1.45, 0.10, 0.575, 0.95, 1.00, 0.80, 1.2, -1.00, 0.84, 1.1]],
  [TABLET_SIDE, [-0.62, 0.655, 1.25, 0.36, 0.665, 1.35, -0.12, 0.645, 0.90, 1.00, 0.76, 1.3, 0.10, 0.90, 1.0]],
  [PHONE_SIDE, [-0.60, 0.700, 1.20, 0.30, 0.705, 1.25, -0.16, 0.690, 0.85, 0.95, 0.76, 1.3, 0.12, 0.92, 0.9]],
];
export const CLOUDS_RISEN: Table = [
  [PHONE_UP, [-0.95, 0.20, 2.0, 0.95, 0.22, 2.2, -0.30, 0.145, 1.2, 0.62, 0.42, 1.1, -1.30, 0.70, 1.0]],
  [TABLET_UP, [-0.92, 0.20, 2.2, 0.92, 0.22, 2.4, -0.30, 0.145, 1.3, 0.62, 0.42, 1.2, -1.30, 0.70, 1.1]],
  [TABLET_SIDE, [-0.72, 0.23, 2.2, 0.74, 0.26, 2.4, -0.34, 0.21, 1.4, 0.48, 0.52, 1.2, 0.95, 0.66, 1.5]],
  [PHONE_SIDE, [-0.60, 0.29, 2.0, 0.62, 0.32, 2.2, -0.28, 0.27, 1.2, 0.40, 0.58, 1.1, 0.90, 0.68, 1.5]],
];
