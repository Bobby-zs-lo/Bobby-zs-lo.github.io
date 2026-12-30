// The great ring behind the crystal: three hundred marks, one for every second
// of a five-minute timer, clockwise from the top, and ten jewels.
import { Group, Vector3 } from 'three';
import { mix, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { RING_AT, RING_RADIUS } from '../place.ts';
import { JEWELS, jewelLit, marksLit } from '../story.ts';
import { angelMaterial, BEHIND, tell, type Dress, type Shared } from './materials.ts';

const GOLD: Rgb = [1, 0.69, 0.26];
/** The model says which mark and which jewel a point belongs to, counted from 1. */
const RING: Dress = {
  name: 'ring', vertexTop: `uniform float uGems[${JEWELS}], uMarks; varying vec2 vLit;`,
  shape: 'vLit = vec2(0.0); if (uv.y > 0.5) vLit = vec2(uGems[int(uv.y - 0.5)], 1.0); else if (uv.x > 0.5) vLit = vec2(clamp(uMarks - (uv.x - 1.0), 0.0, 1.0), 0.0);',
  fragmentTop: `${BEHIND}varying vec2 vLit; uniform vec3 uShine;`,
  color: '{ vec3 shine = mix(uShine, vec3(1.0), vLit.y > 0.5 ? 0.45 : 0.22); diffuseColor.rgb *= 1.0 - 0.9 * vLit.x; own += shine * vLit.x * (vLit.y > 0.5 ? 1.25 : 0.95) + rimmed() * 0.30; }',
};
export function createRing(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), u = { uGems: { value: new Float32Array(JEWELS) }, uMarks: { value: 0 }, uShine: { value: new Vector3() } };
  group.add(place(toGeometry(models.get('ring')!), angelMaterial(shared, { ...RING, uniforms: u }))); group.position.set(...RING_AT);
  return {
    group,
    /** Where a jewel hangs, and how brightly it burns. */
    jewel(k: number): { readonly at: Rgb; readonly lit: number } { const a = k / JEWELS * 2 * Math.PI; return { at: [RING_AT[0] + Math.sin(a) * RING_RADIUS, RING_AT[1] + Math.cos(a) * RING_RADIUS, RING_AT[2] + 0.35], lit: u.uGems.value[k]! }; },
    shine: (light: Light): Rgb => mix(light.glow, GOLD, 0.45),
    update(life: Life, light: Light): void {
      for (let k = 0; k < JEWELS; k++) u.uGems.value[k] = jewelLit(k, life);
      u.uMarks.value = life.finaleMs > 0 ? 1e4 : marksLit(life.progress); tell(u.uShine, mix(light.glow, GOLD, 0.45));
    },
  };
}
