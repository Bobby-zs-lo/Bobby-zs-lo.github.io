// Decides which shot is seen at any moment. Ten seconds are a round: two
// exchanges of blows and a technique, cut so that every full second a blow lands.
import { randomAt } from '../core/rng.ts';
import { SECOND_MS } from '../core/pace.ts';
import { chapterAt, LAST_MS, ROUND_MS, type Fight } from './story.ts';
import type { Shot } from './film.ts';
import { EXCHANGES, OPENING } from './shots/exchanges.ts';
import { FINALE, LAST_BREATH } from './shots/last.ts';
import { TECHNIQUES } from './shots/techniques.ts';

export interface Take { readonly shot: Shot; readonly ms: number }
export const ALL_SHOTS: readonly Shot[] = [OPENING, ...EXCHANGES, ...TECHNIQUES, LAST_BREATH, FINALE];
/** When the second exchange, the technique and the next round begin. */
const CUTS = [3_550, 6_550, 10_550] as const, FIRST_MS = 550;
const SEED = 910;
/** So many techniques may already be used in the first chapters. */
const EARLY = 4;

/** Goes through all of them in a new order each time, and never shows the same twice in a row. */
function shuffled(n: number, k: number, seed: number): number {
  const order = (turn: number): readonly number[] => Array.from({ length: n }, (_, i) => i).sort((a, b) => randomAt(seed + turn, a) - randomAt(seed + turn, b)), turn = Math.floor(k / n), now = order(turn);
  if (turn > 0 && now[0] === order(turn - 1).at(-1)) return now[k % n === 0 ? 1 : k % n === 1 ? 0 : k % n]!;
  return now[k % n]!;
}
/** The chapter in which a technique of this round lands. */
const chapterOf = (round: number, durationMs: number): number => chapterAt(((round + 1) * ROUND_MS - 1) / durationMs);
/** The technique of a chapter opens it; after that the fighter uses whatever they have learned so far. */
export function techniqueOf(round: number, durationMs: number): number {
  const own = (r: number): number => Math.min(TECHNIQUES.length - 1, chapterOf(r, durationMs)), chapter = own(round), known = Math.max(EARLY, chapter + 1);
  let first = round;
  while (first > 0 && own(first - 1) === chapter) first--;
  let now = chapter;
  for (let r = first + 1; r <= round; r++) {
    const others = Array.from({ length: known }, (_, i) => i).filter(i => i !== now && i !== chapter + 1);
    now = others[Math.floor(randomAt(SEED + 1, r) * others.length)]!;
  }
  return now;
}
const exchangeOf = (k: number): Shot => EXCHANGES[shuffled(EXCHANGES.length, k, SEED)]!;

export function takeAt({ elapsedMs, finaleMs, durationMs, started }: Pick<Fight, 'elapsedMs' | 'finaleMs' | 'durationMs' | 'started'>): Take {
  if (finaleMs > 0) return { shot: FINALE, ms: Math.min(finaleMs, FINALE.ms) };
  if (!started) return { shot: OPENING, ms: 0 };
  const left = durationMs - elapsedMs;
  if (left <= LAST_MS) return { shot: LAST_BREATH, ms: LAST_MS - left };
  if (elapsedMs < CUTS[0]) return { shot: OPENING, ms: elapsedMs };
  const round = Math.floor((elapsedMs - FIRST_MS) / ROUND_MS), ms = elapsedMs - round * ROUND_MS;
  if (ms < CUTS[0]) return { shot: exchangeOf(round * 2 - 1), ms: ms - FIRST_MS };
  if (ms < CUTS[1]) return { shot: exchangeOf(round * 2), ms: ms - CUTS[0] };
  return { shot: TECHNIQUES[techniqueOf(round, durationMs)]!, ms: ms - CUTS[1] };
}

/** What is shown: the fight, or with reduced motion its pictures. */
export const directed = (fight: Pick<Fight, 'elapsedMs' | 'finaleMs' | 'durationMs' | 'started' | 'calm'>): Take => fight.calm ? pictureAt(fight) : takeAt(fight);

/** With reduced motion the fight is told in pictures that stand still: a new one every ten seconds, and the giant loses more in each. */
export function pictureAt(fight: Pick<Fight, 'elapsedMs' | 'finaleMs' | 'durationMs' | 'started'>): Take {
  const { elapsedMs, finaleMs, durationMs, started } = fight, still = (shot: Shot): Take => ({ shot, ms: shot.still });
  if (finaleMs > 0) return still(FINALE);
  if (!started) return { shot: OPENING, ms: 0 };
  if (durationMs - elapsedMs <= LAST_MS) {
    const first = LAST_BREATH.still % SECOND_MS, second = Math.floor(Math.min(LAST_MS - (durationMs - elapsedMs), LAST_BREATH.ms - first) / SECOND_MS);
    return { shot: LAST_BREATH, ms: first + second * SECOND_MS };
  }
  const round = Math.floor(elapsedMs / ROUND_MS);
  return round === 0 ? still(OPENING) : still(TECHNIQUES[techniqueOf(round - 1, durationMs)]!);
}
