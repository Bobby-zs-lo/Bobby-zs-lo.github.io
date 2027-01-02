// After zero: the last leap lands on a round stone like the face of a clock, the
// horse of starlight rolls out and rears, and the lance meets the first star.
import { part, smoothstep } from '../core/ease.ts';

/** From zero. */
export const REARS_MS = 1_350, TOUCH_MS = 2_800, GALAXY_MS = 6_500, ALARM_MS = 7_000;
/** 0 on four legs, 1 standing high: a little over the top, then it holds. */
export function rearAt(ms: number): number {
  const up = smoothstep(REARS_MS, TOUCH_MS - 150, ms), settle = smoothstep(TOUCH_MS - 150, TOUCH_MS + 1_400, ms);
  return up * (1 + 0.05 * Math.sin(Math.PI * settle) * (1 - settle));
}
/** While it rears the horse turns its side to us; radians. */
export const turnAt = (ms: number): number => 0.42 * smoothstep(350, TOUCH_MS, ms);
/** The camera glides until star and lance are one. */
export const glideAt = (ms: number): number => smoothstep(250, TOUCH_MS, ms);
/** The ring of the clock breaks open when the lance meets the star. */
export const burstAt = (ms: number): number => smoothstep(TOUCH_MS, TOUCH_MS + 1_500, ms);
export const sinceTouch = (ms: number): number => ms - TOUCH_MS;
/** The first galaxy. */
export const galaxyAt = (ms: number): number => smoothstep(TOUCH_MS - 100, GALAXY_MS, ms);
/** The road is gone, the land becomes stardust: everything of the earth. */
export const earthAt = (ms: number): number => 1 - smoothstep(0, 3_000, ms);
/** So many metres of mist lie over the last land: starlight that rises, and the land sinks into it. Its upper edge is soft. */
export const MIST_SOFT = 12;
const MIST_MS = [250, 3_000] as const, MIST_METRES = 48;
/** What was left of the hurry when the clock ran out dies away, instead of being gone from one picture to the next. */
const HURRY_MS = 500;
export const hurryLeft = (finaleMs: number): number => 1 - smoothstep(0, HURRY_MS, finaleMs);
export const mistAt = (ms: number): number => MIST_METRES * part(...MIST_MS, ms) ** 1.3;
