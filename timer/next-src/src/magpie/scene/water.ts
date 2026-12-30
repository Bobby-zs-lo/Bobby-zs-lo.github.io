// On the river: ten lotus lamps, one of which opens in every tenth of the time,
// and the curling waves at our feet.
import { DynamicDrawUsage, Group, InstancedBufferAttribute, Matrix4, Vector3 } from 'three';
import { place as placeOf } from '../../core/place.ts';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import type { createGlow } from '../../render/glow.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { View } from '../../render/camera.ts';
import type { Night } from '../night.ts';
import { LOTUS_COUNT, lotusOpen } from '../story.ts';
import { lotusAt, MOST_WAVES, wavesAt } from '../views.ts';
import { createSilk, type Shared } from './materials.ts';

const FOLDS = 'vOpen = mix(1.0, aOpen, color.a); vPetal = color.a; p.xy += uv * (1.0 - aOpen); p.z = position.z;';
const SLEEPS = 'c = mix(vec3(0.20, 0.09, 0.42) * (0.35 + 1.5 * dot(c, vec3(0.30, 0.59, 0.11))), c, vOpen);';
const PINK = hex('#ff6aa8'), GOLD = hex('#ffc04a'), MIRROR = new Vector3(-1, 1, 1);

export function createWater(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), matrix = new Matrix4(), geometry = toGeometry(models.get('lotus')!), opens = new InstancedBufferAttribute(new Float32Array(LOTUS_COUNT), 1).setUsage(DynamicDrawUsage);
  geometry.setAttribute('aOpen', opens);
  const lotus = placeMany(geometry, createSilk(shared, { head: 'attribute float aOpen; varying float vOpen, vPetal;', stainHead: 'varying float vOpen, vPetal;', bend: FOLDS, stain: SLEEPS, bright: '(1.0 + 0.22 * vOpen * vPetal)' }), LOTUS_COUNT);
  const plain = createSilk(shared), waves = [0, 1].map(k => placeMany(toGeometry(models.get(`wave-${k}`)!), plain, MOST_WAVES));
  for (const mesh of [lotus, ...waves]) { mesh.instanceMatrix.setUsage(DynamicDrawUsage); group.add(mesh); }
  return {
    group,
    update(night: Night, view: View, shape: number, halos: ReturnType<typeof createGlow>): void {
      const { seconds } = night;
      for (let k = 0; k < LOTUS_COUNT; k++) {
        const { at: [x, y, z], size } = lotusAt(k, view, shape), open = lotusOpen(k, night), bob = seconds === 0 ? 0 : 0.07 * Math.sin(seconds * 0.9 + k * 1.7), pop = 1 + 0.16 * Math.sin(Math.PI * open) * open;
        lotus.setMatrixAt(k, toMatrix(matrix, placeOf([x, y + bob * size, z], 0, size * pop, seconds === 0 ? 0 : 0.045 * Math.sin(seconds * 0.7 + k))));
        opens.setX(k, open);
        halos.add(x, y + 0.45 * size, z + 0.9, 2.5 * size, PINK, 0.34 * open * (0.92 + 0.08 * Math.sin(seconds * 1.6 + k * 2.3)));
        halos.add(x, y + 0.25 * size, z + 1.0, 0.85 * size, GOLD, 0.42 * open);
      }
      lotus.instanceMatrix.needsUpdate = true; opens.needsUpdate = true;
      const counts = [0, 0];
      wavesAt(view, shape).forEach(({ at: [x, y, z], size }, i) => {
        const kind = i % 2, roll = seconds * 0.8 + i * 1.3, still = seconds === 0 ? 0 : 1;
        toMatrix(matrix, placeOf([x + still * 0.28 * size * Math.sin(roll), y + still * 0.12 * size * Math.cos(roll * 1.3), z], 0, size));
        waves[kind]!.setMatrixAt(counts[kind]!++, i % 3 === 1 ? matrix.scale(MIRROR) : matrix);
      });
      waves.forEach((mesh, k) => { mesh.count = counts[k]!; mesh.instanceMatrix.needsUpdate = true; });
    },
  };
}
