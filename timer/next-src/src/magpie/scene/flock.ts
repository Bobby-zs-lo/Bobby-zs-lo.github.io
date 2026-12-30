// All magpies. The wings of each one turn around its shoulders on the graphics
// chip, the tips a little later than the roots.
import { DynamicDrawUsage, Group, InstancedBufferAttribute, Matrix4, Vector3, type InstancedMesh } from 'three';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { birdsAt, circlingAt, COATS, MOST_BIRDS, MOST_CIRCLING, type Coat } from '../flock.ts';
import type { Night } from '../night.ts';
import { createSilk, type Shared } from './materials.ts';

/** Second coordinates: how far out on the wing (below 0: the far wing), and how far above it. */
const FLAP = /* glsl */`
  float beat = aBeat;
  if (abs(uv.x) > 0.001) {
    float side = sign(uv.x), out_ = abs(uv.x), up = 0.34 - 0.16 * side + 0.72 * sin(beat - out_ * 0.66);
    float s = sin(up), c = cos(up), over = uv.y * (s < 0.0 ? -1.0 : 1.0);
    vec3 along = vec3(0.0, s, side * c), above = vec3(0.0, -side * c, s);
    p = vec3(position.x - 0.10 * out_ * cos(beat), 0.10, side > 0.0 ? 0.20 : -0.42) + along * out_ + above * over;
    n = vec3(normal.x, 0.0, 0.0) + along * normal.y + above * normal.z;
    if (side < 0.0) vColor = vColor * vec3(0.30, 0.22, 0.56);                                         // the far wing is in shade
    else vColor = min(vColor, vec3(0.68, 0.73, 0.90));                                                // mother-of-pearl, not white: many wings beat here
  } else p.y += 0.05 * sin(beat * 0.5 + 1.0) * smoothstep(-0.6, -2.2, p.x);
`;
/** The rows further back lie in the shade of the first. */
const SHADE = 'c *= mix(0.52, 1.0, smoothstep(0.3, 1.8, vAt.z)) + 0.25 * smoothstep(-1.0, -3.0, vAt.z);';
const MIRROR = new Vector3(-1, 1, 1);
interface Kind { readonly mesh: InstancedMesh; readonly beats: InstancedBufferAttribute; count: number }

export function createFlock(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), silk = createSilk(shared, { head: 'attribute float aBeat;', bend: FLAP, stain: SHADE }), matrix = new Matrix4(), most = MOST_BIRDS + MOST_CIRCLING;
  const kinds = new Map(COATS.map(coat => {
    const geometry = toGeometry(models.get(`magpie-${coat}`)!), beats = new InstancedBufferAttribute(new Float32Array(most), 1).setUsage(DynamicDrawUsage), mesh = placeMany(geometry, silk, most);
    geometry.setAttribute('aBeat', beats); mesh.instanceMatrix.setUsage(DynamicDrawUsage); group.add(mesh);
    return [coat, { mesh, beats, count: 0 } as Kind] as const;
  }));
  const add = (coat: Coat, at: Matrix4, beat: number): void => {
    const kind = kinds.get(coat)!;
    kind.mesh.setMatrixAt(kind.count, at); kind.beats.setX(kind.count, beat); kind.count++;
  };
  return {
    group,
    update(night: Night): void {
      for (const kind of kinds.values()) kind.count = 0;
      for (const { place, facing, coat, beat } of birdsAt(night)) { toMatrix(matrix, place); add(coat, facing < 0 ? matrix.scale(MIRROR) : matrix, beat); }
      for (const { place, coat, beat } of circlingAt(night)) add(coat, toMatrix(matrix, place), beat);
      for (const { mesh, beats, count } of kinds.values()) { mesh.count = count; mesh.visible = count > 0; mesh.instanceMatrix.needsUpdate = true; beats.needsUpdate = true; }
    },
  };
}
