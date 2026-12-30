// Puts limbs between joints: models of arms and legs are drawn once and laid from one point to the next.
import { Matrix4, Vector3 } from 'three';

const up = new Vector3(), side = new Vector3(), front = new Vector3();

export interface Bone {
  /** Where the origin of the model goes. */
  readonly at: Vector3;
  /** Length of the model that is stretched to fit; leave out to keep its shape. */
  readonly fits?: number;
  /** -1 for models that hang down from their origin. */
  readonly sign?: 1 | -1;
}
/** The model's +y points from `from` to `to`. */
export function bone(out: Matrix4, from: Vector3, to: Vector3, { at, fits, sign = 1 }: Bone): Matrix4 {
  up.subVectors(to, from);
  const length = Math.max(up.length(), 1e-6);
  up.multiplyScalar(sign / length);
  side.set(1, 0, 0).addScaledVector(up, -up.x).normalize();
  front.crossVectors(side, up);
  if (fits) up.multiplyScalar(length / fits);
  return out.makeBasis(side, up, front).setPosition(at);
}
