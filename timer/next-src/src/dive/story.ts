// The Dive: the Halcyon sinks to the sea floor, and its air runs out. Around
// the drowned spire Barcarole wakes from stone, from tail to brow.
import { clamp01, lerp } from '../core/ease.ts';
import { come, SECOND_MS, sincePart, type Clock } from '../core/pace.ts';
import { sinceStart } from '../core/standstill.ts';

const NAMES = ['The Sunlit Water', 'The Drowned Bell', 'The Kelp Stair', 'The Manta Road', 'The Lantern Garden', 'The Silent Gallery', 'The Moon Jellies', "The Kings' Arcade", 'The Last Lamp', 'The Eye Opens'] as const;
export const CHAPTERS = NAMES.map((name, k) => ({ name, start: k / NAMES.length }));

export { sincePart, type Clock } from '../core/pace.ts';

// ── every second ────────────────────────────────────────────────────────────
const NOTCH_MS = 420;
/** How deep the bell hangs, 0 to 1: the chain gives way one notch per second. */
export function depthAt(clock: Clock): number {
  if (!clock.started) return 0;
  const second = Math.floor(clock.elapsedMs / SECOND_MS);
  return Math.min(1, (second + come(clock, sinceStart(clock, second * SECOND_MS), NOTCH_MS)) * SECOND_MS / clock.durationMs);
}
/** What is left in the tank, 0 to 1. */
export const airLeft = (clock: Clock): number => 1 - depthAt(clock);

// ── every ten seconds ───────────────────────────────────────────────────────
export const WAVE_EVERY_MS = 10_000;
const WAVE_MS = 3_500;
/** What has woken, 0 to 1. It comes in waves, one every ten seconds. */
export function growthAt(clock: Clock): number {
  if (!clock.started) return 0;
  const wave = Math.floor(clock.elapsedMs / WAVE_EVERY_MS);
  return Math.min(1, (wave + come(clock, sinceStart(clock, wave * WAVE_EVERY_MS), WAVE_MS)) * WAVE_EVERY_MS / clock.durationMs);
}
/** The same for the skin of Barcarole; below 0 all is stone. */
export const awakeTo = (clock: Clock): number => clock.started ? growthAt(clock) : -1;
/** Thing number `index` of `count`, 0 closed to 1 open. One after another, all of them a little before the end. */
export const OPENS_EARLY = 1.02;
export const opened = (index: number, growth: number, count: number): number => clamp01(growth * count * OPENS_EARLY - index);

// ── every tenth ─────────────────────────────────────────────────────────────
export const SEALS = NAMES.length;
const SEAL_MS = 1_200;
/** The light of a moon seal. The last one, on the brow, lights up at zero. */
export const sealLight = (seal: number, clock: Clock): number =>
  seal === SEALS - 1 ? (clock.finaleMs > 0 ? come(clock, clock.finaleMs, SEAL_MS) : 0) : come(clock, sincePart(clock, (seal + 1) / SEALS), SEAL_MS);

/** When the bell passes the great windows, from the top storey down. */
export const STOREYS_LIT = [0.28, 0.60, 0.88] as const;
const STOREY_MS = 1_800;
export const storeyLight = (storey: number, clock: Clock): number => come(clock, sincePart(clock, STOREYS_LIT[storey] ?? 2), STOREY_MS);

/** The lanterns of the Kings' Arcade, and the great bell of the second chapter. */
export const ARCADE_FROM = 0.7, BELL_FROM = 0.1, EYE_FROM = 0.9;
const CRACK = 0.5, CRACK_MS = 2_200, WIDE_MS = 500;
/** 0 closed, 1 wide open. In the last chapter it looks at the bell through a crack. */
export function eyeAt(clock: Clock): number {
  const crack = CRACK * come(clock, sincePart(clock, EYE_FROM), CRACK_MS);
  return clock.finaleMs > 0 ? lerp(crack, 1, come(clock, clock.finaleMs, WIDE_MS)) : crack;
}
const LAST_SECONDS_MS = 10_000;
/** In the last ten seconds the seals beat like a heart, once per second and ever stronger. 0 before. */
export function heartAt(clock: Clock): number {
  if (!clock.started || clock.finaleMs > 0) return 0;
  const near = clamp01(1 - (clock.durationMs - clock.elapsedMs) / LAST_SECONDS_MS);
  return clock.calm ? near * 0.5 : near * (0.5 - 0.5 * Math.cos(clock.elapsedMs / SECOND_MS * 2 * Math.PI));
}
