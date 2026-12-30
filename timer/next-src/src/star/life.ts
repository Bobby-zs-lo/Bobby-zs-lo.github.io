// One moment of this life, as everything in the scene needs it.
import type { Clock } from '../core/pace.ts';
import { sinceStart } from '../core/standstill.ts';
import { stillOr } from './finale.ts';

export interface LifeState extends Clock {
  readonly progress: number;
  readonly ambientMs: number;
  /** An upright screen. */
  readonly tall: boolean;
}
export interface Life extends LifeState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
}
export const lifeOf = (state: LifeState): Life => ({ ...state, finaleMs: stillOr(state.finaleMs, state.calm), seconds: state.calm ? 0 : state.ambientMs / 1_000 });
/** Milliseconds since the start; goes on after zero. */
export const nowMs = ({ elapsedMs, finaleMs }: Life): number => elapsedMs + finaleMs;
/** Time since a moment on that line, with the lead of a pause. */
export const sinceMs = (life: Life, startMs: number): number => sinceStart({ elapsedMs: nowMs(life), settleMs: life.settleMs, stoodAtMs: life.stoodAtMs }, startMs);
