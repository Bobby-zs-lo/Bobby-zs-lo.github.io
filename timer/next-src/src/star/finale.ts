// After zero: the star sinks together and opens slowly into rings of coloured
// light, with a small new star in the middle. The snow melts, the keeper is a
// child again, the tree blossoms. All as a function of the time since zero.
import { glide, smoothstep } from '../core/ease.ts';

/** The picture that stands still after zero with reduced motion: the approved drawing. */
const STILL_MS = 12_000;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

/** 1 the old star fills the ring, 0 it is gone. */
export const sinkAt = (ms: number): number => 1 - glide(150, 2_300, ms);
/** How far the rings of light have opened: quick at first, then ever slower. */
export function openAt(ms: number): number {
  const t = Math.min(1, Math.max(0, (ms - 900) / 10_600));
  return smoothstep(0, 0.22, t) * (1 - (1 - t) ** 2.4);
}
export const newStarAt = (ms: number): number => smoothstep(1_300, 3_600, ms);

export const meltAt = (ms: number): number => smoothstep(1_600, 5_200, ms);
/** 0 old and bent, 1 a child. */
export const againAt = (ms: number): number => smoothstep(2_300, 5_300, ms);
/** The light in which the keeper changes. */
export const wreathAt = (ms: number): number => smoothstep(1_700, 3_100, ms) * smoothstep(7_200, 4_600, ms);
export const blossomAgainAt = (ms: number): number => smoothstep(3_800, 8_200, ms);
/** The sky turns from the last night to a new morning. */
export const dawnAt = (ms: number): number => smoothstep(500, 7_500, ms);
/** The child holds a spark of the new star. */
export const sparkAgainAt = (ms: number): number => smoothstep(4_600, 6_200, ms);
