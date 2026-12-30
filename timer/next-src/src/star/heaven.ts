// The sky fills with the light that the star gives away: a spark every second,
// a bright star every ten. Places are places in the picture, x and y from -1 to 1.
import { come } from '../core/pace.ts';
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { randomAt } from '../core/rng.ts';
import { sinceStart } from '../core/standstill.ts';
import type { Life } from './life.ts';
import { RINGS, type RingSpot } from './views.ts';
import { starSize } from './story.ts';

// ── the many small stars ────────────────────────────────────────────────────
export const STARS = 5_200, FIRST_STARS = 110;
/** Lowest place in the sky: under it are clouds and rocks. */
const FOOT = -0.42, SEED = 4_711, MOST_TRIES = 12;
/** Middle and half width of the river of stars that crosses the sky. */
function riverAt(y: number, tall: boolean): readonly [middle: number, half: number] {
  return tall ? [0.50 * Math.sin(y * 2.1 + 0.3) - 0.10, 0.46 + 0.10 * Math.sin(y * 5)] : [0.42 * Math.sin(y * 1.7 - 0.5) + 0.04, 0.27 + 0.06 * Math.sin(y * 5)];
}
export interface Stars { /** x and y of every star. */ readonly at: Float32Array; /** Its brightness, and a number of its own. */ readonly how: Float32Array }
/** In the order in which they light up. Most of them gather in the river. */
export function createStars(tall: boolean): Stars {
  const at = new Float32Array(STARS * 2), how = new Float32Array(STARS * 2);
  for (let k = 0; k < STARS; k++) {
    let x = 0, y = 0;
    for (let i = 0; i < MOST_TRIES; i++) {
      const n = (k * MOST_TRIES + i) * 3; x = randomAt(SEED, n) * 2 - 1; y = lerp(FOOT, 1, randomAt(SEED, n + 1));
      const [middle, half] = riverAt(y, tall);
      if (randomAt(SEED, n + 2) < 0.20 + 0.80 * Math.exp(-(((x - middle) / half) ** 2))) break;
    }
    at.set([x, y], k * 2); how.set([0.16 + 0.84 * randomAt(SEED + 1, k) ** 9, randomAt(SEED + 2, k)], k * 2);
  }
  return { at, how };
}
/** The part of the timer at which a small star lights up. */
export const lightShare = (star: number): number => Math.max(0, star - FIRST_STARS) / (STARS - FIRST_STARS);

// ── every second ────────────────────────────────────────────────────────────
const SECOND_MS = 1_000;
export const FLIGHT_MS = 9_000, MOST_SPARKS = Math.ceil(FLIGHT_MS / SECOND_MS) + 1;
const PLACES = { tall: createStars(true).at, wide: createStars(false).at };
/** The small star that a spark becomes: the one that is due when it arrives. */
const starOf = (second: number, durationMs: number): number => Math.min(STARS - 1, FIRST_STARS + Math.round((second * SECOND_MS + FLIGHT_MS) / durationMs * (STARS - FIRST_STARS)));
export interface Spark { readonly second: number; /** How far it has come, 0 to 1. */ readonly t: number; readonly x: number; readonly y: number; readonly star: number }
/** They wind up from the star in two strands and then part, each to its own place. */
export function sparksAt(life: Life, ring: RingSpot, shape: number): readonly Spark[] {
  if (!life.started || life.calm || life.finaleMs > 0) return [];
  const last = Math.floor(life.elapsedMs / SECOND_MS), places = life.tall ? PLACES.tall : PLACES.wide, out: Spark[] = [];
  for (let second = Math.max(0, last - MOST_SPARKS + 1); second <= last; second++) {
    if (second * SECOND_MS >= life.durationMs) continue;
    const t = clamp01(sinceStart(life, second * SECOND_MS) / FLIGHT_MS);
    if (t >= 1) continue;
    const star = starOf(second, life.durationMs), way = second % 2 ? 1 : -1, size = starSize(second * SECOND_MS / life.durationMs), rise = t * (0.35 + 0.65 * t);
    const up = ring.y + ring.r * (size * 0.92 + (2.2 - size) * rise), aside = ring.x + ring.r / shape * way * Math.sin(rise * 4.4 + 0.5) * (0.10 + 0.55 * rise ** 0.8), part = smoothstep(0.30, 1, t);
    out.push({ second, t, star, x: lerp(aside, places[star * 2]!, part), y: lerp(up, places[star * 2 + 1]!, part) });
  }
  return out;
}

// ── every ten seconds ───────────────────────────────────────────────────────
export const BRIGHT_EVERY_MS = 10_000;
const OPENS_MS = 1_900, ACROSS = 0.7548776662, UP = 0.5698402910, FEW = 34;
/** Free sky: not behind the clock, the buttons or the great ring. */
export function isFree(tall: boolean, x: number, y: number): boolean {
  if (Math.abs(x) > 0.96 || y > 0.97) return false;
  if (tall) return y > -0.16 && !(Math.abs(x) < 0.62 && y > 0.48) && Math.hypot(x / 0.98, (y - RINGS[0]![1][1]) / 0.46) > 1;
  return y > -0.10 && !(x < -0.36 && y > 0.16) && !(x > 0.80 && y < 0.5) && Math.hypot((x - 0.065) / 0.44, (y - 0.345) / 0.66) > 1;
}
export interface BrightSpot { readonly x: number; readonly y: number; readonly size: number }
/** One place for every ten seconds of the timer, evenly spread. On long timers the stars are smaller, so that the sky is not crowded. */
export function brightSpots(durationMs: number, tall: boolean): readonly BrightSpot[] {
  const count = Math.ceil(durationMs / BRIGHT_EVERY_MS), smaller = Math.min(1, (FEW / count) ** 0.36), out: BrightSpot[] = [];
  for (let n = 1; out.length < count; n++) {
    const x = (n * ACROSS % 1) * 2 - 1, y = (n * UP % 1) * 2 - 1;
    if (isFree(tall, x, y)) out.push({ x, y, size: smaller * (0.62 + 0.75 * randomAt(SEED + 5, n) ** 2) });
  }
  return out;
}
/** 0 not yet there, 1 open. */
export const brightAt = (k: number, life: Life): number => life.started ? come(life, sinceStart(life, k * BRIGHT_EVERY_MS), OPENS_MS) : 0;
