// The story of the night: what is still on the heap, what is on the ship, and
// how much of the window burns. Everything follows from the time alone.
import { clamp01, lerp, part, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';

export type Treasure = 'cup' | 'crown' | 'chest' | 'shield' | 'harp' | 'hourglass' | 'sword';

export const CHAPTERS: readonly { readonly name: string; readonly start: number }[] = [
  'The Sleeping Dragon', 'The Silver Chalice', 'The Ruby Crown', 'The Iron Chest', 'The Blue Shield', 'The Golden Harp', 'The Great Hourglass', "The King's Sword", 'The Last Coins', 'The Dragon Stirs',
].map((name, k) => ({ name, start: k / 10 }));

/** One is stolen in each of the chapters 2 to 8, in this order. `heap`: x, z and turn on the gold; `ship`: x, z and turn on board. */
export const TREASURES: readonly { readonly kind: Treasure; readonly heap: Vec3; readonly ship: Vec3; readonly crew: 1 | 2 | 3 }[] = [
  { kind: 'cup', heap: [-3.9, 2.6, 0.4], ship: [-0.95, 0.42, 0.5], crew: 1 },
  { kind: 'crown', heap: [3.0, 3.1, -0.2], ship: [0.75, 0.42, 0], crew: 1 },
  { kind: 'chest', heap: [0.95, 4.35, 0.15], ship: [-0.25, 0.15, -0.1], crew: 2 },
  { kind: 'shield', heap: [-4.9, 0.8, 0.5], ship: [1.45, 0.1, -0.7], crew: 1 },
  { kind: 'harp', heap: [4.9, 0.6, -0.2], ship: [-1.55, 0, 0.2], crew: 1 },
  { kind: 'hourglass', heap: [-2.2, 3.9, 0.2], ship: [0.35, -0.1, 0.1], crew: 3 },
  { kind: 'sword', heap: [3.9, 2.0, 0.3], ship: [1.05, -0.2, 0.4], crew: 1 },
];

/** The gold never runs out completely: what is left bursts when the dragon wakes. */
export const LAST_GOLD = 0.03;
export const goldLeft = (progress: number): number => 1 - (1 - LAST_GOLD) * clamp01(progress);

const HEIST_WAIT = 0.08, HEIST_WAIT_MS = 1_000, HEIST_SHARE = 0.8, HEIST_MS = 11_000;
/** How far the theft of a treasure is: below 0 it lies on the heap, from 1 on it is on board. */
export function heistAt(index: number, elapsedMs: number, durationMs: number): number {
  const { from, lasts } = heistTime(index, durationMs);
  return (elapsedMs - from) / lasts;
}
export function heistTime(index: number, durationMs: number): { readonly from: number; readonly lasts: number } {
  const chapterMs = durationMs / 10;
  return { from: (index + 1) * chapterMs + Math.min(HEIST_WAIT_MS, HEIST_WAIT * chapterMs), lasts: Math.min(HEIST_MS, HEIST_SHARE * chapterMs) };
}

export const PANES = 10;
/** Complete panes, plus the part of the next one that burns already. */
export const panesAt = (progress: number): number => clamp01(progress) * PANES;

const STIRS_AT = 0.9, STIR_MS = 1_600, BLINK_EVERY_MS = 5_300, BLINK_MS = 260;
/** 0 closed, 1 wide open. In the last chapter the dragon peeps with one half-open eye. */
export function eyeAt(progress: number, elapsedMs: number, durationMs: number, finaleMs: number): number {
  if (finaleMs > 0) return lerp(0.5, 1, part(0, 350, finaleMs));
  const since = elapsedMs - STIRS_AT * durationMs;
  if (progress < STIRS_AT || since < 0) return 0;
  const blink = Math.abs((since % BLINK_EVERY_MS) - BLINK_EVERY_MS + BLINK_MS) / BLINK_MS;
  return 0.5 * smoothstep(0, STIR_MS, since) * clamp01(blink);
}

export const BREATH_MS = 5_200;
/** Breathing: 0 empty, 1 full. Slow in, a little faster out. */
export function breathAt(ambientMs: number): number {
  const t = (ambientMs % BREATH_MS) / BREATH_MS;
  return t < 0.55 ? smoothstep(0, 0.55, t) : 1 - smoothstep(0.55, 1, t);
}
/** True while the warm air comes out of its nose. */
export const breathesOut = (ambientMs: number): boolean => (ambientMs % BREATH_MS) / BREATH_MS >= 0.55;
