// The Angel Mech: a song takes a crystal apart and sets free what sleeps in it.
// The crystal breaks from the top down: what is left of it is the time that is left.
import { come, sincePart, type Clock } from '../core/pace.ts';

const NAMES = ['The First Note', 'A Crack in the Ice', 'The Ring Awakes', 'The Eyes Open', 'The Heart Answers', 'The Blade Hums', 'The Wings Stir', 'The Red Morning', 'The Last of the Ice', 'Before the Dawn'] as const;
export const CHAPTERS = NAMES.map((name, k) => ({ name, start: k / NAMES.length }));

/** Pieces of the crystal, and marks on the ring: one for every second of five minutes, or the same share of any other time. */
export const PIECES = 300;
/** Notes that stay on the ribbon, and long marks in the ice: one for every ten seconds of five minutes. */
export const NOTES = 30;
export const JEWELS = NAMES.length;

// ── every second ────────────────────────────────────────────────────────────
/** So many pieces have left, and which share of the way to the next one. Piece number k leaves at k + 1, the last one at zero; the count then runs on, so that the last ones still fall. */
export const brokenAt = (progress: number, finaleMs: number, durationMs: number): number => progress * PIECES + finaleMs / durationMs * PIECES;
/** Marks that burn on the ring; the one that is due next fills up slowly. */
export const marksLit = (progress: number): number => Math.min(PIECES, progress * PIECES);

/** A piece stays in the air as long as it takes so many others to leave, but not shorter than this. */
const FOLLOWERS = 34, SHORTEST_MS = 5_000;
export const flightMs = (durationMs: number): number => Math.max(SHORTEST_MS, FOLLOWERS * durationMs / PIECES);

// ── every ten seconds ───────────────────────────────────────────────────────
/** How much of the ribbon has been sung, 0 to 1. */
export const sungAt = (progress: number): number => Math.min(1, progress);
export const notesAt = (progress: number): number => Math.min(NOTES, Math.floor(progress * NOTES + 1e-6));
const NOTE_MS = 900;
/** 0 not yet there, 1 it stays on the ribbon. */
export const noteCome = (k: number, clock: Clock): number => clock.finaleMs > 0 ? 1 : come(clock, sincePart(clock, (k + 1) / NOTES), NOTE_MS);

// ── every tenth ─────────────────────────────────────────────────────────────
const JEWEL_MS = 1_600;
/** The first jewel burns from the start. */
export const jewelLit = (k: number, clock: Clock): number => clock.finaleMs > 0 ? 1 : come(clock, sincePart(clock, k / JEWELS), JEWEL_MS);
