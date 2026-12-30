// One moment of the night, as everything in it needs it.
import { sinceStart } from '../core/standstill.ts';
import { stillOr } from './finale.ts';
import { walkAt, type Clock } from './story.ts';

export interface NightState extends Clock {
  readonly progress: number;
  readonly ambientMs: number;
  /** An upright screen. */
  readonly tall: boolean;
}
export interface Night extends NightState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
  /** How much of the way they have gone, 0 to 1. */
  readonly walk: number;
}
export function nightOf(state: NightState): Night {
  return { ...state, finaleMs: stillOr(state.finaleMs, state.calm), seconds: state.calm ? 0 : state.ambientMs / 1_000, walk: walkAt(state) };
}
/** Milliseconds since the start; goes on after zero. */
export const nowMs = ({ elapsedMs, finaleMs }: Night): number => elapsedMs + finaleMs;
/** Time since a moment on that line, with the lead of a pause. */
export const sinceMs = (night: Night, startMs: number): number => sinceStart({ elapsedMs: nowMs(night), settleMs: night.settleMs, stoodAtMs: night.stoodAtMs }, startMs);
