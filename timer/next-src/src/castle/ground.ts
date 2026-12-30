// The shape of the floating island. The models are made from the same formulas
// (art/world.py), so that everything placed by code stands on the ground.
import { smoothstep } from '../core/ease.ts';

export { smoothstep };

export const VIEW_ANGLE = 32 * Math.PI / 180;     // the yard bulges toward the viewer
export const MOAT_IN = 6.75;
export const MOAT_OUT = 7.95;
export const WATER_Y = -0.34;
export const FALL_ANGLE = 75 * Math.PI / 180;     // where the moat spills over the edge

/** Smooth hills and valleys between 0 and 1. */
export function noise2(x: number, y: number, seed = 0): number {
  const h = (i: number, j: number) => {
    const n = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453;
    return n - Math.floor(n);
  };
  const i = Math.floor(x), j = Math.floor(y);
  const ease = (t: number) => t * t * (3 - 2 * t);
  const f = ease(x - i), g = ease(y - j);
  return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g;
}

/** Distance from the centre to a rounded square of size d, in the direction of the angle. */
export function superR(angle: number, d: number): number {
  return d / (Math.abs(Math.cos(angle)) ** 4 + Math.abs(Math.sin(angle)) ** 4) ** 0.25;
}

/** Size of the island by direction. */
export function edgeAt(angle: number): number {
  const diff = Math.atan2(Math.sin(angle - VIEW_ANGLE), Math.cos(angle - VIEW_ANGLE));
  return 9.5 + 2.1 * Math.exp(-((diff / 0.95) ** 2)) + 0.55 * (noise2(Math.cos(angle) * 2.4 + 5, Math.sin(angle) * 2.4 + 5, 3) - 0.5);
}

export function groundY(x: number, z: number): number {
  const d = Math.hypot(x, z) / superR(Math.atan2(x, z), 1);
  const dip = smoothstep(MOAT_IN - 0.15, MOAT_IN + 0.3, d) - smoothstep(MOAT_OUT - 0.3, MOAT_OUT + 0.15, d);
  return -0.95 * dip + 0.1 * noise2(x * 0.7, z * 0.7, 1) * smoothstep(7.9, 8.6, d);
}
