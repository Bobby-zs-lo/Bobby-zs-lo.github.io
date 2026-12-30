// Places in the hollow oak. Upright screens show three by three boxes with the
// tenth on top, as in the approved drawing; sideways there are two rows of five.
// The measures of the hollow stand in art/larder/oak.py as well.
import { place, type Place, type Vec3 } from '../core/place.ts';

export type Act = 'eat' | 'plate' | 'cheer' | 'wave' | 'reach' | 'ladder';
/** Where a little one stays while it is up, from a chapter on. */
export interface Home { readonly from: number; readonly at: Vec3; readonly yaw: number; readonly act: Act }
export interface House {
  /** The middle of each shelf place, in the order in which the boxes are emptied. */
  readonly boxes: readonly Vec3[];
  readonly barley: Place;
  /** Barley during the party. */
  readonly host: Place;
  readonly table: Vec3;
  readonly homes: readonly (readonly Home[])[];
  /** The three who come down for the party. */
  readonly dancers: readonly Place[];
  /** Ways to the basket lead around the table. */
  readonly way: readonly Vec3[];
  readonly lift: { readonly x: number; readonly z: number; readonly ceiling: number };
  readonly cushion: Vec3;
  readonly domeOnGrass: Vec3;
  readonly ladder: Vec3;
  readonly jars: readonly Vec3[];
}

/** Size of a bed on the shelf, of Barley and of the little ones. */
export const BED = 0.635, BARLEY = 1.30, LITTLE = 0.64;
export const ROW = 2.38, FIRST = 3.15, GAP = 3.02, SHELF_Z = -1;
/** Size of the table with everything on it. */
export const TABLE = 0.60;

const TALL_BOXES: readonly Vec3[] = [...Array.from({ length: 9 }, (_, k): Vec3 => [(k % 3 - 1) * GAP, FIRST + ROW * Math.floor(k / 3), SHELF_Z]), [0, FIRST + ROW * 3, SHELF_Z]];
const WIDE_BOXES: readonly Vec3[] = Array.from({ length: 10 }, (_, k): Vec3 => [(k % 5 - 2) * GAP, FIRST + ROW * Math.floor(k / 5), SHELF_Z]);
const home = (from: number, at: Vec3, yaw: number, act: Act): Home => ({ from, at, yaw, act });

export const TALL: House = {
  boxes: TALL_BOXES, barley: place([-2.35, 0, 3.5], 0.34, BARLEY), host: place([-2.35, 0, 3.6], 0.34, BARLEY), table: [1.75, 1.42, 1.9],
  homes: [
    [home(0, [-2.0, 0, 6.9], 0.15, 'cheer')],
    [home(0, [-4.35, 0, 2.6], 0.5, 'reach')],
    [home(0, [4.25, 0, 2.7], -0.5, 'cheer')],
    [home(0, [3.35, 0, 5.0], -0.35, 'plate')],
    [home(0, [0.55, 0, 6.1], -0.1, 'wave')],
    [home(0, [-3.9, 0.93, 6.0], 0.4, 'eat')],
    [home(0, [1.9, 0, 5.9], -0.3, 'eat'), home(4, [4.05, 0, 3.0], -0.5, 'eat')],
    [home(0, [-0.30, 1.62, 1.75], -0.25, 'ladder'), home(1, [-0.15, 0, 3.3], 0.25, 'reach'), home(5, [0.75, 0, 5.8], -0.15, 'wave')],
    [home(0, [-0.75, 0, 5.2], 0.1, 'plate'), home(6, [-3.9, 0.93, 6.0], 0.4, 'plate')],
  ],
  dancers: [place([3.35, 0, 4.4], -0.45, LITTLE), place([1.15, 0, 5.7], -0.2, LITTLE), place([-3.9, 0.93, 6.0], 0.4, LITTLE)],
  way: [[0.1, 0, 4.7], [-0.7, 0, 2.5]], lift: { x: -1.51, z: 0.75, ceiling: 12.4 },
  cushion: [-1.35, 0, 4.6], domeOnGrass: [4.5, 0.05, 4.6], ladder: [-0.30, 0, 2.05], jars: [[-3.15, 11.35, -0.2], [3.15, 11.35, -0.2]],
};

export const WIDE: House = {
  boxes: WIDE_BOXES, barley: place([-4.6, 0, 3.5], 0.34, BARLEY), host: place([-4.6, 0, 3.6], 0.34, BARLEY), table: [2.6, 1.42, 1.9],
  homes: [
    [home(0, [-2.4, 0, 5.2], -0.15, 'cheer')],
    [home(0, [-7.0, 0, 2.7], 0.5, 'reach')],
    [home(0, [5.6, 0, 2.7], -0.5, 'cheer')],
    [home(0, [4.5, 0, 4.7], -0.35, 'plate')],
    [home(0, [0.75, 0, 5.0], -0.1, 'wave')],
    [home(0, [-7.0, 0.93, 4.9], 0.4, 'eat')],
    [home(0, [2.6, 0, 5.3], -0.2, 'eat'), home(4, [5.3, 0, 3.0], -0.5, 'eat')],
    [home(0, [0.05, 1.62, 1.75], -0.25, 'ladder'), home(1, [0.35, 0, 3.0], 0.3, 'reach'), home(5, [1.4, 0, 5.1], -0.15, 'wave')],
    [home(0, [-0.85, 0, 4.6], 0.1, 'plate'), home(6, [-7.0, 0.93, 4.9], 0.4, 'plate')],
  ],
  dancers: [place([4.9, 0, 4.4], -0.45, LITTLE), place([1.7, 0, 5.2], -0.2, LITTLE), place([-7.0, 0.93, 4.9], 0.4, LITTLE)],
  way: [[0.4, 0, 4.4], [-0.6, 0, 2.5]], lift: { x: -1.51, z: 0.75, ceiling: 8.3 },
  cushion: [-1.9, 0, 4.2], domeOnGrass: [6.2, 0.05, 4.3], ladder: [0.05, 0, 2.05], jars: [[-4.53, 7.95, -0.2], [4.53, 7.95, -0.2]],
};
export const houseFor = (tall: boolean): House => tall ? TALL : WIDE;

/** The spot of a little one in a chapter, and where it came from. */
export function homeOf(house: House, kin: number, chapter: number): { readonly now: Home; readonly before: Home | null } {
  const list = house.homes[kin]!, k = Math.max(0, list.findLastIndex(h => h.from <= chapter));
  return { now: list[k]!, before: list[k - 1] ?? null };
}
/** The gap between two boxes where the basket stops for a bed. */
export function stopFor(house: House, kin: number): number {
  const x = house.boxes[kin]![0];
  return x <= 0 ? x + (x < house.lift.x ? GAP / 2 : -GAP / 2) : x - GAP / 2;
}
