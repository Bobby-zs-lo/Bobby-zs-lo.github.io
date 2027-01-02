// The Hour Rider: a knight races back through the ages to the first star.
// The road holds as many golden stones as there are seconds, and is used up at zero.
import { SECOND_MS, type Clock } from '../core/pace.ts';

const NAMES = ['The Last City', 'The Age of Steam', 'The Tall Ships', "The Knights' Road", 'The Marble Empire', 'The Pyramid Kings', 'The Long Winter', 'The Realm of Giants', 'The Drowned World', 'The Burning Earth'] as const;
export const CHAPTERS = NAMES.map((name, k) => ({ name, start: k / NAMES.length }));
/** Ages of the timer. The one after the last is the First Light. */
export const AGES = NAMES.length, FIRST_LIGHT = AGES;

// ── the road ────────────────────────────────────────────────────────────────
/** Five stones per second; every fifth one carries the golden star. */
export const STONE = 1.72, STONES_PER_SECOND = 5, SPEED = STONE * STONES_PER_SECOND;
export const metres = (ms: number): number => ms / SECOND_MS * SPEED;

/** A time with weight, as everything that rides needs it. */
export interface Ride extends Clock { readonly rideMs: number; readonly pace: number }
/** How many times faster than a clock it goes, when it hurries. */
export const hasteOf = ({ pace }: Pick<Ride, 'pace'>): number => Math.max(1, pace);
export const tenthOf = ({ durationMs }: Pick<Clock, 'durationMs'>): number => durationMs / AGES;

// ── after zero it rolls out ─────────────────────────────────────────────────
/** From zero to standing still. */
export const ROLL_MS = 1_900;
/** Milliseconds of full speed that have been ridden since zero. */
export const rolled = (finaleMs: number): number => { const ms = Math.min(finaleMs, ROLL_MS); return ms - ms * ms / (2 * ROLL_MS); };
/** So many metres of road, all in all. With reduced motion the road stands still. */
export const wayBehind = (r: Ride): number => r.calm ? 0 : metres(r.rideMs + hasteOf(r) * rolled(r.finaleMs));
/** The round stone at the end of the road: so far ahead. */
export const endAhead = (r: Ride): number => r.calm ? (r.finaleMs > 0 ? 0 : Infinity) : metres(r.durationMs - r.rideMs + hasteOf(r) * (rolled(ROLL_MS) - rolled(r.finaleMs)));

// ── gates ───────────────────────────────────────────────────────────────────
const GATE_MS = 10 * SECOND_MS, CLEAR_MS = 3 * SECOND_MS;
/** A gate stands so far into the timer. Great ones lead to the next age. */
export interface Gate { readonly ms: number; /** The age behind a great gate; 0: a small one. */ readonly age: number }
/** All gates between two moments of the timer, in the order in which they come. */
export function gatesBetween(durationMs: number, fromMs: number, toMs: number): readonly Gate[] {
  const tenth = durationMs / AGES, out: Gate[] = [];
  for (let k = Math.max(1, Math.ceil(fromMs / tenth)); k < AGES && k * tenth <= toMs; k++) out.push({ ms: k * tenth, age: k });
  for (let n = Math.max(1, Math.ceil(fromMs / GATE_MS)); n * GATE_MS <= Math.min(toMs, durationMs - CLEAR_MS); n++) {
    const ms = n * GATE_MS, great = Math.round(ms / tenth) * tenth;
    if (Math.abs(ms - great) >= CLEAR_MS) out.push({ ms, age: 0 });
  }
  return out.sort((a, b) => a.ms - b.ms);
}

// ── every second ────────────────────────────────────────────────────────────
/** The star stone that was last passed, and how long ago that is on the clock. */
export const beatAt = (ms: number): { readonly count: number; readonly sinceMs: number } => { const count = Math.floor(ms / SECOND_MS + 1e-9); return { count, sinceMs: ms - count * SECOND_MS }; };
