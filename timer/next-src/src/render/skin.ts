// Bodies that bend: every point hangs on up to three bones, and is moved by each of
// them as much as its share says (art/rider/rig.py).
import { BufferAttribute, BufferGeometry } from 'three';
import type { Vec3 } from '../core/place.ts';
import { along, type Joint } from '../core/rig.ts';
import type { Model } from './glb.ts';
import { toGeometry } from './models.ts';

const SHARES = 255;
export function toSkin(m: Model): BufferGeometry {
  if (!m.bones || !m.shares) throw new Error('This model has no bones');
  const g = toGeometry(m);
  g.setAttribute('aJoint', new BufferAttribute(m.bones, 4)); g.setAttribute('aShare', new BufferAttribute(m.shares, 4, true));
  return g;
}
/** A figure of stiff parts, for the same shader: `bones` says for every point on which joint it hangs. */
export function stiff(g: BufferGeometry): BufferGeometry {
  const bones = g.getAttribute('aBone'), joint = new Uint8Array(bones.count * 4), share = new Uint8Array(bones.count * 4);
  for (let i = 0; i < bones.count; i++) { joint[i * 4] = bones.getX(i); share[i * 4] = SHARES; }
  g.deleteAttribute('aBone'); g.setAttribute('aJoint', new BufferAttribute(joint, 4)); g.setAttribute('aShare', new BufferAttribute(share, 4, true));
  return g;
}

/** Most bones of one body. */
export const MOST_BONES = 32;
const ROWS = 3;
/** Where all bones are, as rows for the shader. */
export function createSkinBones() {
  const rows = new Float32Array(MOST_BONES * ROWS * 4);
  return {
    uniform: { value: rows },
    /** `rest` is where the joint lies in the model. */
    set(k: number, { at, way, scale }: Joint, rest: Vec3): void {
      const o = k * ROWS * 4, moved = along(way, rest);
      for (let r = 0; r < ROWS; r++) { rows[o + r * 4] = way[0][r]! * scale; rows[o + r * 4 + 1] = way[1][r]! * scale; rows[o + r * 4 + 2] = way[2][r]! * scale; rows[o + r * 4 + 3] = at[r]! - moved[r]! * scale; }
    },
  };
}
export const SKIN_TOP = /* glsl */`
attribute vec4 aJoint, aShare; uniform vec4 uBones[${MOST_BONES * ROWS}];
vec3 skinned(vec3 p, float w) {
  vec4 q = vec4(p, w); vec3 o = vec3(0.0);
  for (int i = 0; i < 3; i++) { int b = int(aJoint[i] + 0.5) * 3; o += aShare[i] * vec3(dot(uBones[b], q), dot(uBones[b + 1], q), dot(uBones[b + 2], q)); }
  return o;
}
`;
