// The guild's airship: where it hangs in the air, and what is on board.
import { shipGone } from './finale.ts';
import { lootHeight } from './heap.ts';
import { place, pointOn, type Place, type Vec3 } from '../core/place.ts';
import { TREASURES } from './story.ts';

/** In front of the island on upright screens, beside it on wide ones. */
const BERTH = { tall: { at: [0.6, -4.6, 9.5], scale: 0.78 }, wide: { at: [11.3, 4.6, 2.5], scale: 1 } } as const;
const YAW = -0.30, SINKS = 0.35, TUGGED = -0.16, SAILS = 30;

/** `load` from 0 to 1: the fuller it is, the lower it hangs. `seconds` is 0 with reduced motion. */
export function shipAt(tall: boolean, load: number, seconds: number, finaleMs: number): Place {
  const { at: [x, y, z], scale } = tall ? BERTH.tall : BERTH.wide, away = shipGone(finaleMs) ** 2;
  const tug = finaleMs > 0 ? TUGGED * Math.min(1, finaleMs / 3_000) * (0.25 + load) * (1 - away) : 0;
  return place([x + SAILS * away, y - SINKS * load + 0.13 * Math.sin(seconds * 0.8) + (tall ? 0 : 5 * away), z + (tall ? 6 : 2) * away], YAW, scale, tug + 0.02 * Math.sin(seconds * 0.63 + 1));
}

/** Where thieves stand on board, in the ship's own measures, and which way they look. */
export const DECK: readonly { readonly at: Vec3; readonly yaw: number }[] = [
  { at: [2.75, -0.12, 0.12], yaw: -0.7 }, { at: [-2.4, -0.02, 0.18], yaw: 0.8 }, { at: [-1.75, -0.12, -0.42], yaw: 0.3 },
];

const ON_BOARD = 0.70;
/** Place of a treasure in the loot on deck. */
export function stowed(index: number, ship: Place, load: number): Place {
  const [x, z, yaw] = TREASURES[index]!.ship;
  return { at: pointOn(ship, [x, lootHeight(x, z, load) - 0.12, z]), yaw: ship.yaw + yaw, pitch: 0, roll: ship.roll + (x > 0 ? -0.14 : 0.14), scale: ship.scale * ON_BOARD };
}

export const SACKS = 14;
/** Place of a full sack on deck, on the edge of the loot. */
export function sackPlace(index: number, ship: Place, load: number): Place {
  const a = index * 2.4 + 0.5, x = 0.2 + Math.sin(a) * (1.1 + 0.75 * load), z = Math.cos(a) * (0.42 + 0.22 * load);
  return { at: pointOn(ship, [x, lootHeight(x, z, load) - 0.05, z]), yaw: ship.yaw + a, pitch: 0, roll: ship.roll + 0.2 * Math.sin(a), scale: ship.scale * 0.72 };
}
