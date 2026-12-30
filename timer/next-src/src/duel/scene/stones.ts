// Loose stone: rocks to stand on, burning rocks that are thrown, and splinters
// that fly after every heavy blow. All of them are copies of the same rocks.
import { DynamicDrawUsage, Euler, Group, InstancedBufferAttribute, Matrix4, Quaternion, Vector3 } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { duelMaterial, type Dress, type Shared } from './materials.ts';

const SHAPES = 3;
const DRESS: Dress = {
  name: 'loose', vertexTop: 'attribute float aHot; varying float vHot; varying vec3 vFlat;', shape: 'vHot = aHot; vFlat = transformed;', fragmentTop: 'varying float vHot; varying vec3 vFlat;',
  color: '{ float grain = tile(vFlat.xy * 2.1 + vFlat.z).b * tile(vFlat.zy).a; diffuseColor.rgb *= 0.65 + 0.9 * grain; if (vHot > 0.01) { diffuseColor.rgb *= 1.0 - 0.6 * vHot; own += burning(vFlat * 2.2, normalize(vFlat + 0.001), 0.05 * vHot) * 1.6 * vHot + vec3(0.9, 0.16, 0.02) * vHot * 0.22; } }',
};
export function createStones(models: ReadonlyMap<string, Model>, shared: Shared, most = 150) {
  const group = new Group(), each = Math.ceil(most / SHAPES), material = duelMaterial(shared, DRESS);
  const sets = Array.from({ length: SHAPES }, (_, i) => {
    const mesh = placeMany(toGeometry(models.get(`arena-rock-${i}`)!), material, each, { casts: true, receives: true }), hot = new InstancedBufferAttribute(new Float32Array(each), 1).setUsage(DynamicDrawUsage);
    mesh.geometry.setAttribute('aHot', hot); mesh.instanceMatrix.setUsage(DynamicDrawUsage); group.add(mesh);
    return { mesh, hot, count: 0 };
  });
  const turn = new Quaternion(), matrix = new Matrix4(), place = new Vector3(), scale = new Vector3(), euler = new Euler();
  let next = 0;
  return {
    group,
    begin(): void { next = 0; for (const s of sets) s.count = 0; },
    /** `hot` is how much it burns, 0 to 1. */
    add([x, y, z]: Vec3, size: number, yaw: number, pitch: number, hot = 0, flat = 1): void {
      const set = sets[next++ % SHAPES]!;
      if (set.count >= each || size <= 0.001) return;
      set.mesh.setMatrixAt(set.count, matrix.compose(place.set(x, y, z), turn.setFromEuler(euler.set(pitch, yaw, 0)), scale.set(size, size * flat, size))); set.hot.setX(set.count, hot); set.count++;
    },
    end(): void { for (const { mesh, hot, count } of sets) { mesh.count = count; mesh.visible = count > 0; mesh.instanceMatrix.needsUpdate = hot.needsUpdate = count > 0; } },
  };
}
export type Stones = ReturnType<typeof createStones>;
