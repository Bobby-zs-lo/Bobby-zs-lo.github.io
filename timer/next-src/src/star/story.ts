// The Star Keeper: a keeper, a star and a tree live one life together. The star
// swells until it touches the ring around it: the gap is the time that is left.
import { come, sincePart, type Clock } from '../core/pace.ts';

const NAMES = ['The First Spark', 'The Green Years', 'The Climbing Light', 'The Blossoming', 'The High Summer', 'The Long Noon', 'The Golden Fall', 'The Red Evening', 'The First Snow', 'The Long Night'] as const;
export const CHAPTERS = NAMES.map((name, k) => ({ name, start: k / NAMES.length }));
/** The staff is given at the beginning of the third chapter. */
export const STAFF_FROM = 0.2;

export { come, heartAt, SECOND_MS, sincePart, type Clock } from '../core/pace.ts';

const YOUNG = 0.15, SWELLS = 1.25;
/** Radius of the star as a part of the ring. */
export const starSize = (progress: number): number => progress >= 1 ? 1 : YOUNG + (1 - YOUNG) * progress ** SWELLS;

// ── every tenth and every hundredth ─────────────────────────────────────────
export const GEMS = NAMES.length, MARKS = 100;
const GEM_MS = 2_000, MARK_MS = 500;
/** 0 dark, 1 burning in the colour of its age. */
export const gemLit = (gem: number, clock: Clock): number => come(clock, sincePart(clock, gem / GEMS), GEM_MS);
export const markLit = (mark: number, clock: Clock): number => come(clock, sincePart(clock, mark / MARKS), MARK_MS);
