// After zero: the last step, their hands meet before the full moon, she closes
// her eyes, petals fall and lanterns rise. All as a function of the time since zero.
import { glide, smoothstep } from '../core/ease.ts';

/** When they stand before each other. */
export const MEET_MS = 2_600;
/** The picture that stands still after zero with reduced motion: the approved drawing. */
const STILL_MS = 9_000;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

/** The last step, 0 to 1. */
export const lastStep = (ms: number): number => glide(300, MEET_MS, ms);
/** 0 arms held out, 1 hand in hand. */
export const handsAt = (ms: number): number => smoothstep(900, MEET_MS + 500, ms);
export const eyesShut = (ms: number): boolean => ms >= MEET_MS + 700;
export const petalsFrom = 2_400;
/** The light around them, and all that celebrates. */
export const crownAt = (ms: number): number => smoothstep(MEET_MS - 200, 9_000, ms);
/** From here on lanterns rise from everywhere. */
export const LANTERNS_FROM_MS = 3_000;
/** The camera comes a last bit closer. */
export const nearerAt = (ms: number): number => 0.05 * smoothstep(0, 7_000, ms);
