// One moment of this world, as everything in the scene needs it.
import type { Clock } from '../core/pace.ts';
import { stillOr } from './finale.ts';

export interface LifeState extends Clock { readonly progress: number; readonly ambientMs: number }
export interface Life extends LifeState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
}
export const lifeOf = (state: LifeState): Life => ({ ...state, finaleMs: stillOr(state.finaleMs, state.calm), seconds: state.calm ? 0 : state.ambientMs / 1_000 });
