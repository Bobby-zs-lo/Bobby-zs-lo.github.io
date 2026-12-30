// After zero: the gold bursts, the dragon rises, spreads its wings and breathes
// fire, and calls its gold back. All as a function of the time since zero.
// Fire comes once in eight seconds: far below three flashes per second.
import { clamp01, part, smoothstep } from '../core/ease.ts';
import { LAST_GOLD, TREASURES } from './story.ts';

/** The burst hides the change from the sleeping to the waking dragon. */
export const BURST_MS = 900;
export const WINGS_FROM_MS = 1_700, FIRE_FROM_MS = 3_100, FIRE_MS = 2_600, FIRE_EVERY_MS = 8_000;
const RISEN_MS = 2_300, WINGS_UNTIL_MS = 3_000;
export const GOLD_FROM_MS = 2_600, GOLD_UNTIL_MS = 13_000;
const FIRST_BACK_MS = 4_200, BACK_EVERY_MS = 1_150, BACK_MS = 2_000;
const SHIP_FROM_MS = 14_500, SHIP_MS = 12_000;
/** How much gold the dragon has at the end, as in the approved drawing. */
const GOLD_AGAIN = 0.24;

/** 0 before it moves, 1 when it has gone. */
export const shipGone = (ms: number): number => clamp01((ms - SHIP_FROM_MS) / SHIP_MS);
/** 0 all gold is on the ship, 1 all is back. */
export const goldBack = (ms: number): number => smoothstep(GOLD_FROM_MS, GOLD_UNTIL_MS, ms);
export const goldAfter = (ms: number): number => LAST_GOLD + (GOLD_AGAIN - LAST_GOLD) * goldBack(ms);
/** When a treasure lies on the gold again. */
export const treasureLandsAt = (index: number): number => FIRST_BACK_MS + (TREASURES.length - 1 - index) * BACK_EVERY_MS + BACK_MS;
/** Treasures fly home in the opposite order: the last stolen first. */
export const treasureBack = (index: number, ms: number): number => clamp01((ms - FIRST_BACK_MS - (TREASURES.length - 1 - index) * BACK_EVERY_MS) / BACK_MS);

export interface Wake {
  readonly asleep: boolean;
  /** 0 deep in the gold, 1 upright; goes a little past 1 before it rests. */
  readonly rise: number;
  /** 0 folded, 1 spread. */
  readonly wings: number;
  /** 0 closed, 1 wide open. */
  readonly mouth: number;
  /** Strength of the fire, and the seconds since it began. */
  readonly fire: number;
  readonly fireS: number;
}
function overshoot(t: number): number {
  if (t <= 0) return 0;
  const u = t - 1;
  return 1 + 2.3 * u ** 3 + 1.3 * u ** 2;
}

export function wakeAt(ms: number): Wake {
  const since = ms - FIRE_FROM_MS, inBlast = since < 0 ? -1 : since % FIRE_EVERY_MS;
  const fire = inBlast < 0 ? 0 : smoothstep(0, 260, inBlast) * (1 - smoothstep(FIRE_MS - 700, FIRE_MS, inBlast));
  const roar = smoothstep(1_500, 2_100, ms) * (1 - smoothstep(FIRE_FROM_MS + FIRE_MS - 200, FIRE_FROM_MS + FIRE_MS + 700, ms));
  const again = since < FIRE_EVERY_MS - 600 ? 0 : smoothstep(FIRE_EVERY_MS - 600, FIRE_EVERY_MS, (since + 600) % FIRE_EVERY_MS + FIRE_EVERY_MS - 600) * (1 - smoothstep(FIRE_MS - 200, FIRE_MS + 700, inBlast > FIRE_EVERY_MS - 600 ? 0 : inBlast));
  return {
    asleep: ms < BURST_MS, rise: overshoot(part(BURST_MS, RISEN_MS, ms)), wings: overshoot(part(WINGS_FROM_MS, WINGS_UNTIL_MS, ms)),
    mouth: Math.max(roar, again), fire, fireS: Math.max(0, inBlast) / 1_000,
  };
}
