// The Magpie Bridge: the Cowherd and the Weaver Girl walk towards each other
// over the river of stars. The distance between them is the time that is left.
import { come, SECOND_MS, sincePart, type Clock } from '../core/pace.ts';
import { clamp01 } from '../core/ease.ts';
import { sinceStart } from '../core/standstill.ts';

const NAMES = ['Two Shores', 'The First Magpies', 'The Silver River', "The Cowherd's Flute", "The Weaver's Song", 'The Half Moon', 'A Thousand Wings', 'The Lantern Wind', 'Hands Held Out', 'One Step Apart'] as const;
export const CHAPTERS = NAMES.map((name, k) => ({ name, start: k / NAMES.length }));

export { heartAt, type Clock } from '../core/pace.ts';
export { come, SECOND_MS, sincePart };

// ── every second ────────────────────────────────────────────────────────────
export const STEP_MS = 620;
export interface Step { readonly second: number; /** How far this step has come, 0 to 1, at an even pace and eased. */ readonly even: number; readonly eased: number }
/** The step of the present second. */
export function stepNow(clock: Clock): Step {
  if (!clock.started) return { second: 0, even: 0, eased: 0 };
  const second = Math.floor(clock.elapsedMs / SECOND_MS), since = sinceStart(clock, second * SECOND_MS);
  return { second, even: clock.calm ? 1 : clamp01(since / STEP_MS), eased: come(clock, since, STEP_MS) };
}
/** How much of the way they have gone, 0 to 1; the last step comes at zero. The moon fills with it. */
export function walkAt(clock: Clock): number {
  if (!clock.started) return 0;
  const { second, eased } = stepNow(clock);
  return Math.min(1, (second + eased) * SECOND_MS / clock.durationMs);
}

// ── every tenth ─────────────────────────────────────────────────────────────
export const LOTUS_COUNT = NAMES.length;
const OPENS_MS = 2_400;
/** 0 a dark bud, 1 a glowing flower. */
export const lotusOpen = (lamp: number, clock: Clock): number => come(clock, sincePart(clock, lamp / LOTUS_COUNT), OPENS_MS);
