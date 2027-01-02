// The eleven mounts: how they move, how he sits on them, and how large the
// picture around them is.
import type { Vec3 } from '../core/place.ts';
import type { Move } from './beasts.ts';
import type { PoseName } from './poses.ts';

/** One body of a mount: a chariot has a car and two horses. */
export interface Body { readonly move: Move; /** Name of its model. */ readonly model: string; readonly at: Vec3; /** Out of step with the others, in rounds. */ readonly late: number }
export interface Mount {
  readonly bodies: readonly Body[];
  /** The body and the bone that carry him. */
  readonly seat: string; readonly pose: PoseName;
  /** How much room it needs: the camera goes so many times further away than from a horse. */
  readonly size: number;
}
const one = (move: Move, model: string, pose: PoseName, size: number, seat = 'loin'): Mount => ({ bodies: [{ move, model, at: [0, 0, 0], late: 0 }], seat, pose, size });
/** One mount per age, and the last for the First Light. */
export const MOUNTS: readonly Mount[] = [
  one('bike', 'bike', 'bike', 0.84),
  one('horse', 'steam', 'horse', 1),
  one('horse', 'wooden', 'horse', 1),
  one('horse', 'warhorse', 'horse', 1),
  { bodies: [{ move: 'car', model: 'car', at: [0, 0, 0], late: 0 }, { move: 'horse', model: 'grey', at: [0.66, 0, 2.55], late: 0 }, { move: 'horse', model: 'grey', at: [-0.66, 0, 2.55], late: 0.13 }], seat: 'loin', pose: 'car', size: 1.58 },
  one('cat', 'lion', 'lion', 1.17),
  one('mammoth', 'mammoth', 'mammoth', 1.55),
  one('saurian', 'saurian', 'saurian', 2.02),
  one('dragon', 'dragon', 'dragon', 1.62, 'chest'),
  one('cat', 'lava', 'lion', 1.17),
  one('horse', 'stars', 'horse', 1.10),
];
