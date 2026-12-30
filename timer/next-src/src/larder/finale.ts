// After zero: the glass dome lifts, everyone wakes and cheers, the great
// cheese is shared, and then they all go to sleep, Barley last of all.
import { clamp01, part, smoothstep } from '../core/ease.ts';

/** The picture that stands still after zero with reduced motion: everybody has a piece, and Barley holds up the first one. */
const STILL_MS = 8_700;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

export const DOME_FROM_MS = 350, DOME_MS = 1_500;
const WAKE_FROM_MS = 500, WAKE_EVERY_MS = 170, WAKE_MS = 700;
const DOWN_FROM_MS = 1_500, DOWN_EVERY_MS = 420, JUMP_MS = 1_100;
/** The first piece is for Barley, then one for every little one. */
export const PIECES = 10;
const PIECE_FROM_MS = 1_900, PIECE_EVERY_MS = 620;
export const PIECE_MS = 1_000;
export const PARTY_UNTIL_MS = 30_000;
const BACK_EVERY_MS = 350, LIE_FROM_MS = 31_500, LIE_EVERY_MS = 220, LIE_MS = 1_300, DOME_BACK_MS = 2_000;
export const CUSHION_FROM_MS = 31_000, CUSHION_MS = 500, WALK_FROM_MS = 31_200, WALK_MS = 1_500, NAP_FROM_MS = 34_000;
export const PLOP_MS = 900;

/** 0 the dome is over the cheese, 1 it hangs in the air. */
export const domeUp = (ms: number): number => smoothstep(DOME_FROM_MS, DOME_FROM_MS + DOME_MS, ms);
/** 1 when it stands on the grass. */
export const domeAway = (ms: number): number => smoothstep(PARTY_UNTIL_MS, PARTY_UNTIL_MS + DOME_BACK_MS, ms);
/** Every little one: 0 lies in bed, 1 sits up. */
export function awake(kin: number, ms: number): number {
  const wakes = WAKE_FROM_MS + (kin * 4 % 9) * WAKE_EVERY_MS, lies = LIE_FROM_MS + kin * LIE_EVERY_MS;
  return smoothstep(wakes, wakes + WAKE_MS, ms) * (1 - smoothstep(lies, lies + LIE_MS, ms));
}
/** The three of the lowest boxes jump down to the table: 0 in bed, 1 on the ground. */
export const DANCERS = 3;
export function jumpedDown(kin: number, ms: number): number {
  if (kin >= DANCERS) return 0;
  const down = DOWN_FROM_MS + kin * DOWN_EVERY_MS, back = PARTY_UNTIL_MS + kin * BACK_EVERY_MS;
  return part(down, down + JUMP_MS, ms) - part(back, back + JUMP_MS, ms);
}
export const pieceFrom = (piece: number): number => PIECE_FROM_MS + piece * PIECE_EVERY_MS;
/** Way of a piece of cheese from the table to the one it is for. */
export const pieceAt = (piece: number, ms: number): number => part(pieceFrom(piece), pieceFrom(piece) + PIECE_MS, ms);
/** From here on the cheese on the table is the one with pieces missing; a shower of crumbs hides the change. */
export const CHEESE_CUT_MS = pieceFrom(3);
/** The light of the party, then the dark of the night. */
export const nightFalls = (ms: number): number => smoothstep(PARTY_UNTIL_MS, NAP_FROM_MS + 2_500, ms);
/** The golden light around the cheese. */
export const raysAt = (ms: number): number => smoothstep(DOME_FROM_MS, DOME_FROM_MS + DOME_MS + 500, ms) * (1 - smoothstep(PARTY_UNTIL_MS - 4_000, PARTY_UNTIL_MS + 1_000, ms));

const LAST_SECONDS_MS = 10_000, WAITING = 0.42, BEAT = 0.45;
export interface Waiting { readonly started: boolean; readonly elapsedMs: number; readonly durationMs: number; readonly finaleMs: number; readonly calm: boolean }
/** The cheese itself: in the last ten seconds it glows stronger and stronger under its dome, with a beat on every second unless motion is reduced. At zero it goes over into the party. */
export function goldAt({ started, elapsedMs, durationMs, finaleMs, calm }: Waiting): number {
  if (!started) return 0;
  if (finaleMs > 0) return Math.max(raysAt(finaleMs), WAITING * (1 - smoothstep(DOME_FROM_MS, DOME_FROM_MS + DOME_MS, finaleMs)));
  const near = clamp01(1 - (durationMs - elapsedMs) / LAST_SECONDS_MS), rest = calm ? 0 : 0.5 - 0.5 * Math.cos(elapsedMs / 1_000 * 2 * Math.PI);
  return WAITING * near * (1 - BEAT * rest);
}
