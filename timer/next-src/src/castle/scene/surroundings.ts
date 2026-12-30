// The island, water, trees, clouds and neighbour islands.
import { DoubleSide, Group, Matrix4, Quaternion, Vector3, type Mesh } from 'three';
import type { Model } from '../../render/glb.ts';
import { seen } from '../finale.ts';
import { shadowMaterial, toyMaterial, type Dress, type Shared } from './materials.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import { NOISE } from '../../render/noise.ts';

const PLAIN: Dress = { name: 'plain' };
const TREES: Dress = { name: 'trees', shape: `{
  float top = smoothstep(0.8, 3.2, transformed.y);
  transformed.xz += uMotion * top * 0.045 * vec2(sin(uTime * 1.25 + position.x * 0.7 + position.z * 0.5), cos(uTime * 1.05 + position.z * 0.8));
}` };
const MEADOW: Dress = { name: 'meadow', shape: `{
  float top = smoothstep(0.02, 0.24, transformed.y);
  transformed.x += uMotion * top * 0.05 * sin(uTime * 2.1 + position.x * 1.3 + position.z * 0.9);
}` };
const CLOUDS: Dress = { name: 'clouds', glow: 'totalEmissiveRadiance += vec3(mix(0.16, 0.035, uNight));' };

const WATER_FRAGMENT = /* glsl */`
varying vec2 vFlow;
varying float vFall;
${NOISE}`;
const WATER_COLOR = /* glsl */`
{
  vec3 deep = vec3(0.0137, 0.3467, 0.6308), shallow = vec3(0.1590, 0.6867, 0.7913), foam = vec3(0.8228, 0.9734, 1.0);
  float t = uTime * 0.55;
  float side = min(vFlow.y, 1.0 - vFlow.y);
  float ripple = soft(vec2(vFlow.x * 1.5 - t, vFlow.y * 4.0)) * 0.6 + soft(vec2(vFlow.x * 3.1 - t * 1.7, vFlow.y * 7.0 + 4.0)) * 0.4;
  vec3 calm = mix(shallow, deep, smoothstep(0.10, 0.34, side + (ripple - 0.5) * 0.10));
  calm = mix(calm, foam, smoothstep(0.085, 0.045, side + (ripple - 0.5) * 0.07));
  calm = mix(calm, shallow, smoothstep(0.52, 0.86, ripple) * 0.5);
  float streak = soft(vec2(vFlow.y * 15.0, vFlow.x * 0.9 - uTime * 1.9)) * 0.6 + soft(vec2(vFlow.y * 31.0, vFlow.x * 1.7 - uTime * 2.7)) * 0.4;
  vec3 falling = mix(shallow * 0.92, foam, smoothstep(0.34, 0.68, streak));
  diffuseColor.rgb = mix(calm, falling, vFall);
  diffuseColor.a = 1.0 - vFall * smoothstep(5.0, 9.2, vFlow.x);
}
`;

const CLOUD_PLACES: readonly (readonly [right: number, up: number, back: number, scale: number])[] = [
  [-9, -9.5, 0, 1.9], [-2, -13.5, 2, 2.6], [8, -11, 2, 2], [-20, -4, 4, 2.3], [21, -6.5, 4, 2.4], [-9.5, 14.5, 18, 1.5], [-22, 13, 20, 1.9],
  [-31, 4, 18, 2.4], [20, 9.5, 22, 2], [31, 1.5, 16, 2.5], [7, 22, 24, 1.6], [-7, 27, 26, 1.8], [29, 16, 26, 1.7], [6, -17.5, 0, 2.5], [-10, -19, 0, 2.6],
];
const ISLETS = [
  { kind: 'quarry', at: seen(-18.5, 1.5, 9), scale: 1.5 }, { kind: 'mill', at: seen(17.6, 5.6, 9), scale: 1.5 }, { kind: 'trees', at: seen(30, 12.5, 30), scale: 1.4 },
] as const;
const MILL_HUB = [0, 1.85, 0.68] as const;
const UP = new Vector3(0, 1, 0);

export function createSurroundings(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group();
  const shape = (name: string) => toGeometry(models.get(name)!);
  const plain = toyMaterial(shared, PLAIN);
  const add = (mesh: Mesh) => { group.add(mesh); return mesh; };

  add(place(shape('island'), plain, { receives: true }));
  add(place(shape('scenery'), plain, { casts: true, receives: true }));
  add(place(shape('bushes'), plain, { casts: true, receives: true }));
  add(place(shape('trees'), toyMaterial(shared, TREES), { casts: true, receives: true, shape: shadowMaterial(shared, TREES) }));
  add(place(shape('meadow'), toyMaterial(shared, MEADOW), { receives: true }));
  const yard = add(place(shape('yard'), plain, { casts: true, receives: true }));

  const water = toyMaterial(shared, {
    name: 'water', vertexTop: 'varying vec2 vFlow; varying float vFall;', shape: 'vFlow = uv; vFall = color.a;',
    fragmentTop: WATER_FRAGMENT, color: WATER_COLOR, glow: 'totalEmissiveRadiance += diffuseColor.rgb * 0.10;',
  }, { transparent: true, side: DoubleSide });
  water.defines = { ...water.defines, USE_UV: '' };
  add(place(shape('water'), water, { receives: true })).renderOrder = 12;

  const cloudMaterial = toyMaterial(shared, CLOUDS);
  const clouds = [0, 1, 2].map(k => {
    const list = CLOUD_PLACES.map((c, i) => ({ c, i })).filter(({ i }) => i % 3 === k);
    const mesh = placeMany(shape(`cloud-${k}`), cloudMaterial, list.length);
    group.add(mesh);
    return { mesh, list };
  });

  let sails: Mesh | null = null;
  for (const { kind, at, scale } of ISLETS) {
    const islet = new Group();
    islet.add(place(shape(`islet-${kind}`), plain), place(shape(`islet-${kind}-leaves`), plain));
    if (kind === 'mill') {
      sails = place(shape('sails'), plain);
      sails.position.set(...MILL_HUB);
      islet.add(sails);
    }
    islet.position.set(...at); islet.rotation.y = 0.5; islet.scale.setScalar(scale);
    group.add(islet);
  }

  const matrix = new Matrix4(), turn = new Quaternion(), spot = new Vector3(), size = new Vector3();
  return {
    group,
    update(seconds: number, yardSize: number) {
      for (const { mesh, list } of clouds) {
        list.forEach(({ c: [right, up, back, scale], i }, n) => {
          const drift = Math.sin(seconds * 0.021 + i * 1.7) * 1.3, bob = Math.sin(seconds * 0.23 + i * 2.1) * 0.12;
          matrix.compose(spot.set(...seen(right + drift, up + bob, back)), turn.setFromAxisAngle(UP, i * 0.7), size.setScalar(scale));
          mesh.setMatrixAt(n, matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
      if (sails) sails.rotation.z = 0.5 - seconds * 0.45;
      yard.visible = yardSize > 0.01;
      yard.scale.set(1, yardSize, 1);
    },
  };
}
