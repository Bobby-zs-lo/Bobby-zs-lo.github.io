// Fish, the manta, moon jellies and the divers.
import { DoubleSide, Group, InstancedBufferAttribute, Matrix4, Mesh, Vector3, type InstancedMesh } from 'three';
import { randomAt } from '../../core/rng.ts';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { perCopy, place, placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { diverAt, DIVERS, FISH, fishAt, jelliesAt, mantaAt, MOST_JELLIES, type Tint } from '../company.ts';
import type { Tide } from '../tide.ts';
import { seaMaterial, seaShadow, type Dress, type Shared } from './materials.ts';

/** Skin and bands. */
const TINTS: Readonly<Record<Tint, readonly [Rgb, Rgb]>> = { gold: [hex('#ffa52a'), hex('#fff4d8')], blue: [hex('#3f8fff'), hex('#d8f4ff')], rose: [hex('#ff6f7e'), hex('#ffe9c8')] };
const JELLY_TINTS: readonly Rgb[] = ['#7fb4ff', '#c08cff', '#ff9cd4', '#7ff0ff'].map(hex);
const FISH_DRESS: Dress = {
  name: 'fish', vertexTop: 'attribute vec3 aSkin, aBand; attribute float aBeat; varying vec3 vSkinColor, vBand;', shape: 'vSkinColor = aSkin; vBand = aBand; transformed.x += sin(uTime * 8.0 + aBeat - position.z * 5.0) * 0.10 * smoothstep(0.35, -0.6, position.z);',
  fragmentTop: 'varying vec3 vSkinColor, vBand;', color: 'diffuseColor.rgb = mix(vBand, vSkinColor, vColor.r); own += diffuseColor.rgb * 0.45;',
};
const MANTA: Dress = { name: 'manta', shape: '{ float u = uv.x; transformed.y += (sin(uTime * 1.3 - u * 1.3) * 0.62 + 0.14) * u * u; transformed.x *= 1.0 - 0.10 * u * abs(sin(uTime * 1.3 - u * 1.3)); }', color: 'own += diffuseColor.rgb * 0.14;' };
const JELLY: Dress = {
  name: 'jelly', vertexTop: 'attribute vec3 aSkin; attribute float aBeat; varying vec3 vSkinColor; varying float vThread;',
  shape: `vSkinColor = aSkin; vThread = uv.x;
    { float beat = sin(uTime * 1.9 + aBeat), d = uv.x; if (d <= 0.0) { transformed.xz *= 1.0 + 0.09 * beat * smoothstep(0.55, 0.0, position.y); transformed.y *= 1.0 - 0.10 * beat; }
      else { transformed.x += sin(uTime * 1.2 + aBeat - d * 2.4) * 0.12 * d; transformed.z += cos(uTime * 1.0 + aBeat - d * 2.0) * 0.10 * d; transformed.y -= 0.05 * beat; } }`,
  fragmentTop: 'varying vec3 vSkinColor; varying float vThread;',
  color: 'float rim = pow(1.0 - abs(normalize(vNormal).z), 1.5); diffuseColor = vec4(mix(vSkinColor, vec3(1.0), 0.35 * vColor.r * rim), mix(0.58 + 0.42 * rim, 0.85 * exp(-0.7 * vThread), step(0.001, vThread))); glow = 0.45 + 0.45 * rim;',
};
/** Legs kick; the sash has a finish of its own, by which it is found and dyed. */
const diver = (pose: string): Dress => ({
  name: `diver-${pose}`, shape: `transformed.z += sin(uTime * 3.4 + uv.y * 1.57) * 0.20 * uv.x; transformed.y += abs(cos(uTime * 3.4)) * 0.04 * uv.x;`, fragmentTop: 'uniform vec3 uSash;',
  color: 'if (gloss > 0.17 && gloss < 0.21) diffuseColor.rgb *= uSash; own += diffuseColor.rgb * 0.08;',
});
/** One of them cheers once Barcarole has come up. */
const CHEERS_FROM_MS = 3_400;

export function createCompany(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), matrix = new Matrix4(), size = new Vector3();
  const model = (name: string) => toGeometry(models.get(name)!), beats = (n: number, seed: number) => new InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => randomAt(seed, i) * 6.28), 1);
  const fishShape = model('fish'); fishShape.setAttribute('aSkin', perCopy(FISH, 3, k => TINTS[k.tint][0])); fishShape.setAttribute('aBand', perCopy(FISH, 3, k => TINTS[k.tint][1])); fishShape.setAttribute('aBeat', beats(FISH.length, 81));
  const jellyShape = model('jelly'), jellyIndex = Array.from({ length: MOST_JELLIES }, (_, i) => i); jellyShape.setAttribute('aSkin', perCopy(jellyIndex, 3, i => JELLY_TINTS[i % JELLY_TINTS.length]!)); jellyShape.setAttribute('aBeat', beats(MOST_JELLIES, 82));
  const fish = placeMany(fishShape, seaMaterial(shared, FISH_DRESS, { side: DoubleSide }), FISH.length), jellies: InstancedMesh = placeMany(jellyShape, seaMaterial(shared, JELLY, { transparent: true, depthWrite: false, side: DoubleSide }), MOST_JELLIES);
  const manta = place(model('manta'), seaMaterial(shared, MANTA, { side: DoubleSide }), { casts: true, shape: seaShadow(shared, MANTA) });
  const people = DIVERS.map(({ pose, sash }) => [pose, 'cheer'].map(name => { const mesh = place(model(`diver-${name}`), seaMaterial(shared, { ...diver(name), uniforms: { uSash: { value: new Vector3(...hex(sash)) } } }), { casts: true, shape: seaShadow(shared, diver(name)) }); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; return mesh; }));
  jellies.renderOrder = 13; manta.matrixAutoUpdate = false; manta.frustumCulled = false;
  group.add(fish, jellies, manta, ...people.flat());

  function show(mesh: Mesh, at: Parameters<typeof toMatrix>[1] | null): void {
    mesh.visible = at !== null;
    if (at) { toMatrix(mesh.matrix, at); mesh.matrixWorldNeedsUpdate = true; }
  }
  return {
    group,
    update(tide: Tide): void {
      FISH.forEach((_, i) => { const at = fishAt(i, tide); fish.setMatrixAt(i, at ? toMatrix(matrix, at) : matrix.makeScale(0, 0, 0)); });
      jellyIndex.forEach(i => jellies.setMatrixAt(i, matrix.makeScale(0, 0, 0)));
      for (const { index, place: at } of jelliesAt(tide)) jellies.setMatrixAt(index, toMatrix(matrix, at).scale(size.set(1, 1, 1)));
      fish.instanceMatrix.needsUpdate = jellies.instanceMatrix.needsUpdate = true;
      show(manta, mantaAt(tide));
      people.forEach(([own, cheer], k) => { const at = diverAt(k, tide), cheers = k === 0 && tide.finaleMs > CHEERS_FROM_MS; show(own!, cheers ? null : at); show(cheer!, cheers ? at : null); });
    },
  };
}
