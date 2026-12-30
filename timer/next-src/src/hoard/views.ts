// The four formats of the approved drawing.
import type { Views } from '../render/camera.ts';

type Table = readonly (readonly [shape: number, values: readonly number[]])[];
const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;

export const HOARD_VIEWS: Views = [
  [PHONE_UP, { target: [0, 4.9, 0], azimuth: 0, elevation: 19, fov: 42, distance: 55 }],
  [TABLET_UP, { target: [0, 5.0, 0], azimuth: 0, elevation: 18, fov: 41, distance: 53 }],
  [TABLET_SIDE, { target: [-0.8, 5.0, 0], azimuth: 0, elevation: 16, fov: 39, distance: 46.5 }],
  [PHONE_SIDE, { target: [0, 5.9, 0], azimuth: 0, elevation: 14, fov: 28, distance: 46 }],
];
/** On upright screens the ship hangs in front of the island, on wide ones beside it. */
export const isTall = (shape: number): boolean => shape < 1;

/** The moon in the picture (x, y) and its size, from the drawing. The rising sun stands behind the window. */
export const MOON: Table = [[PHONE_UP, [0.60, 0.40]], [TABLET_UP, [0.62, 0.44]], [TABLET_SIDE, [-0.70, 0.06]], [PHONE_SIDE, [-0.36, 0.14]]];
export const MOON_SIZE = { tall: 2.9, wide: 3.4 } as const;
export const SUN_AT = { tall: [0, 0.30], wide: [0, 0.34] } as const;
export const SUN_SIZE = 6.5;

/** Clouds: x, y, depth and size of each. */
export const CLOUDS: { readonly tall: Table; readonly wide: Table } = {
  tall: [
    [PHONE_UP, [-0.9, 0.50, 34, 1.5, 1.0, 0.10, 26, 1.5, -0.95, -0.20, 14, 1.2, 0.9, -0.40, 10, 1.3, -0.5, -0.80, 4, 2.1, 0.85, -0.93, 0, 2.3]],
    [TABLET_UP, [-0.95, 0.46, 34, 1.7, 1.0, 0.08, 26, 1.7, -1.0, -0.24, 14, 1.3, 0.95, -0.42, 10, 1.4, -0.5, -0.84, 4, 2.3, 0.80, -0.95, 0, 2.5]],
  ],
  wide: [
    [TABLET_SIDE, [-0.95, 0.02, 36, 2.0, 0.42, 0.66, 46, 1.6, 0.98, -0.06, 34, 1.8, -0.66, -0.72, 10, 2.2, 0.72, -0.82, 6, 2.6, -0.95, -1.0, 2, 2.4]],
    [PHONE_SIDE, [-0.90, 0.10, 40, 2.2, 0.34, 0.72, 46, 1.6, 0.95, 0.02, 34, 1.9, -0.60, -0.78, 10, 2.4, 0.66, -0.90, 6, 2.6, -0.98, -0.95, 2, 2.2]],
  ],
};
export const CLOUD_SIZE = { tall: 0.62, wide: 0.80 } as const;
/** Far ruins: x, y, depth and size of each. */
export const RUINS: { readonly tall: Table; readonly wide: Table } = {
  tall: [[PHONE_UP, [-0.80, 0.12, 60, 1.6, 0.86, -0.08, 70, 1.2]], [TABLET_UP, [-0.84, 0.10, 60, 1.6, 0.86, -0.10, 70, 1.2]]],
  wide: [[TABLET_SIDE, [-0.82, -0.22, 46, 1.7, -0.62, -0.08, 80, 1.0, 0.88, -0.38, 60, 1.4]], [PHONE_SIDE, [-0.74, -0.20, 46, 2.0, -0.50, -0.10, 80, 1.1, 0.84, -0.30, 60, 1.6]]],
};
