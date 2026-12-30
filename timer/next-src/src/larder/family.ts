// Everybody and everything that moves in one moment of the evening.
import type { Place, Vec3 } from '../core/place.ts';
import type { Pose } from './poses.ts';
import type { Food } from './story.ts';

export interface Figure {
  /** 0 is Barley, 1 to 9 are the little ones in the order in which they go to bed. */
  readonly who: number;
  readonly place: Place;
  readonly pose: Pose;
  /** Size of the night cap; Barley wears an acorn cup instead. */
  readonly cap: number;
  /** 1 when the body is under the quilt. */
  readonly sunk: number;
  readonly tummy: number;
}
export interface Morsel { readonly food: Food; readonly place: Place; readonly eaten: number }
/** One bed on the wall. */
export interface Bed { readonly made: number; readonly quilt: number }
export interface Party {
  readonly figures: readonly Figure[];
  readonly morsels: readonly Morsel[];
  /** Pieces of the great cheese. */
  readonly wedges: readonly Place[];
  readonly beds: readonly Bed[];
  readonly basket: Vec3;
  /** Heads of the ones who are fast asleep. */
  readonly asleep: readonly { readonly at: Vec3; readonly size: number }[];
}
