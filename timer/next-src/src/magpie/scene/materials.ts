// Silk that glows from within. Nothing here throws shadows: all light comes from
// the lanterns themselves, and the moon lays gold on every edge that looks at it.
import { DataTexture, DoubleSide, LinearFilter, RedFormat, RepeatWrapping, ShaderMaterial, Vector3, type IUniform } from 'three';
import { randomAt } from '../../core/rng.ts';
import type { Rgb } from '../../render/color.ts';
import { MOON } from '../views.ts';

const GRAIN = 128;
/** Random numbers that repeat; reading between them is what makes clouds and water soft. */
function createGrain(): DataTexture {
  const grain = new DataTexture(Uint8Array.from({ length: GRAIN * GRAIN }, (_, i) => Math.floor(randomAt(99, i) * 256)), GRAIN, GRAIN, RedFormat);
  grain.wrapS = grain.wrapT = RepeatWrapping; grain.magFilter = grain.minFilter = LinearFilter; grain.needsUpdate = true;
  return grain;
}
export const SOFT = /* glsl */`
uniform sampler2D uGrain;
float soft(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(uGrain, (i + f * f * (3.0 - 2.0 * f) + 0.5) / ${GRAIN}.0).r; }
`;
export const createShared = () => ({ uTime: { value: 0 }, uGlow: { value: 1 }, uMoonAt: { value: new Vector3(...MOON) }, uMoonlight: { value: new Vector3() }, uHaze: { value: new Vector3() }, uGrain: { value: createGrain() } });
export type Shared = ReturnType<typeof createShared>;
export const tell = (to: { readonly value: Vector3 }, c: Rgb): void => { to.value.set(c[0], c[1], c[2]); };

const VERTEX = (head: string, bend: string) => /* glsl */`
attribute vec4 color;
uniform float uTime;
varying vec3 vColor, vNormalAt, vAt, vLocal;
${head}
void main() {
  vec3 p = position, n = normal;
  vColor = color.rgb; vLocal = position;
  ${bend}
  mat4 at = modelMatrix;
  #ifdef USE_INSTANCING
    at = modelMatrix * instanceMatrix;
  #endif
  vec4 world = at * vec4(p, 1.0);
  vAt = world.xyz; vNormalAt = mat3(at) * n;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
/** `stain` may change `c`, the colour of the silk, before it glows. */
const FRAGMENT = (head: string, stain: string, bright: string, haze: string) => /* glsl */`
uniform float uTime, uGlow;
uniform vec3 uMoonAt, uMoonlight, uHaze;
varying vec3 vColor, vNormalAt, vAt, vLocal;
${SOFT}${head}
/** Threads of the silk: only near enough to be seen. */
float weave(vec2 p) {
  vec2 q = p * 88.0, wide = fwidth(q);
  float near = 1.0 - smoothstep(0.7, 2.2, max(wide.x, wide.y));
  return near <= 0.0 ? 1.0 : 1.0 + near * 0.07 * (sin(q.x) + sin(q.y)) * 0.5;
}
void main() {
  vec3 c = vColor, n = normalize(vNormalAt);
  if (n.z < 0.0) n = -n;
  ${stain}
  float own = dot(c, vec3(0.30, 0.59, 0.11));
  vec2 toMoon = normalize(uMoonAt.xy - vAt.xy + 0.001);
  float rim = 1.0 - n.z, gold = rim * sqrt(rim) * max(0.0, dot(n.xy, toMoon) * 1.2), sheen = pow(max(0.0, dot(n, vec3(-0.30, 0.52, 0.80))), 14.0);
  float lit = 0.74 + 0.30 * n.z + 0.17 * dot(n.xy, vec2(-0.35, 0.94));                             // brightest where the silk faces us, a little more from above
  c *= lit * weave(vLocal.xy) * ${bright};
  c += c * own * 0.42 * n.z * n.z;                                                                   // bright silk shines more than it is painted
  c += uMoonlight * gold * (0.10 + own) + sheen * (0.05 + own * 0.20);
  c *= uGlow * (0.965 + 0.07 * soft(vAt.xy * 0.35 + uTime * 0.35));
  c = mix(c, uHaze, smoothstep(-2.0, -9.0, vAt.z) * ${haze});
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}
`;
interface SilkOptions {
  readonly uniforms?: Readonly<Record<string, IUniform>>;
  /** Declarations for the vertex and the fragment shader. */
  readonly head?: string; readonly stainHead?: string;
  /** May move `p` and turn `n`. */
  readonly bend?: string;
  readonly stain?: string;
  /** Brightness, as an expression. */
  readonly bright?: string;
  /** How much of what is far away fades into the sky. */
  readonly haze?: number;
}
export function createSilk(shared: Shared, { uniforms = {}, head = '', stainHead = '', bend = '', stain = '', bright = '1.0', haze = 0.42 }: SilkOptions = {}): ShaderMaterial {
  return new ShaderMaterial({ vertexShader: VERTEX(head, bend), fragmentShader: FRAGMENT(stainHead, stain, bright, haze.toFixed(2)), uniforms: { ...shared, ...uniforms }, side: DoubleSide });
}

/** For clouds and paper lanterns: three colours that the scene gives. The model says where each of them goes. */
export const TINTS = 4;
export function createTinted(shared: Shared, tints: { readonly uLow: IUniform<Vector3[]>; readonly uHigh: IUniform<Vector3[]>; readonly uRim: IUniform<Vector3[]> }, look: Pick<SilkOptions, 'bright' | 'haze'> = {}): ShaderMaterial {
  return createSilk(shared, {
    ...look, uniforms: tints, bend: 'vTone = aTone;',
    head: 'attribute float aTone; varying float vTone;',
    stainHead: `varying float vTone; uniform vec3 uLow[${TINTS}], uHigh[${TINTS}], uRim[${TINTS}];`,
    stain: /* glsl */`
      int tone = int(vTone + 0.5);
      vec3 mask = vColor;
      c = mix(uLow[tone], uHigh[tone], mask.r) * mask.g;
      c = mix(c, uRim[tone] * 0.45, smoothstep(0.2, 0.45, mask.b));
      c = mix(c, uRim[tone], smoothstep(0.6, 0.95, mask.b));`,
  });
}
export const tints = () => { const row = () => ({ value: Array.from({ length: TINTS }, () => new Vector3()) }); return { uLow: row(), uHigh: row(), uRim: row() }; };
