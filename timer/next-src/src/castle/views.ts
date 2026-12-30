import type { Views } from '../render/camera.ts';

export const CASTLE_VIEWS: Views = [
  [780 / 1688, { target: [0.2, 4.7, 0], azimuth: 32, elevation: 30, fov: 40, distance: 52 }],
  [1230 / 1770, { target: [0.4, 6.4, 0], azimuth: 32, elevation: 28, fov: 36, distance: 52 }],
  [1770 / 1230, { target: [0.4, 4.6, 0], azimuth: 32, elevation: 24, fov: 31, distance: 45 }],
  [1688 / 780, { target: [0.4, 5, 0], azimuth: 32, elevation: 18, fov: 26, distance: 44.5 }],
];
