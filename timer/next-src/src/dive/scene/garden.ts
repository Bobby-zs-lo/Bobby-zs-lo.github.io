// Reefs, kelp and tide flowers. The flowers are buds by day; one after another
// they open, the highest first, and shine.
import { DoubleSide, Group, InstancedBufferAttribute, Matrix4, Vector3, type InstancedMesh, type Mesh } from 'three';
import { randomAt } from '../../core/rng.ts';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { perCopy, place, placeMany, toGeometry } from '../../render/models.ts';
import { OPENS_EARLY } from '../story.ts';
import { seaMaterial, seaShadow, type Dress, type Shared } from './materials.ts';

/** Root and tip of the petals. */
const BLOOMS: readonly (readonly [root: Rgb, tip: Rgb])[] = [[hex('#3fc8ff'), hex('#c8fbff')], [hex('#8f6bff'), hex('#ffc4ff')], [hex('#ff6fb4'), hex('#ffe3c4')], [hex('#2fe0b4'), hex('#e4ffd0')]];
/** Corals, unlike the rock they sit on, are a little glossy; by that they are found and kept bright. */
const ROCK: Dress = { name: 'reef', color: 'diffuseColor.rgb *= 0.86 + 0.28 * soft(vWorld.xy * 2.0 + vWorld.z); if (gloss > 0.03) own += diffuseColor.rgb * 0.30;' };
const KELP: Dress = {
  name: 'kelp', shape: '{ float h = uv.x; transformed.x += (sin(uTime * 0.7 + position.z * 0.8 + h * 0.45) * 0.022 + 0.004) * h * h * 0.55; transformed.z += cos(uTime * 0.55 + position.x + h * 0.40) * 0.008 * h * h; }',
  color: 'own += diffuseColor.rgb * 0.05;',
};
/** The model lies open; as a bud its petals stand up and close together. The red channel runs from root to tip, green marks the middle. */
const FLOWER: Dress = {
  name: 'flower', vertexTop: 'attribute vec2 aBloom; attribute vec3 aRoot, aTip; varying float vOpen; varying vec3 vRootColor, vTipColor;',
  /** The same rule as opened() of dive/story.ts. */
  shape: /* glsl */`
    vOpen = clamp(uGrowth * aBloom.y * ${OPENS_EARLY} - aBloom.x, 0.0, 1.0); vRootColor = aRoot; vTipColor = aTip;
    { float out_ = length(position.xz), wide = mix(0.24, 1.0, vOpen) + 0.05 * vOpen * sin(uTime * 1.1 + aBloom.x);
      transformed.xz *= wide; transformed.y = mix(position.y * 0.5 + out_ * 0.86, position.y, vOpen); transformed *= mix(0.55, 1.0, vOpen); }`,
  fragmentTop: 'varying float vOpen; varying vec3 vRootColor, vTipColor;',
  color: /* glsl */`
    float tip = vColor.r, heart = vColor.g;
    vec3 petal = mix(vRootColor, vTipColor, smoothstep(0.1, 1.0, tip));
    diffuseColor.rgb = mix(mix(petal * 0.34, vec3(0.10, 0.22, 0.22), 0.45), petal, vOpen); glow = vOpen * (0.62 + 0.10 * sin(uTime * 1.6 + vWorld.x * 2.0));
    if (heart > 0.5) { diffuseColor.rgb = vec3(1.0, 0.92, 0.60) * (0.25 + 0.75 * vOpen); glow = 1.3 * vOpen; }`,
};

interface Spot { readonly matrix: Matrix4; readonly order: number }
/** Every triangle of the model is a place: root, up, and a third point. */
function readSpots({ position, index }: Model): readonly Spot[] {
  const at = (corner: number) => new Vector3().fromArray(position, index[corner]! * 3);
  return Array.from({ length: index.length / 3 }, (_, order) => {
    const root = at(order * 3), up = at(order * 3 + 1).sub(root), size = up.length(), side = at(order * 3 + 2).sub(root).normalize(), y = up.divideScalar(size), x = side.addScaledVector(y, -side.dot(y)).normalize(), z = new Vector3().crossVectors(x, y);
    return { order, matrix: new Matrix4().makeBasis(x, y, z).scale(new Vector3(size, size, size)).setPosition(root) };
  });
}
function createFlowers(models: ReadonlyMap<string, Model>, shared: Shared, name: string, seed: number): InstancedMesh {
  const spots = readSpots(models.get(name)!), geometry = toGeometry(models.get('flower')!), kind = (s: Spot) => BLOOMS[Math.floor(randomAt(seed, s.order) * BLOOMS.length)]!;
  geometry.setAttribute('aBloom', new InstancedBufferAttribute(Float32Array.from(spots.flatMap(s => [s.order, spots.length])), 2));
  geometry.setAttribute('aRoot', perCopy(spots, 3, s => kind(s)[0])); geometry.setAttribute('aTip', perCopy(spots, 3, s => kind(s)[1]));
  const mesh = placeMany(geometry, seaMaterial(shared, FLOWER, { side: DoubleSide }), spots.length);
  spots.forEach((s, i) => mesh.setMatrixAt(i, s.matrix));
  return mesh;
}

export function createGarden(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), wide = new Group();
  const reef = (name: string): Mesh => place(toGeometry(models.get(name)!), seaMaterial(shared, ROCK), { casts: true, receives: true, shape: seaShadow(shared, ROCK) }), kelp = (name: string): Mesh => place(toGeometry(models.get(name)!), seaMaterial(shared, KELP, { side: DoubleSide }));
  group.add(reef('reef'), kelp('kelp'), createFlowers(models, shared, 'flower-spots', 311), wide);
  wide.add(reef('reef-wide'), kelp('kelp-wide'), createFlowers(models, shared, 'flower-spots-wide', 977));
  return { group, update(isWide: boolean): void { wide.visible = isWide; } };
}
