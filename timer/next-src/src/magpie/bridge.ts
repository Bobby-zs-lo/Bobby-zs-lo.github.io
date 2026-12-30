// The silk path, and the two who walk on it. x runs across the river, 0 is its middle.
import { lerp, smoothstep } from '../core/ease.ts';
import { place, type Place } from '../core/place.ts';
import { handsAt, lastStep, MEET_MS } from './finale.ts';
import type { Night } from './night.ts';
import { SECOND_MS, stepNow } from './story.ts';

/** Distance of each from the middle: at the start, just before zero, and when their hands meet. */
export const FIRST = 8.9, LAST = 2.62, TOGETHER = 1.28;
/** Here the path begins, on the rocks of the shores. */
export const SHORE = 14.8;
/** The silk is rolled out this far ahead of them. */
const AHEAD = 1.35;

/** Height of the path; art/magpie/scenery.py knows it too. */
export const deck = (x: number): number => -0.040 * x * x;
const slope = (x: number): number => Math.atan(-0.080 * x);
/** The path is carried, so it rises and falls a little. The same waves are in scene/path.ts. */
export const SWAY = [[0.055, 0.55, 1.5], [0.030, 1.15, -2.3]] as const;
export const swayAt = (x: number, seconds: number): number => seconds === 0 ? 0 : SWAY.reduce((sum, [high, long, pace]) => sum + high * Math.sin(x * long + seconds * pace), 0);

export const apart = ({ walk, finaleMs }: Night): number => finaleMs > 0 ? lerp(LAST, TOGETHER, lastStep(finaleMs)) : lerp(FIRST, LAST, walk);
/** Where the open end of the path lies on both sides; 0 when it is closed. */
export const pathEnd = (night: Night): number => night.finaleMs > 0 ? (LAST - AHEAD) * (1 - lastStep(night.finaleMs)) : apart(night) - AHEAD;
/** The rest of the silk is still on its roll. */
export const rollSize = (night: Night): number => smoothstep(0, 0.9, pathEnd(night));

export interface Foot { /** Ahead of its place under the body. */ readonly ahead: number; readonly lift: number }
const LIFT = 0.26, LAST_STEPS = 4;
/** One foot per second is lifted and set down again two steps further on; the other one stays where it is. */
export function stepsAt(night: Night): { readonly front: Foot; readonly back: Foot; readonly bob: number } {
  if (night.finaleMs > 0) {
    const u = Math.min(1, Math.max(0, (night.finaleMs - 300) / (MEET_MS - 300))) * LAST_STEPS, up = LIFT * Math.max(0, Math.sin(Math.PI * (u % 1))), isFront = Math.floor(u) % 2 === 0;
    return { front: { ahead: 0, lift: isFront ? up : 0 }, back: { ahead: 0, lift: isFront ? 0 : up }, bob: up * 0.22 };
  }
  const { second, even, eased } = stepNow(night), long = (FIRST - LAST) * SECOND_MS / night.durationMs, turn = long * (eased - 0.5), up = even >= 1 ? 0 : LIFT * Math.sin(Math.PI * even);
  const moving: Foot = { ahead: turn, lift: up }, standing: Foot = { ahead: -turn, lift: 0 };
  return second % 2 === 0 ? { front: moving, back: standing, bob: up * 0.22 } : { front: standing, back: moving, bob: up * 0.22 };
}

const Z = 1.1, ON_SILK = 0.22, LEANS = 0.30;
/** Feet on the path. He is drawn facing right; she is his mirror image, facing left. */
export function loverAt(who: 'he' | 'she', night: Night): Place {
  const side = who === 'he' ? -1 : 1, x = side * apart(night), upright = 1 - handsAt(night.finaleMs);
  return place([x, deck(x) + swayAt(x, night.seconds) + ON_SILK + stepsAt(night).bob, Z], 0, 1, LEANS * slope(x) * upright);
}
