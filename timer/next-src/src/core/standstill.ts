// A pause stops the clock, but nothing may hang in the air: whatever is on its
// way when the timer stops still arrives. After the pause this lead is given
// back slowly, so nothing moves backwards.
import { clamp01 } from './ease.ts';

/** How far everything runs on when the timer stands still. */
export const SETTLE_MS = 900;

export interface Standstill {
  readonly elapsedMs: number;
  /** The lead: grows to SETTLE_MS in a pause, and shrinks to 0 after it. */
  readonly settleMs: number;
  /** What the timer showed when it was last stopped. */
  readonly stoodAtMs: number;
}
/** Time since something began. Only what was on its way when the timer stopped has the lead; what begins later begins at its beginning. */
export const sinceStart = ({ elapsedMs, settleMs, stoodAtMs }: Standstill, startMs: number): number => elapsedMs - startMs + (startMs <= stoodAtMs ? settleMs : 0);
/** 0 at work, 1 at rest: before the start, and while the timer stands still. */
export const restAt = ({ started, settleMs }: { readonly started: boolean; readonly settleMs: number }): number => started ? clamp01(settleMs / SETTLE_MS) : 1;
