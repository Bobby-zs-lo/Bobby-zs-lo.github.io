// What every surface of The Dive knows about the present moment. Under the
// waves colours lose their warmth with the depth, light dances on whatever looks
// up, and what is far away fades into the water. In the air nothing changes.
import { Vector2, Vector3, type Material, type MeshLambertMaterial, type MeshLambertMaterialParameters } from 'three';
import { NOISE } from '../../render/noise.ts';
import { createSurface, shineUniforms, type Dress } from '../../render/shine.ts';
import { FLOOR, SURFACE } from '../water.ts';

/** The window of the Halcyon, where its lamps look, Barcarole's face, the light before the spire, and the lanterns of the divers. */
export const LAMP = { window: 0, spot: 1, face: 2, front: 3, copper: 4, amber: 5 } as const;
const LAMP_COUNT = 6;
/** The heights between which the colours of the open water lie. */
export const WATER_LOW = -20;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uSea: { value: Array.from({ length: 4 }, () => new Vector3()) },
    /** Where WATER_LOW and the surface are in the picture, from -1 to 1. */
    uWater: { value: new Vector2(-1, 0.5) },
    uTintDeep: { value: new Vector3() }, uTintMid: { value: new Vector3() },
    uNet: { value: 1 },
    /** How cloudy the water is, 0 to 1. */
    uStirred: { value: 0 },
    /** What has woken, 0 to 1. */
    uGrowth: { value: 0 },
    /** The three storeys of the spire, 0 dark to 1 lit. */
    uStorey: { value: new Vector3() },
    /** The lanterns of the arcade, 0 to 1. */
    uArcade: { value: 0 },
  };
}
export type Shared = ReturnType<typeof createShared>;

const f = (n: number): string => n.toFixed(3);
/** Colour of the open water at a height of the picture. */
export const SEA_AT = /* glsl */`
uniform vec3 uSea[4]; uniform vec2 uWater;
vec3 seaAt(float y) {
  float t = clamp((y - uWater.x) / (uWater.y - uWater.x), 0.0, 1.0);
  return t < 0.42 ? mix(uSea[0], uSea[1], t / 0.42) : t < 0.80 ? mix(uSea[1], uSea[2], (t - 0.42) / 0.38) : mix(uSea[2], uSea[3], (t - 0.80) / 0.20);
}
`;
const HAZE_FROM = 54, HAZE_LONG = 19;
const VARYING = 'varying vec4 vWorld; varying vec4 vHaze; varying vec3 vTint;\n';
const UNDER = /* glsl */`
  vWorld = vec4(at, facing.y);
  float high = clamp((at.y - ${f(FLOOR)}) / ${f(SURFACE - FLOOR)}, 0.0, 1.0);
  vTint = high < 0.55 ? mix(uTintDeep, uTintMid, high / 0.55) : mix(uTintMid, vec3(1.0), (high - 0.55) / 0.45);
  vHaze = vec4(seaAt(gl_Position.y / gl_Position.w), 1.0 - exp(-max(0.0, -mvPosition.z - ${f(HAZE_FROM)}) / ${f(HAZE_LONG)}));
`;
const NET = /* glsl */`
uniform float uNet;
/** The bright lines that waves draw on the ground. */
float lightNet(vec2 p, float t) {
  p += 0.42 * vec2(sin(p.y * 1.3 + t * 0.9), cos(p.x * 1.15 - t * 0.7));
  float a = abs(sin(p.x * 1.25 + sin(p.y * 0.95 + t * 0.5))), b = abs(sin(p.y * 1.35 + sin(p.x * 1.1 - t * 0.6)));
  float line = 1.0 - min(a, b);
  line *= line; line *= line;
  return line * line;
}
`;
const WET = /* glsl */`
  bool wet = vWorld.y < ${f(SURFACE)};
  if (wet) {
    float fades = exp((vWorld.y - ${f(SURFACE)}) / 13.0) * uNet * clamp(vWorld.w, 0.0, 1.0);
    if (fades > 0.02) diffuseColor.rgb *= 1.0 + fades * lightNet(vWorld.xz, uTime);
    diffuseColor.rgb *= mix(vTint, vec3(1.0), min(1.0, glow));
  }
`;
const CLOUDY = 0.62;
const HAZE = `if (wet) outgoingLight = mix(outgoingLight, vHaze.rgb, max(vHaze.a * (1.0 - 0.45 * min(1.0, glow + own.r)), ${f(CLOUDY)} * uStirred));`;

const surface = createSurface<Shared>({
  world: 'dive', lamps: LAMP_COUNT, light: UNDER, color: WET, last: HAZE,
  vertexTop: `uniform vec3 uTintDeep, uTintMid; uniform float uGrowth;\n${VARYING}${SEA_AT}`,
  fragmentTop: `uniform vec3 uStorey; uniform float uGrowth, uArcade, uStirred;\n${VARYING}${NOISE}${NET}`,
});
export const seaMaterial = (shared: Shared, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial => surface.material(shared, dress, options);
export const seaShadow = (shared: Shared, dress: Dress): Material => surface.shadow(shared, dress);
export { glsl, type Dress } from '../../render/shine.ts';
