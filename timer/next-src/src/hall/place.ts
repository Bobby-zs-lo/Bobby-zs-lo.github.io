// Measures of the hall of windows, in metres, y up, the hall around the origin. The models are
// built with the same numbers (art/hall/plan.py); tests/hall-place.test.ts compares the two.
import type { Vec3 } from '../core/place.ts';

export const BAYS = 12, RADIUS = 16, STEP = 2 * Math.PI / BAYS;
/** `deep`: how far the glass lies behind the wall. */
export const WINDOW = { sill: 1.1, wide: 4.6, high: 9.89, deep: 1 } as const;
export const GALLERY = 13.15, CROWN = 34;
/** The picture with all windows: columns and rows, and what lies in its last row. */
export const TILES = [4, 3] as const, NIGHT_TILE = 9, ROSE_TILE = 10, VAULT_TILE = 11;
export const DOOR = { wide: 4.6, spring: 6.816, tall: 10.8, z: 16.95 } as const, FRONT = 18.6, GROUND = -1.44;
/** Bay of the doors, and the place on the floor from which the candles catch fire, one after the other. */
export const DOOR_BAY = BAYS / 2, CANDLE_FROM = [0, 16] as const;
/** Bowls of fire at the foot of the steps. */
export const BOWLS: readonly Vec3[] = [[-5.1, GROUND + 2.2, 24.6], [5.1, GROUND + 2.2, 24.6]];
export const LAMP: Vec3 = [0, 17.5, 0];
export const MOON: Vec3 = [-0.55, 0.72, 0.50];
export const TALL = 1.8;                     // of the visitor

/** A place `r` from the middle, `bays` to the right of the first window, as x and z. */
export const around = (bays: number, r: number): readonly [x: number, z: number] => [r * Math.sin(bays * STEP), -r * Math.cos(bays * STEP)];

/** The windows are counted without end, so that one can turn on and on. Which one hangs in a bay when `place` is in front:
 *  the bays opposite, behind the viewer, are where they change. */
export const windowIn = (bay: number, place: number): number => bay + BAYS * Math.round((place - bay) / BAYS);
export const worldIn = (window: number, count: number): number => ((window % count) + count) % count;
