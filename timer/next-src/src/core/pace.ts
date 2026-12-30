// The time of a running world, and how things begin on it: softly, or at once with reduced motion.
import { clamp01, smoothstep } from './ease.ts';
import { sinceStart, type Standstill } from './standstill.ts';

export const SECOND_MS = 1_000;
export interface Clock extends Standstill {
  readonly started: boolean;
  readonly durationMs: number;
  readonly finaleMs: number;
  /** Reduced motion. */
  readonly calm: boolean;
}
/** Goes softly from 0 to 1 once something has begun; at once with reduced motion. */
export const come = ({ calm }: Pick<Clock, 'calm'>, sinceMs: number, takesMs: number): number => calm ? (sinceMs >= 0 ? 1 : 0) : smoothstep(0, takesMs, sinceMs);
/** Time since a part of the timer was over; below 0 before that. */
export const sincePart = (clock: Clock, share: number): number => clock.started ? sinceStart(clock, share * clock.durationMs) : -1;

const LAST_SECONDS_MS = 10_000;
/** In the last ten seconds something beats like a heart, once per second and ever stronger. 0 before and after. */
export function heartAt(clock: Clock): number {
  if (!clock.started || clock.finaleMs > 0) return 0;
  const near = clamp01(1 - (clock.durationMs - clock.elapsedMs) / LAST_SECONDS_MS);
  return clock.calm ? near * 0.5 : near * (0.5 - 0.5 * Math.cos(clock.elapsedMs / SECOND_MS * 2 * Math.PI));
}
