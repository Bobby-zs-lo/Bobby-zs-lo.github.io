// What every surface of the duel knows about the present moment: charred skin
// with fire in its cracks, burning hair, cloth, and haze that lifts what is far
// away from what is near.
import { Vector2, Vector3, type Material, type MeshLambertMaterial, type MeshLambertMaterialParameters } from 'three';
import type { Rgb } from '../../render/color.ts';
import { KIND_TOP } from '../../render/bones.ts';
import { CRACK_AWAY, createCracks } from '../../render/cracks.ts';
import { CHANCE } from '../../render/noise.ts';
export { OVER } from '../../render/over.ts';
import { createSurface, glsl, shineUniforms, type Dress } from '../../render/shine.ts';
import { createTiles, TILES } from '../../render/tiles.ts';

/** The fighter's blade, the fire in the giant's chest, and the light of the last blow. */
export const LAMP = { blade: 0, core: 1, blow: 2 } as const;
const LAMP_COUNT = 3;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uTiles: { value: createTiles() }, uCracks: { value: createCracks() },
    /** How far the cracks have opened, 0 to 1, and how hot the giant burns. */
    uCrack: { value: 0 }, uHeat: { value: 0 },
    uHaze: { value: new Vector3() }, /** Where the haze begins and where it is thickest, from the camera. */ uHazeFrom: { value: new Vector2(26, 120) },
    uSign: { value: new Vector3() }, /** How fast the picture rushes past, 0 to 1. */ uHurry: { value: 0 }, /** How fast the fighter crosses it. */ uDash: { value: 0 },
  };
}
export type Shared = ReturnType<typeof createShared>;
export const tell = (to: { readonly value: Vector3 }, c: Rgb, k = 1): void => { to.value.set(c[0] * k, c[1] * k, c[2] * k); };

export const CRACKS = /* glsl */`
uniform float uCrack, uHeat;
${CRACK_AWAY}/** Fire in a crack: white hot, orange, red, dark; and a little glow around it. \`wide\` in cells. */
vec3 fireAt(float away, float wide) {
  float aa = fwidth(away) + 0.0004, w = wide + aa * 0.5;
  vec3 hot = mix(vec3(1.0, 0.87, 0.43), vec3(1.0, 0.25, 0.023), smoothstep(0.30 * w, 0.62 * w, away));
  hot = mix(hot, vec3(0.58, 0.012, 0.042), smoothstep(0.62 * w, 1.2 * w, away));
  return hot * (1.0 - smoothstep(1.1 * w, 2.0 * w + aa, away)) + vec3(0.55, 0.05, 0.02) * exp(-away * 15.0) * wide * 7.0;
}
/** The same on a shape, seen from its three sides. */
vec3 burning(vec3 p, vec3 n, float wide) {
  vec3 w = pow(abs(n), vec3(5.0)); w /= w.x + w.y + w.z;
  vec3 c = vec3(0.0);
  if (w.x > 0.03) c += fireAt(crackAway(p.zy + 3.3), wide) * w.x;
  if (w.y > 0.03) c += fireAt(crackAway(p.xz + 6.1), wide) * w.y;
  if (w.z > 0.03) c += fireAt(crackAway(p.xy), wide) * w.z;
  return c;
}
`;
/** While all rushes past, nothing behind the fighter may be brighter than MOST: then it cannot flicker (hurry.ts). HALF is the brightness that keeps half of it.
 *  What is warm turns to dark wine, and only what is really hot to ember. */
const MOST = 0.088, HALF = 0.20, WINE = [0.60, 0.05, 0.17] as const, EMBER = [1, 0.17, 0.07] as const;
/** Pure red that flickers can harm just as much, so no more than this share of a colour may be red then. */
const MOST_RED = 0.76;
/** Kinds of surface; numbers as in art/build_duel.py. */
export const KINDS = `${KIND_TOP}const float FLESH = 1.0, FIRE = 2.0, CORE = 3.0, LIGHT = 4.0, BLADE = 5.0, CLOTH = 6.0;
`;
export const HURRY = /* glsl */`
uniform float uHurry, uDash;
vec3 hurried(vec3 c) {
  const vec3 light = vec3(0.2126, 0.7152, 0.0722);
  float l = dot(c, light), dim = ${MOST} * pow(l, 1.4) / (pow(l, 1.4) + ${(HALF ** 1.4).toFixed(4)}), fire = smoothstep(0.05, 0.40, (c.r - c.b) / max(c.r, 0.0001));
  vec3 warm = mix(${glsl(WINE)}, ${glsl(EMBER)}, smoothstep(0.08, 0.55, l)), calm = mix(c * dim / max(l, 0.0001), warm * dim / dot(warm, light), fire);
  calm += vec3(0.0, 0.2, 0.8) * max(0.0, calm.r / ${MOST_RED.toFixed(2)} - calm.r - calm.g - calm.b);
  return mix(c, calm, uHurry);
}
`;
/** The fighter keeps their colours; only the white of their coat grows softer while they dash, so that it does not flicker as it flaps. */
const COAT = 0.34;
export const STAYS_BRIGHT = '#define STAYS_BRIGHT\n';
const HAZE = /* glsl */`
{
  float away = length(vViewPosition), thick = smoothstep(uHazeFrom.x, uHazeFrom.y, away);
  thick = max(thick * 0.42, smoothstep(uHazeFrom.x, uHazeFrom.x + 20.0, away) * smoothstep(6.0, -14.0, vWorld.y) * 0.85);
  outgoingLight = mix(outgoingLight, uHaze, thick);
  #ifndef STAYS_BRIGHT
    outgoingLight = hurried(outgoingLight);
  #else
    { float l = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722)); outgoingLight *= mix(1.0, (1.0 - exp(-l / ${COAT})) * ${COAT} / max(l, 0.0001), uDash); }
  #endif
}
`;
const surface = createSurface<Shared>({
  world: 'duel', lamps: LAMP_COUNT,
  vertexTop: 'varying vec3 vWorld;\n', light: 'vWorld = at;',
  fragmentTop: `varying vec3 vWorld; uniform vec3 uHaze, uSign; uniform vec2 uHazeFrom;\n${CHANCE}${TILES}${CRACKS}${HURRY}`,
  last: HAZE,
});
export const duelMaterial = (shared: Shared, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial => surface.material(shared, dress, options);
export const duelShadow = (shared: Shared, dress: Dress): Material => surface.shadow(shared, dress);
export { type Dress } from '../../render/shine.ts';
