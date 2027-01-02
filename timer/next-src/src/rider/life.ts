// One moment of this world, as everything in the scene needs it.
import { clamp01 } from '../core/ease.ts';
import type { Clock } from '../core/pace.ts';
import { gaitAt } from './gait.ts';
import { hasteOf, rolled, ROLL_MS, wayBehind } from './story.ts';

export interface LifeState extends Clock { readonly progress: number; readonly ambientMs: number; readonly rideMs: number; readonly strideMs: number; readonly pace: number }
export interface Life extends LifeState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
  /** Metres of road behind the rider. */
  readonly behind: number;
  /** How much the mount runs, 0 to 1. */
  readonly gait: number;
}
/** With reduced motion: the picture that stands still after zero, and the moment of the gallop that is drawn. */
const STILL_MS = 12_000, STILL_STRIDE_MS = 215;
export function lifeOf(state: LifeState): Life {
  const finaleMs = state.calm && state.finaleMs > 0 ? STILL_MS : state.finaleMs, r = { ...state, finaleMs, rideMs: state.calm ? state.elapsedMs : state.rideMs };
  const rolls = clamp01(1 - finaleMs / ROLL_MS), pace = Math.max(state.pace, finaleMs > 0 ? 1 : 0);
  return {
    ...r, pace, seconds: state.calm ? 0 : state.ambientMs / 1_000, behind: wayBehind({ ...r, pace }),
    strideMs: state.calm ? STILL_STRIDE_MS : state.strideMs + rolled(finaleMs), gait: state.calm ? (finaleMs > 0 ? 0 : 1) : finaleMs > 0 ? gaitAt(rolls) : gaitAt(state.pace),
  };
}
/** How much the picture itself hurries: 0 as fast as a clock, about one more for every doubling. It begins softly, and with reduced motion never. */
const SOFT = 0.35;
export function rushOf(life: Life): number { const doubled = life.calm ? 0 : Math.log2(hasteOf(life)); return doubled * doubled / (doubled + SOFT); }
