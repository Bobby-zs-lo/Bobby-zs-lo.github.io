// Puts the family together for one moment.
import type { Place } from '../core/place.ts';
import { barleyAt, mealOf, prizeOf } from './barley.ts';
import type { Evening } from './evening.ts';
import type { Morsel, Party } from './family.ts';
import { onShelf } from './food.ts';
import { TABLE, type House } from './house.ts';
import { basketAt } from './lift.ts';
import { bedAt, KIN_COUNT, littleAt, pieceOf, snackOf } from './little.ts';
import { FOODS, leftIn } from './story.ts';

const LITTLE_ONES = Array.from({ length: KIN_COUNT }, (_, k) => k);
const given = <T>(list: readonly (T | null)[]): T[] => list.filter(v => v !== null);

/** Everything that still stands on the wall. */
function pantry(e: Evening, house: House): Morsel[] {
  if (e.finaleMs > 0) return [];
  return FOODS.flatMap((food, box) => Array.from({ length: leftIn(box, e.elapsedMs, e.durationMs, e.started) }, (_, slot) => ({ food, place: onShelf(house, box, slot, food), eaten: 0 })));
}
/** Where a piece of cheese comes from: the front of the wheel. */
const cutFrom = ({ table: [x, y, z] }: House): Place => ({ at: [x + 0.2, y + 0.5, z + 0.9], yaw: 0, pitch: 0, roll: 0, scale: TABLE });

export function partyAt(e: Evening, house: House): Party {
  const little = LITTLE_ONES.map(k => littleAt(e, house, k)), start = cutFrom(house);
  return {
    figures: [barleyAt(e, house), ...little],
    morsels: [...pantry(e, house), ...given([mealOf(e, house), ...LITTLE_ONES.map(k => snackOf(e, house, k))])],
    wedges: e.finaleMs > 0 ? given([prizeOf(e, house, start), ...LITTLE_ONES.map(k => pieceOf(e, house, k, start))]) : [],
    beds: LITTLE_ONES.map(k => bedAt(e, k)), basket: basketAt(e, house),
    asleep: little.filter(f => f.sunk > 0.98).map(({ place }) => ({ at: place.at, size: place.scale })),
  };
}
