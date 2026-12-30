// What the time does to the giant. Its health is the time that is left; every
// second a blow lands, every ten seconds armour breaks, every tenth a wound.
import { clamp01 } from '../core/ease.ts';
import { come, SECOND_MS, type Clock } from '../core/pace.ts';

export const CHAPTERS = [
  'The First Strike', 'Faster Than the Storm', 'Up the Burning Arm', 'Blade Against Blade', 'The Falling Stones',
  'Through the Fire', 'A Thousand Cuts', 'The Fist of the Warden', 'Nine Swords of Light', 'One Last Breath',
].map((name, k, all) => ({ name, start: k / all.length }));

export interface Fight extends Clock {
  readonly progress: number;
  readonly ambientMs: number;
}
/** Ten seconds: two exchanges of blows and one technique. */
export const ROUND_MS = 10_000;
export const chapterAt = (progress: number): number => Math.min(CHAPTERS.length - 1, Math.floor(progress * CHAPTERS.length + 1e-9));
/** The last breath: nine blows, and before the first of them a little run-up, as with every shot. */
export const LAST_LEAD_MS = 450, LAST_MS = 9 * SECOND_MS + LAST_LEAD_MS;

// ── armour ──────────────────────────────────────────────────────────────────
/** The plates in the order in which they break. The models have the same names. */
export const PLATES = [
  'brow', 'left3', 'belly1', 'right_wrist', 'left_thigh', 'chest_left', 'right3', 'collar_left', 'left_wrist', 'right_shin', 'belly2', 'left2',
  'collar_right', 'skirt_left', 'right2', 'left_shin', 'chest_right', 'collar', 'right_thigh', 'left1', 'skirt_right', 'belly3', 'right1', 'skirt',
] as const;
export type Plate = typeof PLATES[number];
const BREAKS_MS = 350;

/** Techniques that land before the last ten seconds; those have a shot of their own. */
const techniques = (durationMs: number): number => Math.max(1, Math.round(durationMs / ROUND_MS) - 1);
/** How much of a plate has crumbled, 0 to 1. On long timers a plate breaks piece by piece. */
export function plateAt(k: number, fight: Fight): number {
  const all = techniques(fight.durationMs), landed = Math.min(all, Math.floor(fight.elapsedMs / ROUND_MS)), lost = (r: number): number => r / all * PLATES.length;
  if (landed < 1) return 0;
  const now = lost(landed - 1) + (lost(landed) - lost(landed - 1)) * come(fight, fight.elapsedMs - landed * ROUND_MS, BREAKS_MS);
  return clamp01(now - k);
}
/** When the last piece of a plate falls off. */
export const plateGoneMs = (k: number, durationMs: number): number => Math.ceil((k + 1) / PLATES.length * techniques(durationMs) - 1e-9) * ROUND_MS;

// ── wounds ──────────────────────────────────────────────────────────────────
/** What the giant loses when a new chapter begins, from the second chapter on. */
export const WOUNDS = ['low_left', 'low_right', 'horn_left', 'wing_left', 'core', 'cleaver', 'horn_right', 'wing_right', 'mask'] as const;
export type Wound = typeof WOUNDS[number];
/** On the first full second of the chapter, so together with a blow. */
export const woundMs = (k: number, durationMs: number): number => Math.ceil((k + 1) * durationMs / CHAPTERS.length / SECOND_MS - 1e-9) * SECOND_MS;
/** Milliseconds since a wound was struck; below 0 before that. */
export const woundSince = (name: Wound, { elapsedMs, finaleMs, durationMs }: Fight): number => elapsedMs + finaleMs - woundMs(WOUNDS.indexOf(name), durationMs);

/** How far the burning cracks have opened: in the skin of the giant, and in the floor. */
export const crackAt = (progress: number): number => 0.16 + 0.84 * progress ** 0.9;

// ── swords of light ─────────────────────────────────────────────────────────
export const SWORDS = 10;
const APPEARS_MS = 900;
/** A sword of light appears behind the fighter with every chapter, and all are there when the last breath begins, also on the shortest timer. 0 not yet, 1 there. */
export function swordCome(k: number, fight: Fight): number {
  if (!fight.started) return 0;
  return come(fight, fight.elapsedMs + fight.finaleMs - Math.min(k / SWORDS * fight.durationMs, fight.durationMs - LAST_MS), APPEARS_MS);
}
