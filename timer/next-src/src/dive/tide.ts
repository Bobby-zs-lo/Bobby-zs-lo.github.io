// One moment of the dive, as everything in the sea needs it.
import { stillOr, swamTo } from './finale.ts';
import { depthAt, growthAt, type Clock } from './story.ts';

export interface TideState extends Clock {
  readonly progress: number;
  readonly ambientMs: number;
  /** An upright screen: only the slice around the spire is seen. */
  readonly tall: boolean;
}
export interface Tide extends TideState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
  /** How deep the bell hangs, 0 to 1. */
  readonly depth: number;
  /** What has woken, 0 to 1. */
  readonly growth: number;
  /** How far Barcarole has swum along its road. */
  readonly swam: number;
}
export function tideOf(state: TideState): Tide {
  const finaleMs = stillOr(state.finaleMs, state.calm);
  return { ...state, finaleMs, seconds: state.calm ? 0 : state.ambientMs / 1_000, depth: depthAt(state), growth: growthAt(state), swam: swamTo(finaleMs) };
}
