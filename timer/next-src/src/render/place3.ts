import { Euler, Matrix4, Quaternion, Vector3 } from 'three';
import type { Place } from '../core/place.ts';

const at = new Vector3(), size = new Vector3(), turn = new Quaternion(), angles = new Euler(0, 0, 0, 'YXZ');
export function toMatrix(out: Matrix4, place: Place): Matrix4 {
  return out.compose(at.set(...place.at), turn.setFromEuler(angles.set(place.pitch, place.yaw, place.roll)), size.setScalar(place.scale));
}
