// The two shores: rocks, pine, the old ox, the loom with its fall of silk, and
// the clouds that lie between them.
import { DynamicDrawUsage, Group, InstancedBufferAttribute, Matrix4 } from 'three';
import { place as placeOf } from '../../core/place.ts';
import { hex, shade } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import type { createGlow } from '../../render/glow.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { Light } from '../light.ts';
import type { Night } from '../night.ts';
import { createSilk, createTinted, tell, tints, type Shared } from './materials.ts';

const SWAYS = 'float w = color.a; w *= w; p.x += w * 0.11 * sin(uTime * 0.85 + position.y * 0.35); p.y += w * 0.05 * sin(uTime * 1.3 + position.x * 0.9);';
const FLOWS = /* glsl */`
  if (vWay.y > 0.0) { float wave = sin(vWay.y * 1.7 - uTime * 2.2 + vWay.x), fine = sin(vWay.y * 4.6 - uTime * 3.6 + vWay.x * 2.3); c *= 0.80 + 0.26 * wave * wave + 0.10 * fine; }
`;
const BREATHES = 'p.y += color.a * 0.055 * sin(uTime * 1.15) * step(0.0, position.y); p.x += color.a * 0.02 * sin(uTime * 1.15);';

type Place3 = readonly [number, number, number];
interface CloudSpot { readonly at: Place3; readonly wide: number; readonly flip: boolean; readonly far?: boolean; /** Where it is on a wide screen, if the clock stands in front of it there. */ readonly sideways?: Place3 }
const CLOUDS: readonly CloudSpot[] = [
  { at: [-9.8, -5.6, 1.0], wide: 1.9, flip: false }, { at: [10.0, -5.8, 1.0], wide: 1.9, flip: true }, { at: [-6.6, -13.4, 3.6], wide: 1.55, flip: true }, { at: [9.6, -14.6, 3.4], wide: 1.5, flip: false },
  { at: [-10.2, -18.4, 3.8], wide: 2.0, flip: false }, { at: [4.6, -9.6, -3.0], wide: 1.25, flip: false }, { at: [-4.4, -6.9, -4.0], wide: 1.1, flip: true }, { at: [10.6, -20.6, 4.0], wide: 1.8, flip: true },
  { at: [-9.6, 7.8, -9], wide: 1.5, flip: false, far: true, sideways: [-12.8, 0.0, -9] }, { at: [9.9, 9.4, -9], wide: 1.35, flip: true, far: true }, { at: [-10.4, 15.0, -9], wide: 0.95, flip: true, far: true }, { at: [8.6, 4.6, -9], wide: 1.0, flip: false, far: true },
  { at: [-15.6, -9.0, 2.2], wide: 1.6, flip: true }, { at: [21.6, -9.4, 2.6], wide: 1.9, flip: false }, { at: [-23.8, -8.6, 2.4], wide: 2.1, flip: false }, { at: [14.0, -10.3, 3.0], wide: 1.4, flip: true },
  { at: [-20.4, 3.2, -9], wide: 1.9, flip: true, far: true, sideways: [-21.4, 1.8, -9] }, { at: [20.0, 6.4, -9], wide: 2.0, flip: false, far: true }, { at: [27.5, 1.4, -9], wide: 1.6, flip: true, far: true }, { at: [-28.0, 7.4, -9], wide: 1.7, flip: false, far: true },
];
/** What shines warmly: the window of his hut, and the rooms and lamps of her palace. */
const WINDOWS: readonly (readonly [x: number, y: number, z: number, size: number, strength: number])[] = [[-16.9, -8.1, 1.2, 1.9, 0.34], [18.2, -7.7, 1.2, 3.2, 0.30], [18.2, -5.1, 1.0, 2.2, 0.34], [15.3, -7.4, 1.4, 0.9, 0.30], [21.1, -7.4, 1.4, 0.9, 0.30], [8.9, -6.3, 1.6, 1.2, 0.16]];
const WARM = hex('#ffb04a'), CLOUD_KINDS = 3;

function createClouds(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), tone = tints(), silk = createTinted(shared, tone, { haze: 0.2 }), matrix = new Matrix4();
  const kinds = Array.from({ length: CLOUD_KINDS }, (_, k) => {
    const mine = CLOUDS.map((spot, i) => ({ spot, i })).filter(({ i }) => i % CLOUD_KINDS === k), geometry = toGeometry(models.get(`cloud-${k}`)!), mesh = placeMany(geometry, silk, mine.length);
    geometry.setAttribute('aTone', new InstancedBufferAttribute(Float32Array.from(mine, ({ spot }) => spot.far ? 1 : 0), 1));
    mesh.instanceMatrix.setUsage(DynamicDrawUsage); group.add(mesh);
    return { mine, mesh };
  });
  return {
    group,
    update({ cloudLow, cloudHigh, cloudRim, sky2 }: Light, { seconds, tall }: Night): void {
      [shade(cloudLow, 1.06), shade(cloudLow, 0.90)].forEach((c, i) => tell({ value: tone.uLow.value[i]! }, c));
      [shade(cloudHigh, 1.06), shade(cloudHigh, 0.92)].forEach((c, i) => tell({ value: tone.uHigh.value[i]! }, c));
      [cloudRim, sky2].forEach((c, i) => tell({ value: tone.uRim.value[i]! }, c));
      for (const { mine, mesh } of kinds) {
        mine.forEach(({ spot: { at, sideways = at, wide, flip, far }, i }, k) => {
          const [x, y, z] = tall ? at : sideways, drift = (far ? 0.9 : 0.35) * Math.sin(seconds * (far ? 0.05 : 0.11) + i * 1.9);
          toMatrix(matrix, placeOf([x + drift, y + 0.10 * Math.sin(seconds * 0.4 + i), z], 0, wide));
          if (flip) { const e = matrix.elements; e[0] = -e[0]!; }
          mesh.setMatrixAt(k, matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
export function createShores(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), clouds = createClouds(models, shared), shape = (name: string) => toGeometry(models.get(name)!);
  const silk = createSilk(shared, { head: 'varying vec2 vWay;', stainHead: 'varying vec2 vWay;', bend: `vWay = uv; ${SWAYS}`, stain: FLOWS });
  const pine = place(shape('pine'), silk), ox = place(shape('ox'), createSilk(shared, { bend: BREATHES })), homes = place(shape('homes'), silk);
  pine.position.set(-5.5, -11.0, 2.9); pine.scale.setScalar(0.84);
  ox.position.set(-8.7, -8.3, 0.9); ox.scale.setScalar(0.92);
  group.add(place(shape('shores'), silk), pine, ox, homes, clouds.group);
  group.traverse(item => { item.frustumCulled = false; });
  return {
    group,
    update(light: Light, night: Night, isBroad: boolean, halos: ReturnType<typeof createGlow>): void {
      homes.visible = isBroad;
      clouds.update(light, night);
      if (isBroad) WINDOWS.forEach(([x, y, z, size, strength], i) => halos.add(x, y, z, size, WARM, strength * (0.92 + 0.08 * Math.sin(night.seconds * 1.9 + i * 2))));
    },
  };
}
