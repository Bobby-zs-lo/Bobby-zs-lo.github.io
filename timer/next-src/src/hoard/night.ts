// What the thieves need to know about the moment.
import { goldAfter, goldBack } from './finale.ts';
import { heapFor, heapHeight, HEAP_AT, type Heap } from './heap.ts';
import type { Place, Vec3 } from '../core/place.ts';
import type { Standstill } from '../core/standstill.ts';
import type { Pose } from './poses.ts';
import { shipAt } from './ship.ts';
import { goldLeft, type Treasure } from './story.ts';

export interface NightState extends Standstill {
  readonly started: boolean;
  readonly progress: number;
  readonly durationMs: number;
  readonly ambientMs: number;
  readonly finaleMs: number;
  readonly calm: boolean;
  /** The ship hangs in front of the island instead of beside it. */
  readonly tall: boolean;
}
export interface Night extends NightState {
  readonly heap: Heap;
  readonly load: number;
  readonly ship: Place;
  /** Seconds for everything that moves by itself; 0 with reduced motion. */
  readonly seconds: number;
}
export type Accent = 'crimson' | 'amber' | 'violet' | 'teal' | 'ice';
export interface Thief { readonly accent: Accent; readonly place: Place; readonly pose: Pose }
export interface Cargo { readonly kind: Treasure | 'sack' | 'big-coin'; readonly place: Place }
export interface Flying { readonly at: Vec3; readonly turn: number; readonly size: number }
export type Rope = readonly [Vec3, Vec3];

export const THIEF_SIZE = 1.28;
/** The picture that stands still after zero with reduced motion: spread wings and fire, as in the approved drawing. */
export const STILL_FINALE_MS = 4_900;

export function nightOf(state: NightState): Night {
  const finaleMs = state.calm && state.finaleMs > 0 ? STILL_FINALE_MS : state.finaleMs, over = finaleMs > 0;
  const seconds = state.calm ? 0 : state.ambientMs / 1_000, load = state.progress * (1 - goldBack(finaleMs));
  return { ...state, finaleMs, seconds, load, heap: heapFor(over ? goldAfter(finaleMs) : goldLeft(state.progress)), ship: shipAt(state.tall, load, seconds, finaleMs) };
}
/** The top of the gold, or the floor, at a place counted from the middle of the heap. */
export const onGold = (heap: Heap, x: number, z: number, above = 0): Vec3 => [HEAP_AT[0] + x, HEAP_AT[1] + heapHeight(x, z, heap) + above, HEAP_AT[2] + z];
