// Measures of the foods: how they stand on the wall and how they are held.
// Bites come from the top. What has a handle (leaves, a cup) is held upside down.
import { lerp } from '../core/ease.ts';
import { place, pointOn, type Place, type Vec3 } from '../core/place.ts';
import { SHELF_Z, type House } from './house.ts';
import { IN_BOX, type Food } from './story.ts';

export interface Shape {
  /** Size on the wall. */
  readonly shelf: number;
  /** The end that is bitten first, and where the last bite ends, counted along the food from the held end. */
  readonly high: number; readonly low: number;
  readonly flip: boolean;
}
const shape = (shelf: number, high: number, low: number, flip = false): Shape => ({ shelf, high, low, flip });
export const SHAPES: Readonly<Record<Food, Shape>> = {
  strawberry: shape(0.97, 0.95, 0.14, true), acorn: shape(0.90, 1.09, 0.47, true), carrot: shape(0.92, 1.02, 0.10, true), pear: shape(0.92, 1.12, 0.14), cupcake: shape(0.94, 1.27, 0.47),
  corn: shape(0.92, 1.20, 0.18), honey: shape(0.99, 1.05, 0.12), apple: shape(0.95, 1.00, 0.12), bun: shape(0.92, 1.26, 0.12), pie: shape(0.90, 1.60, 0.14),
};
/** The pie stands in the paws and lies on the wall; the bun stands in both. */
const PIE_THICK = 0.27, APART = 0.84, ON_BED = 0.16;

/** A food on the wall. The box is emptied from the right. */
export function onShelf(house: House, box: number, slot: number, food: Food): Place {
  const [x, y] = house.boxes[box]!, { shelf } = SHAPES[food], at: Vec3 = [x + (slot - 1) * APART, y + ON_BED, SHELF_Z + 0.16 * (slot % 2)];
  if (food === 'pie') return { at: [at[0], at[1] + PIE_THICK * shelf, at[2] + SHAPES.pie.high / 2 * shelf], yaw: 0, pitch: -Math.PI / 2, roll: 0, scale: shelf };
  return place(at, food === 'bun' ? 0.3 - 0.25 * slot : 0.3 + 1.1 * slot, shelf);
}
export const slotOf = (inBox: number): number => IN_BOX - 1 - inBox;

const HELD = 0.80, BOTTOM = 0.66, RISE = 0.62, FRONT = 1.02;
/** In the paws, in the measures of the mouse. The more is eaten, the higher it is held, so that the bites stay at the mouth. */
export function inPaws(food: Food, eaten: number, dip: number, size = HELD): Place {
  const { high, low, flip } = SHAPES[food], y = BOTTOM + (high - low) * size * RISE * eaten + 0.05 * dip;
  return { at: [0, flip ? y + high * size : y, FRONT], yaw: food === 'pie' ? 0 : -0.15, pitch: flip ? Math.PI : -0.10, roll: 0, scale: size };
}
/** Where the paws hold it. */
export function pawsAt(food: Food, eaten: number, dip: number): readonly [Vec3, Vec3] {
  const { high, low } = SHAPES[food], y = lerp(BOTTOM + 0.36, BOTTOM + 0.36 + (high - low) * HELD * RISE * 0.72, eaten) + 0.05 * dip, wide = food === 'pie' ? 0.60 : 0.44;
  return [[-wide, y, FRONT], [wide, y, FRONT]];
}
export const heldBy = (mouse: Place, held: Place): Place => ({ ...held, at: pointOn(mouse, held.at), yaw: held.yaw + mouse.yaw, scale: held.scale * mouse.scale });
