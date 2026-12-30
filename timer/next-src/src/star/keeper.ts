// The keeper of the star at every age. The model knows five ages; between two
// of them the picture blends, so the keeper grows older with every second.
import { come, sincePart, type Clock } from '../core/pace.ts';
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { againAt, sparkAgainAt } from './finale.ts';
import type { Life } from './life.ts';
import { GEMS, STAFF_FROM } from './story.ts';

interface Age { /** Part of the timer at which this age is reached. */ readonly at: number; /** Height in the world. */ readonly high: number; /** Which way the keeper looks: half a turn is away from us, towards the star. */ readonly yaw: number; /** Length of the cape, in heights of the keeper. */ readonly cape: number }
/** Child, young, grey, old, and a child again. The same numbers as in art/star/keeper.py. */
export const AGES: readonly Age[] = [
  { at: 0.09, high: 1.28, yaw: 2.75, cape: 0.40 }, { at: 0.36, high: 2.14, yaw: 2.62, cape: 0.60 }, { at: 0.67, high: 2.16, yaw: 2.62, cape: 1.02 }, { at: 0.94, high: 2.04, yaw: 2.30, cape: 1.12 }, { at: 1, high: 1.28, yaw: 2.80, cape: 1.66 },
];
const OLD = 3;
/** 0 child, 1 young, 2 grey, 3 old, 4 a child again, and everything between. */
export function bodyAt({ progress, finaleMs }: Life): number {
  if (finaleMs > 0) return OLD + againAt(finaleMs);
  const k = Math.min(OLD - 1, Math.max(0, AGES.findLastIndex(a => a.at <= progress)));
  return k + clamp01((progress - AGES[k]!.at) / (AGES[k + 1]!.at - AGES[k]!.at));
}
const between = (body: number, read: (age: Age) => number): number => { const k = Math.min(AGES.length - 2, Math.floor(body)); return lerp(read(AGES[k]!), read(AGES[k + 1]!), body - k); };

const TAKES_MS = 2_600;
/** 0 a spark over the hands, 1 a staff. */
export const staffAt = (life: Life): number => life.finaleMs > 0 ? 1 - smoothstep(0, 0.6, againAt(life.finaleMs)) : come(life, sincePart(life, STAFF_FROM), TAKES_MS);
/** The arms have a clock of their own: they reach up until the staff is there. */
export const armsAt = (life: Life): number => { const body = bodyAt(life); return body < 1 ? staffAt(life) : body; };
/** Strength of the spark over the hands of a child. */
export const sparkAt = (life: Life): number => life.finaleMs > 0 ? sparkAgainAt(life.finaleMs) : 1 - smoothstep(0.55, 1, staffAt(life));

export interface Keeper { readonly high: number; readonly yaw: number; readonly cape: number; readonly body: number; readonly arms: number; readonly staff: number }
export function keeperAt(life: Life): Keeper {
  const body = bodyAt(life);
  return { body, arms: armsAt(life), staff: staffAt(life), high: between(body, a => a.high), yaw: between(body, a => a.yaw), cape: between(body, a => a.cape) };
}

// ── the cape ────────────────────────────────────────────────────────────────
export const CAPE_STARS = GEMS;
const SEWN_MS = 1_600;
/** One star more is embroidered at every tenth. */
export const capeStarLit = (star: number, life: Clock): number => come(life, sincePart(life, star / CAPE_STARS), SEWN_MS);
