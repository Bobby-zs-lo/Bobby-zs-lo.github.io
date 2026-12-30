// What all materials of the hall share: the lamps of this moment, the pictures, the haze,
// and the last step from light to a colour on the screen.
import { Color, Vector2, Vector3, Vector4, type Texture } from 'three';
import { TILES as NOISE_TILES } from '../../render/tiles.ts';
import { CANDLE_FROM, LAMP, STEP, TILES, WINDOW } from '../place.ts';

export interface Pictures {
  /** All windows in one sheet, the doors, and which way every point of the doors looks. */
  readonly glass: Texture;
  readonly door: Texture;
  readonly doorForm: Texture;
}
export function createShared(pictures: Pictures, noise: Texture) {
  return {
    uGlass: { value: pictures.glass }, uTiles: { value: noise },
    uTime: { value: 0 },
    /** Colour times strength of the chandelier, the windows, the moon, the candles. */
    uLamps: { value: [new Vector3(), new Vector3(), new Vector3(), new Vector3()] },
    /** The same outside: bowls of fire, what comes through the doors, the moon, the round window. */
    uFires: { value: [new Vector3(), new Vector3(), new Vector3(), new Vector3()] },
    /** How far the candles have caught fire, in metres from the doors. */
    uCaught: { value: 0 },
    /** How bright the sun of the chandelier is, 0 to 1. */
    uSun: { value: 0 },
    /** Colour, and how thick it is per metre. */
    uHaze: { value: new Vector4() },
    /** Where the visitor stands, and how dark the shadow is. */
    uStands: { value: new Vector3() },
    uGold: { value: new Color(1, 0.72, 0.3) },
    uSheet: { value: new Vector2(1 / TILES[0], 1 / TILES[1]) },
  };
}
export type Shared = ReturnType<typeof createShared>;

const f = (n: number): string => n.toFixed(5);
export const COMMON = /* glsl */`
#define STEP ${f(STEP)}
uniform sampler2D uGlass; uniform float uTime, uCaught, uSun; uniform vec3 uLamps[4], uFires[4]; uniform vec4 uHaze; uniform vec2 uSheet; uniform vec3 uGold;
${NOISE_TILES}
/** Have the candles at this place caught fire? */
float caught(vec2 at) { return smoothstep(0.0, 2.5, uCaught - distance(at, vec2(${f(CANDLE_FROM[0])}, ${f(CANDLE_FROM[1])}))); }
/** A place in one window of the sheet; in: 0 to 1 from its lower left corner. */
vec2 onSheet(float window, vec2 p) { return vec2(mod(window, ${f(TILES[0])}) + p.x, ${f(TILES[1])} - 1.0 - floor(window / ${f(TILES[0])}) + p.y) * uSheet; }
/** The colour that falls from a window near a height: the picture, very blurred. */
vec3 tintOf(float window, float across, float y) { return textureLod(uGlass, onSheet(window, clamp(vec2(across / ${f(WINDOW.wide)} + 0.5, (y - ${f(WINDOW.sill)}) / ${f(WINDOW.high)}), 0.24, 0.80)), 5.6).rgb; }
`;
/** The same for the colour of a point: this part of a shader also knows the way to the screen. */
export const PAINT = /* glsl */`${COMMON}
vec3 filmed(vec3 c) { c *= 0.92; return clamp(c * (2.35 * c + 0.05) / (c * (2.30 * c + 0.62) + 0.13), 0.0, 1.0); }
/** Haze by distance, then the curve of a film, then the screen. */
vec4 seen(vec3 c, float far) { c = mix(c, uHaze.rgb, 1.0 - exp(-far * uHaze.a)); return vec4(sRGBTransferOETF(vec4(filmed(c), 1.0)).rgb, 1.0); }
`;
/** What polished things mirror. Not the hall itself, but where its lights are: that is what the eye looks for. */
export const MIRRORED = /* glsl */`
vec3 mirrored(vec3 at, vec3 r, vec3 tint) {
  float up = r.y, bay = atan(r.x, -r.z) / STEP, off = abs(fract(bay + 0.5) - 0.5), lit = caught(at.xz);
  vec3 c = mix(vec3(0.030, 0.024, 0.050), vec3(0.085, 0.070, 0.130), smoothstep(-0.6, 0.7, up)) + uLamps[0] * (0.10 + 0.42 * smoothstep(0.1, 1.0, up));
  c += tint * uLamps[1] * 1.5 * smoothstep(0.30, 0.20, off) * smoothstep(-0.12, 0.02, up) * smoothstep(0.62, 0.45, up);
  c += uLamps[2] * 0.9 * smoothstep(0.24, 0.16, off) * smoothstep(0.55, 0.66, up) * smoothstep(0.92, 0.80, up);
  vec3 to = normalize(vec3(${f(LAMP[0])}, ${f(LAMP[1])}, ${f(LAMP[2])}) - at); float near = max(dot(r, to), 0.0);
  c += uLamps[0] * (2.2 * pow(near, 12.0) + 11.0 * pow(near, 160.0));
  c += uLamps[3] * lit * 1.6 * pow(max(0.0, 1.0 - abs(up + 0.02) * 3.4), 3.0) * (0.35 + 0.65 * smoothstep(0.30, 0.42, off));
  return c;
}
vec3 mirroredOutside(vec3 at, vec3 r) {
  vec3 c = mix(vec3(0.020, 0.022, 0.060), vec3(0.075, 0.105, 0.30), smoothstep(-0.5, 0.8, r.y)) * 1.2;
  for (int i = 0; i < 2; i++) { vec3 to = normalize(vec3(i == 0 ? -5.1 : 5.1, 1.2, 24.6) - at); float near = max(dot(r, to), 0.0); c += uFires[0] * (0.35 * pow(near, 5.0) + 2.4 * pow(near, 50.0)); }
  c += uFires[2] * (0.5 * pow(max(dot(r, normalize(vec3(-0.55, 0.72, 0.50))), 0.0), 10.0) + 3.0 * pow(max(dot(r, normalize(vec3(-0.55, 0.72, 0.50))), 0.0), 120.0));
  return c + uFires[1] * 0.7 * smoothstep(0.35, 0.95, -r.z) * smoothstep(-0.4, 0.1, r.y);
}
`;
