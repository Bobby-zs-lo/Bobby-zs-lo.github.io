// Where everything stands. One unit is about as long as in the drawing (docs/overhaul/drafts/angel/plan.py).
import type { Vec3 } from '../core/place.ts';

/** Middle of the crystal on the ice. */
export const STANDS: Vec3 = [0, 0, -12.5];
/** The mech is drawn eleven high. */
export const MECH = 0.69;
/** So high it floats over the ice: asleep, and in the last pose. */
export const SLEEPS_AT = 0.05, HOVERS_AT = 0.95;
/** The great ring behind it. */
export const RING_AT: Vec3 = [0, 5.35, -14.4];
export const RING_RADIUS = 4.10;
/** The violinist: place, turn (half away from us, to the left) and height. */
export const PLAYER_AT: Vec3 = [1.12, 0, 0.10];
export const PLAYER_YAW = -2.35, PLAYER_TALL = 1.80;
