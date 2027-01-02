// What every surface of The Hour Rider knows about the present moment: the haze of
// its age, and how far the wave of time has run. Before the wave lies the old age,
// behind it the older one; along its edge everything turns to golden dust.
import { Vector3, type Material, type MeshLambertMaterial, type MeshLambertMaterialParameters } from 'three';
import type { Rgb } from '../../render/color.ts';
import { createSurface, shineUniforms, type Dress } from '../../render/shine.ts';
import { createTiles, TILES } from '../../render/tiles.ts';
import { MIST_SOFT } from '../finale.ts';
import { MIST_SKY, SKY_HIGH } from '../light.ts';
import { GROUND, STAR } from '../way.ts';

/** The first star over the road, light under the hooves, the gate that is being passed, and the light of a leap. */
export const LAMP = { star: 0, hoof: 1, gate: 2, leap: 3 } as const;
const LAMP_COUNT = 4;
/** Farther than anything that can be seen: no wave runs. */
export const NO_WAVE = 1e5;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uTiles: { value: createTiles() },
    /** Light that catches the edges. */
    uRim: { value: new Vector3() },
    uHaze: { value: new Vector3() }, uThick: { value: 0 }, /** Metres of mist over the last land, and its colours: mistHues in light.ts. */ uMist: { value: 0 }, uMistHues: { value: [new Vector3(), new Vector3(), new Vector3()] },
    uStar: { value: new Vector3(...STAR) }, uStarHue: { value: new Vector3() },
    /** Radius of the wave of time, in metres. */
    uFront: { value: NO_WAVE },
  };
}
export type Shared = ReturnType<typeof createShared>;
export const tell = (to: { readonly value: Vector3 }, c: Rgb, k = 1): void => { to.value.set(c[0] * k, c[1] * k, c[2] * k); };

/** What is far away fades into the haze, and the haze is brighter under the star. */
export const HAZE = /* glsl */`
uniform vec3 uHaze, uStar, uStarHue; uniform float uThick, uMist; uniform vec3 uMistHues[3];
vec3 hazeAt(vec3 way) { return uHaze + uStarHue * 0.45 * pow(max(0.0, dot(normalize(way), uStar)), 24.0); }
float thickAt(vec3 at) { float far = clamp((length(at - cameraPosition) - 22.0) / 200.0, 0.0, 1.0); return uThick * (1.0 - (1.0 - far) * (1.0 - far)) * (1.0 - 0.30 * clamp((at.y - ${GROUND.toFixed(1)}) / 34.0, 0.0, 1.0)); }
/** It has the colour of the sky behind it, so that no outline is left, and stays away from the stone on which the horse stands. */
float mistAt(vec3 at) { return smoothstep(uMist, uMist - ${MIST_SOFT.toFixed(1)}, at.y - ${GROUND.toFixed(1)}) * smoothstep(12.0, 30.0, length(at.xz)); }
vec3 mistHue(vec3 way) { float up = way.y / max(0.02, length(way.xz)) / ${SKY_HIGH}; return mix(mix(uMistHues[1], uMistHues[2], smoothstep(0.0, ${MIST_SKY}, up)), uMistHues[0], smoothstep(0.004, -0.03, up)); }
vec3 hazed(vec3 c, vec3 at) { return mix(mix(c, hazeAt(at - cameraPosition), thickAt(at)), mistHue(at - cameraPosition), mistAt(at)); }
`;
/** How far a point lies beyond the front of the wave, in metres; below 0 it belongs to the older age. Needs \`tile\`. */
export const WAVE = /* glsl */`
uniform float uFront;
const vec3 WAVE_HUE = vec3(1.0, 0.66, 0.24);
float beyond(vec3 w) { float calm = smoothstep(1.0, 26.0, uFront); return length(w.xz) + (tile(w.xz * 0.17).b - 0.5) * 11.0 * calm + (tile(w.xz * 0.9 + w.y * 0.7).b - 0.5) * 4.0 * calm + 0.22 * max(0.0, w.y - ${GROUND.toFixed(1)}) - uFront; }
/** It rises with the wave: at first there is none. */
vec3 waveLight(float b) { return WAVE_HUE * smoothstep(0.0, 7.0, uFront) * (1.6 * exp(-abs(b) / 0.55) + 0.42 * exp(-abs(b) / 3.2)) * step(uFront, 9e4); }
`;
const surface = createSurface<Shared>({
  world: 'rider', lamps: LAMP_COUNT,
  vertexTop: 'varying vec3 vWorld;\n', light: 'vWorld = at;',
  fragmentTop: `varying vec3 vWorld; uniform vec3 uRim;\n${TILES}${HAZE}${WAVE}
/** Light from behind catches every edge, as in a drawing. */
#define rimmed() (uRim * pow(1.0 - saturate(dot(normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), normalize(vViewPosition))), 3.2))\n`,
  last: 'outgoingLight = hazed(outgoingLight, vWorld);\n',
});
export const riderMaterial = (shared: Shared, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial => surface.material(shared, dress, options);
export const riderShadow = (shared: Shared, dress: Dress): Material => surface.shadow(shared, dress);
export { type Dress } from '../../render/shine.ts';
