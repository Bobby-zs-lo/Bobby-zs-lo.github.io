// One moment of the evening, as the mice and the house need it.
import { restAt, type Standstill } from '../core/standstill.ts';
import { stillOr } from './finale.ts';

export interface EveningState extends Standstill {
  readonly started: boolean;
  readonly progress: number;
  readonly durationMs: number;
  readonly ambientMs: number;
  readonly finaleMs: number;
  /** Reduced motion. */
  readonly calm: boolean;
  /** The house for upright screens. */
  readonly tall: boolean;
}
export interface Evening extends EveningState {
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
  /** 1 while nobody eats, because the timer has not begun or stands still. */
  readonly rest: number;
}
export function eveningOf(state: EveningState): Evening {
  return { ...state, finaleMs: stillOr(state.finaleMs, state.calm), seconds: state.calm ? 0 : state.ambientMs / 1_000, rest: restAt(state) };
}
