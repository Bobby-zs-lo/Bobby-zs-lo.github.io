// The four formats. Upright as in the approved drawing; sideways the house is wider and stands a little to the right, because the clock is top left.
import type { Views } from '../render/camera.ts';

type Table = readonly (readonly [shape: number, values: readonly number[]])[];
const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;

export const LARDER_VIEWS: Views = [
  [PHONE_UP, { target: [0, 8.35, 0], azimuth: 0, elevation: 8.5, fov: 31, distance: 50 }],
  [TABLET_UP, { target: [0, 8.1, 0], azimuth: 0, elevation: 8.5, fov: 30, distance: 50 }],
  [TABLET_SIDE, { target: [-1.8, 6.7, 0], azimuth: 0, elevation: 8.5, fov: 23.5, distance: 50 }],
  [PHONE_SIDE, { target: [-3.3, 5.6, 0], azimuth: 0, elevation: 8.5, fov: 17, distance: 50 }],
];
/** On upright screens the hollow is high and narrow, on wide ones low and broad. */
export const isTall = (shape: number): boolean => shape < 1;

/** Sun and moon in the picture: x, y when they stand low, y when they stand as in the drawing. Sideways both are on the right, clear of the clock. */
export const SUN: Table = [[PHONE_UP, [-0.80, 0.10, 0.60]], [TABLET_UP, [-0.78, 0.10, 0.62]], [TABLET_SIDE, [0.80, -0.36, 0.66]], [PHONE_SIDE, [0.92, -0.40, 0.76]]];
export const MOON: Table = [[PHONE_UP, [0.80, 0.16, 0.68]], [TABLET_UP, [0.74, 0.16, 0.66]], [TABLET_SIDE, [0.82, 0.02, 0.78]], [PHONE_SIDE, [0.92, -0.02, 0.76]]];
export const SUN_SIZE = 1.25, MOON_SIZE = 1.2;

/** Clouds and hills: x, y, depth and size of each. */
export const CLOUDS: Table = [
  [PHONE_UP, [0.98, 0.62, 60, 0.85, -0.88, 0.47, 60, 1.0, 0.92, 0.44, 60, 0.9]],
  [TABLET_UP, [0.94, 0.66, 60, 0.95, -0.90, 0.47, 60, 1.1, 0.92, 0.42, 60, 1.0]],
  [TABLET_SIDE, [0.95, 0.50, 60, 0.85, -0.12, 0.84, 60, 0.7, 0.42, 0.90, 60, 0.6]],
  [PHONE_SIDE, [0.99, 0.56, 60, 0.45, -0.38, 0.84, 60, 0.4, 0.66, 0.92, 60, 0.45]],
];
export const HILLS: Table = [
  [PHONE_UP, [-0.40, 0.02, 46, 1.25, 0.50, -0.06, 36, 1.15, -0.30, -0.16, 26, 1.0]],
  [TABLET_UP, [-0.40, 0.00, 46, 1.6, 0.50, -0.08, 36, 1.5, -0.30, -0.20, 26, 1.3]],
  [TABLET_SIDE, [-0.42, -0.02, 46, 1.1, -0.34, -0.10, 36, 1.05, -0.46, -0.20, 26, 1.0]],
  [PHONE_SIDE, [-0.46, -0.06, 46, 1.05, -0.42, -0.14, 36, 1.0, -0.50, -0.24, 26, 0.95]],
];
