// Cloud banks and ruined towers far away. They stand where the drawing of each
// format has them, so they are placed again when the shape of the screen changes.
import { Group, InstancedMesh, Matrix4, ShaderMaterial, Vector3 } from 'three';
import { onScreen, valuesFor, type View } from '../../render/camera.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import type { Light } from '../light.ts';
import { CLOUD_SIZE, CLOUDS, isTall, RUINS } from '../views.ts';
import { nightMaterial, type Shared } from './materials.ts';

const CLOUD_KINDS = 3, RUIN_KINDS = 2, MOST = 2;

function cloudMaterial(shared: Shared, uPale: { value: Vector3 }, uDeep: { value: Vector3 }) {
  return nightMaterial(shared, {
    name: 'cloud', uniforms: { uPale, uDeep }, vertexTop: 'varying vec3 vPuff;',
    shape: `vPuff = position;
      transformed += objectNormal * 0.05 * sin(uTime * 0.35 + position.x * 2.0 + instanceMatrix[3].x);`,
    fragmentTop: 'uniform vec3 uPale, uDeep; varying vec3 vPuff;',
    color: 'diffuseColor.rgb = mix(uDeep, uPale, vColor.r); glow = 0.10; gloss = 0.0;',
  });
}
function ruinMaterial(uNear: { value: Vector3 }, uHaze: { value: Vector3 }) {
  return new ShaderMaterial({
    uniforms: { uNear, uHaze },
    vertexShader: `attribute vec4 color; varying float vHaze;
      void main() { vHaze = color.r; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uNear, uHaze; varying float vHaze;
      void main() { gl_FragColor = vec4(mix(uNear, uHaze, vHaze), 1.0);
        #include <colorspace_fragment>
      }`,
  });
}

export function createFar(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), pale = { value: new Vector3() }, deep = { value: new Vector3() }, near = { value: new Vector3() }, haze = { value: new Vector3() };
  const cloth = cloudMaterial(shared, pale, deep), stone = ruinMaterial(near, haze);
  const many = (name: string, material: Parameters<typeof placeMany>[1]) => placeMany(toGeometry(models.get(name)!), material, MOST);
  const clouds = Array.from({ length: CLOUD_KINDS }, (_, k) => many(`cloud-${k}`, cloth)), ruins = Array.from({ length: RUIN_KINDS }, (_, k) => many(`ruin-${k}`, stone));
  group.add(...clouds, ...ruins);
  const matrix = new Matrix4(), scale = new Vector3();

  function set(kinds: InstancedMesh[], spots: readonly number[], size: number, view: View, shape: number, drift: (i: number) => number): void {
    for (const mesh of kinds) mesh.count = 0;
    for (let i = 0; i * 4 < spots.length; i++) {
      const [x, y, depth, s] = spots.slice(i * 4, i * 4 + 4) as [number, number, number, number], mesh = kinds[i % kinds.length]!;
      const { at, scale: far } = onScreen(view, shape, x + drift(i), y, depth);
      mesh.setMatrixAt(mesh.count++, matrix.makeTranslation(...at).scale(scale.setScalar(s * far * size)));
    }
    for (const mesh of kinds) mesh.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    update(light: Light, seconds: number, shape: number, view: View): void {
      const side = isTall(shape) ? 'tall' : 'wide';
      pale.value.set(...light.cloudPale); deep.value.set(...light.cloudDeep);
      haze.value.set(...light.skyMid).lerp(near.value.set(...light.skyLow), 0.45);
      near.value.set(...light.skyTop).lerp(haze.value, 0.78);
      set(clouds, valuesFor(CLOUDS[side], shape), CLOUD_SIZE[side], view, shape, i => 0.035 * Math.sin(seconds * 0.05 + i * 2.1));
      set(ruins, valuesFor(RUINS[side], shape), 0.62, view, shape, () => 0);
    },
  };
}
