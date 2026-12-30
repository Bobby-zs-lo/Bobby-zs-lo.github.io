// The story of the evening: Barley eats the larder empty, food by food, and
// every empty box becomes a bed. Everything follows from the time alone.
import { clamp01, smoothstep } from '../core/ease.ts';
import { sinceStart, type Standstill } from '../core/standstill.ts';

export type Food = 'strawberry' | 'acorn' | 'carrot' | 'pear' | 'cupcake' | 'corn' | 'honey' | 'apple' | 'bun' | 'pie';
/** One box each, in the order in which they are eaten. */
export const FOODS: readonly Food[] = ['strawberry', 'acorn', 'carrot', 'pear', 'cupcake', 'corn', 'honey', 'apple', 'bun', 'pie'];
export const CHAPTERS: readonly { readonly name: string; readonly start: number }[] = [
  'Strawberries', 'Acorns', 'Carrots', 'Pears', 'Cupcakes', 'Corn', 'Honey Pots', 'Apples', 'Cinnamon Buns', 'Cherry Pie',
].map((name, k) => ({ name, start: k / 10 }));

export type Fur = 'barley' | 'honey' | 'cocoa' | 'ash' | 'cream';
/** The little ones, in the order in which they go to bed. */
export const KIN: readonly { readonly fur: Fur; readonly cloth: string }[] = [
  { fur: 'ash', cloth: '#e8604c' }, { fur: 'cocoa', cloth: '#4a86d8' }, { fur: 'honey', cloth: '#7a6be0' }, { fur: 'cream', cloth: '#2f9c8a' }, { fur: 'ash', cloth: '#f08a3c' },
  { fur: 'honey', cloth: '#d8548a' }, { fur: 'cocoa', cloth: '#58a83c' }, { fur: 'cream', cloth: '#c0504a' }, { fur: 'ash', cloth: '#3f9fc4' },
];

export const IN_BOX = 3, MEALS = FOODS.length * IN_BOX;
/** Different places where a bite can be missing; the picture of the bites has room for as many. */
export const BITE_SPOTS = 24;
const EXACT = 1e-9;                        // so that a whole number stays one after a division
const SECOND = 1_000, HOP_MS = 850, HOP_SHARE = 0.35;
const FEW_MARKS = 12, MARK_EVERY_S = 10;

export interface Meal { readonly index: number; readonly box: number; readonly food: Food; readonly from: number; readonly lasts: number }
export function mealAt(elapsedMs: number, durationMs: number): Meal {
  const lasts = durationMs / MEALS, index = Math.min(MEALS - 1, Math.max(0, Math.floor(elapsedMs / lasts + EXACT))), box = Math.floor(index / IN_BOX);
  return { index, box, food: FOODS[box]!, from: index * lasts, lasts };
}
interface Clock extends Standstill { readonly durationMs: number }
/** Way of the present food from the wall into the paws: 0 on the wall, 1 in the paws. */
export function hopAt(clock: Clock): number {
  const { from, lasts } = mealAt(clock.elapsedMs, clock.durationMs);
  return clamp01(sinceStart(clock, from) / Math.min(HOP_MS, HOP_SHARE * lasts));
}
/** Foods that are left in a box. The present food is not in its box any more. */
export function leftIn(box: number, elapsedMs: number, durationMs: number, started: boolean): number {
  if (!started) return IN_BOX;
  if (elapsedMs >= durationMs) return 0;
  return Math.min(IN_BOX, Math.max(0, (box + 1) * IN_BOX - 1 - mealAt(elapsedMs, durationMs).index));
}

/** How many times the bite marks of one food change: every second when it is eaten quickly, at least every ten seconds when it lasts. */
export function marksFor(lastsMs: number): number {
  const seconds = lastsMs / SECOND;
  return seconds <= FEW_MARKS ? Math.max(2, Math.round(seconds)) : Math.max(FEW_MARKS, Math.ceil(seconds / MARK_EVERY_S - EXACT));
}
/** The part of the present food that is eaten, from 0 to below 1. It changes on full seconds. */
export function eatenAt(elapsedMs: number, durationMs: number): number {
  const { from, lasts } = mealAt(elapsedMs, durationMs), marks = marksFor(lasts), bitten = Math.floor(elapsedMs / SECOND) * SECOND - from;
  return bitten <= 0 ? 0 : Math.min(marks - 1, Math.floor(bitten / lasts * marks + EXACT)) / marks;
}

const DOWN_MS = 230, UP_MS = 300;
/** Barley's head: 1 down at the food, on every full second, 0 up. */
export function chewAt(ms: number): number {
  const since = (ms % SECOND + SECOND) % SECOND;
  return Math.max(1 - smoothstep(0, UP_MS, since), smoothstep(SECOND - DOWN_MS, SECOND, since));
}

const BEDTIME_MS = 10_000, BEDTIME_SHARE = 0.8;
export function bedtimeOf(kin: number, durationMs: number): { readonly from: number; readonly lasts: number } {
  return { from: (kin + 1) * durationMs / 10, lasts: Math.min(BEDTIME_MS, BEDTIME_SHARE * durationMs / 10) };
}
/** Below 0 the little one is up, from 1 on it is asleep. */
export function bedtimeAt(kin: number, clock: Clock): number {
  const { from, lasts } = bedtimeOf(kin, clock.durationMs);
  return sinceStart(clock, from) / lasts;
}
/** Eating makes round. */
export const tummyAt = (progress: number): number => 1 + 0.22 * clamp01(progress);
