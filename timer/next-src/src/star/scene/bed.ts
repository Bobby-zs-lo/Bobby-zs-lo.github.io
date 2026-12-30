// Earth, grass and flowers around the roots of the tree, through all seasons.
import { DoubleSide, Group, InstancedBufferAttribute, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';
import { lerp } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import type { Model } from '../../render/glb.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import type { Life } from '../life.ts';
import { seasonAt } from '../seasons.ts';
import { starMaterial, tell, type Dress, type Shared } from './materials.ts';
import { SNOWY } from './terrace.ts';

export const BED_R = 1.30;
const BLADES = 2_400, FLOWERS = 170, SEED = 601;
const GRASS: Dress = {
  name: 'grass', vertexTop: 'attribute float aOwn; uniform float uSnow; varying float vOwn;',
  /** In winter most blades lie under the snow. */
  shape: '{ vOwn = aOwn; float h = position.y; transformed *= mix(1.0, aOwn > 0.24 ? 0.0 : 0.85, uSnow); vec2 root = (instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz; transformed.xz += h * h * (0.10 * sin(uTime * 1.3 + root.x * 2.2 + root.y * 1.4) + 0.05 * sin(uTime * 2.9 + aOwn * 40.0)); }',
  fragmentTop: 'uniform vec3 uLow, uHigh; varying float vOwn;',
  color: 'diffuseColor.rgb = mix(uLow * 0.50, uHigh * 1.25, vColor.r) * (0.76 + 0.50 * fract(vOwn * 7.0)); own += diffuseColor.rgb * (0.14 + uGlowing * 0.52) * vColor.r;',
};
const FLOWER: Dress = {
  name: 'flower', vertexTop: 'attribute float aOwn; uniform float uOpen;',
  shape: 'transformed *= smoothstep(aOwn, aOwn + 0.08, uOpen * 1.08); transformed.x += 0.35 * sin(uTime * 1.3 + aOwn * 30.0) * position.y;',
  fragmentTop: 'uniform vec3 uPetal;', color: 'diffuseColor.rgb = vColor.r > 0.3 ? uPetal * (0.55 + 0.45 * vColor.r) : vColor.g > 0.5 ? vec3(1.0, 0.75, 0.25) : vec3(0.10, 0.28, 0.10); glow = vColor.r * 0.42 + vColor.g * 0.3;',
};
/** Scattered over the mound: densest in the middle, some over the edge. */
function sow(mesh: InstancedMesh, count: number, seed: number, lift: number, size: readonly [number, number]): InstancedMesh {
  const m = new Matrix4(), at = new Vector3(), turn = new Quaternion(), lean = new Quaternion(), up = new Vector3(0, 1, 0), way = new Vector3(), scale = new Vector3(), own = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const n = (k: number): number => randomAt(seed + k, i), a = n(0) * Math.PI * 2, r = Math.sqrt(n(1)) * 1.12;
    at.set(Math.sin(a) * BED_R * r, 0.01 + lift + 0.22 * Math.max(0, 1 - r * r), Math.cos(a) * BED_R * r);
    lean.setFromUnitVectors(up, way.set((n(2) - 0.5) * 0.8, 1, (n(3) - 0.5) * 0.8).normalize()); turn.setFromAxisAngle(up, n(4) * Math.PI * 2);
    mesh.setMatrixAt(i, m.compose(at, lean.multiply(turn), scale.setScalar(lerp(size[0], size[1], n(5))))); own[i] = n(6);
  }
  mesh.geometry.setAttribute('aOwn', new InstancedBufferAttribute(own, 1));
  return mesh;
}
export function createBed(models: ReadonlyMap<string, Model>, shared: Shared) {
  const vec = (): { value: Vector3 } => ({ value: new Vector3() }), group = new Group(), u = { uLow: vec(), uHigh: vec() }, v = { uPetal: vec(), uOpen: { value: 0 } }, geometry = (name: string) => toGeometry(models.get(name)!);
  const flowers = sow(placeMany(geometry('flower'), starMaterial(shared, { ...FLOWER, uniforms: v }, { side: DoubleSide }), FLOWERS), FLOWERS, SEED + 10, 0.17, [0.034, 0.058]);
  group.add(place(geometry('earth'), starMaterial(shared, { name: 'snowy', color: SNOWY }), { receives: true }), sow(placeMany(geometry('blade'), starMaterial(shared, { ...GRASS, uniforms: u }, { side: DoubleSide }), BLADES, { receives: true }), BLADES, SEED, 0, [0.14, 0.34]), flowers);
  return {
    group,
    update(life: Life): void {
      const { low, high, flower, flowers: open } = seasonAt(life);
      tell(u.uLow, low); tell(u.uHigh, high); tell(v.uPetal, flower); v.uOpen.value = open; flowers.visible = open > 0.001;
    },
  };
}
