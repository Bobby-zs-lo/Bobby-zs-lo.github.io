// The surface of everything that rides: fur, scales, lava, starlight, wood, cloth and
// hair. Hair is never a blade: every lock is cut into strands of their own length,
// which grow thinner towards their ends, and waves run through it from root to tip.
import { CustomBlending, DoubleSide, OneFactor, ZeroFactor, Vector4, type BufferGeometry, type Mesh } from 'three';
import { place } from '../../render/models.ts';
import { CHANCE } from '../../render/noise.ts';
import { SKIN_TOP } from '../../render/skin.ts';
import { TILES } from '../../render/tiles.ts';
import { riderMaterial, riderShadow, type Dress, type Shared } from './materials.ts';

/** Kinds of surface; numbers as in art/rider/skin.py. In uv.x also lies the place across a lock, in uv.y its number and the place along it. */
const KINDS = /* glsl */`
const float FUR = 1.0, SCALE = 2.0, LAVA = 3.0, STARS = 4.0, HAIR = 5.0, CLOTH = 6.0, FEATHER = 7.0, WOOD = 8.0, NEON = 9.0, FLAME = 10.0, STEAM = 11.0;
varying vec3 vLocal; varying float vKind, vAlong, vAcross, vLock;
bool isKind(float k) { return abs(vKind - k) < 0.4; }
`;
/** Waves that run from the root of a lock to its tip. In the calm it sinks a little and hardly moves; in the ride it streams. */
const WAVING = /* glsl */`
uniform float uWind, uSoft; uniform vec4 uTuck;
/** What wears a long cloth is a little slimmer below it, so that nothing comes through. */
vec3 tucked(vec3 p) { return isKind(FUR) ? p - normal * uTuck.x * smoothstep(-0.11, 0.11, p.z - uTuck.y) * smoothstep(0.11, -0.11, p.z - uTuck.z) * smoothstep(-0.13, 0.13, p.y - uTuck.w) : p; }
void told() {
  float x = uv.x * 12.0; vKind = floor(x + 0.5); vAcross = (x - vKind) / 0.3; vLock = floor(uv.y + 0.0004); vAlong = clamp(uv.y - vLock, 0.0, 1.0); vLocal = position;
}
vec3 waving(vec3 p) {
  if (vAlong <= 0.0 || isKind(FUR) || isKind(SCALE) || isKind(WOOD)) return p;
  float free = vAlong * vAlong * uSoft, a = p.z * 2.4 + vLock * 0.8, run = vAlong * 4.2;
  if (isKind(CLOTH)) { free *= 0.55; a = p.x * 5.0 + p.z * 4.0; run = vAlong * 3.0; }
  vec3 fast = vec3(0.075 * sin(a + run - uTime * 9.0) + 0.030 * sin(2.3 * a - run * 1.7 + uTime * 13.0), 0.070 * sin(a * 0.8 + run - uTime * 8.0 + 1.3), 0.030 * sin(run - uTime * 8.0 + a));
  vec3 calm = vec3(0.028 * sin(a + run * 0.7 - uTime * 1.7), -0.05 + 0.012 * sin(a + uTime * 1.3), 0.018 * sin(a * 0.7 - uTime * 1.1));
  return p + mix(calm, fast, uWind) * free;
}
`;
/** A leap: the old mount turns to starlight from the hooves up, and the new one forms out of the same light from the saddle down. */
const FORM = /* glsl */`
uniform float uForm, uHigh;
float formed(vec3 p) { return uForm * 1.10 - (0.58 * clamp(1.35 * tile(vec2(p.z, p.y) * 1.5 + p.x * 0.6).b - 0.17, 0.0, 1.0) + 0.42 * clamp(1.0 - p.y / uHigh, 0.0, 1.0)); }
`;
const STRANDS = /* glsl */`
uniform float uWool;
/** How much of this point is covered by hair; \`tone\` makes every strand a little lighter or darker. */
float strands(out float tone) {
  float x = (vAcross * 0.5 + 0.5) * mix(7.0, 13.0, uWool) + vLock * 97.0, k = floor(x), off = abs(fract(x) - 0.5), wide = fwidth(x), end = mix(0.80, 0.56, uWool) + mix(0.24, 0.48, uWool) * chance(vec2(k, 3.0)), room = (end - vAlong) * 4.6;
  tone = (chance(vec2(k, 7.0)) - 0.5) * (1.0 - smoothstep(0.6, 1.6, wide));
  return mix(clamp((room - off) / max(wide, 0.02) + 0.5, 0.0, 1.0), clamp(room * 2.0, 0.0, 1.0), smoothstep(0.35, 1.1, wide)) * smoothstep(0.0, 0.20, end - vAlong)      // it fades out: no end is a point
    * mix(1.0, smoothstep(0.0, 0.30, vAlong - 0.16 * chance(vec2(k, 11.0))), uWool);   // wool grows out of the coat: nobody sees where a lock begins
}
`;
const STARRY = /* glsl */`
uniform float uStarry;
/** A body of night sky: clouds of stars inside, bright along its outline. */
vec3 starry(vec3 p, float edge) {
  float mist = 0.62 * tile(p.zy * 2.1 + vec2(uTime * 0.03, 0.3)).b + 0.38 * tile(p.xy * 3.7 + p.z - uTime * 0.02).b; vec2 q = p.zy * 21.0 + p.x * 3.0, id = floor(q);
  vec3 c = mix(vec3(0.0075, 0.0093, 0.145), vec3(0.045, 0.045, 0.58), smoothstep(0.34, 0.50, mist)); c = mix(c, vec3(1.0, 0.25, 0.69), 0.85 * smoothstep(0.51, 0.70, mist));
  float far = length(fract(q) - 0.25 - 0.5 * vec2(chance(id), chance(id + 7.0))), star = smoothstep(0.20, 0.02, far) * step(0.80, chance(id + 3.0)) * (0.65 + 0.35 * sin(uTime * 2.0 + 40.0 * chance(id + 5.0)));
  return c + vec3(0.90, 0.96, 1.0) * star * 1.5 + mix(vec3(0.028, 0.20, 1.0) * 0.8, vec3(0.90, 0.97, 1.0), smoothstep(0.45, 0.95, edge)) * smoothstep(0.18, 0.95, edge);
}
`;
/** What burns in the cracks of the lion of lava. */
const LAVA_BODY = /* glsl */`
vec3 molten(vec3 p, out float crack) {
  vec2 q = p.zy * 4.4 + p.x * vec2(2.3, 1.7); float cell = tile(q + 0.8 * tile(q * 0.45).b).r, deep = 0.78 + 0.22 * sin(uTime * 2.4 + p.z * 3.0);
  crack = smoothstep(0.305, 0.225, cell); return mix(vec3(1.0, 0.085, 0.010), vec3(1.0, 0.50, 0.13), crack) * (crack * 1.25 + 0.13 * smoothstep(0.50, 0.28, cell)) * deep;
}
`;
const PAINT = /* glsl */`
{
  float form = formed(vLocal); if (form < 0.0) discard;
  float edge = pow(1.0 - saturate(abs(dot(normalize(vNormal), normalize(vViewPosition)))), 1.6), tone = 0.0, rim = 0.42, morph = uForm < 1.0 ? 1.0 : 0.0;
  bool starlight = isKind(STARS) || (uStarry > 0.5 && isKind(FUR));
  if (isKind(HAIR) || isKind(FEATHER) || isKind(FLAME) || isKind(STEAM) || (isKind(STARS) && vAlong > 0.0)) {
    float covered = strands(tone); if (covered < 0.06) discard;
    diffuseColor.a = covered; diffuseColor.rgb *= (0.82 + 0.36 * tile(vec2(vAcross * 1.3 + vLock * 0.37, vAlong * 0.22 + vLock * 0.61)).g) * (1.0 + 0.62 * tone) * mix(mix(0.50, 0.94, uWool), 1.04, smoothstep(0.0, 0.42, vAlong));          // dark at the roots, so that the locks have depth
    float sheen = exp(-pow((vAlong - 0.30 - 0.10 * sin(vLock * 2.0)) / 0.13, 2.0)) * (1.0 - abs(vAcross) * 0.6);
    diffuseColor.rgb *= 1.0 + 0.30 * sheen * (1.0 - 0.7 * uWool); own += uRim * diffuseColor.rgb * 0.22 * (0.4 + sheen); rim = 0.05;
  }
  if (isKind(FLAME)) { float lick = tile(vec2(vAcross * 0.5 + vLock * 3.0, vAlong * 2.2 - uTime * 2.2)).b; own += mix(mix(vec3(0.95, 0.10, 0.012), vec3(1.0, 0.36, 0.055), smoothstep(0.12, 0.72, vAlong)), vec3(1.0, 0.60, 0.17), smoothstep(0.66, 1.05, vAlong)) * (0.50 + 0.62 * lick) * (1.0 + 0.8 * tone) * mix(0.55, 1.0, smoothstep(0.0, 0.3, vAlong)); diffuseColor.rgb *= 0.12; glow = 0.0; }
  else if (isKind(STEAM)) { own += mix(vec3(1.0, 0.60, 0.28), vec3(0.85, 0.80, 0.86), smoothstep(0.0, 0.30, vAlong)) * 0.30; diffuseColor.a *= 1.0 - 0.75 * vAlong; }
  else if (isKind(LAVA)) { float crack; own += molten(vLocal, crack); diffuseColor.rgb *= 1.0 - crack; if (vColor.a > 0.5) own += diffuseColor.rgb * 0.6; }
  else if (starlight) { vec3 c = vAlong > 0.0 ? diffuseColor.rgb * (0.85 + 0.25 * sin(uTime * 2.2 - vAlong * 5.0 + vLock)) : starry(vLocal, edge); own += c; diffuseColor.rgb *= 0.12; glow = 0.0; gloss = 0.3; }
  else if (isKind(FUR)) diffuseColor.rgb *= 0.88 + 0.28 * tile(vec2(vLocal.z * 6.0 + vLocal.x * 3.0, vLocal.y * 2.4 + vLocal.z * 2.0)).b;
  else if (isKind(SCALE)) { float cell = tile(vLocal.zy * 9.0 + vLocal.x * 4.0).r; diffuseColor.rgb *= 0.62 + 0.62 * cell; gloss *= 0.5 + cell; }
  else if (isKind(WOOD)) { float grain = tile(vec2(vLocal.z * 1.6 + 0.4 * sin(vLocal.y * 5.0), vLocal.y * 9.0 + vLocal.x * 6.0)).b; diffuseColor.rgb *= 0.72 + 0.55 * grain; gloss *= 0.7 + 0.5 * grain; }
  else if (isKind(CLOTH)) diffuseColor.rgb *= 0.92 + 0.14 * tile(vLocal.zy * 14.0 + vLocal.x * 9.0).b;
  else if (isKind(NEON)) own += diffuseColor.rgb * (0.45 + 0.20 * sin(uTime * 3.0 + vLocal.y * 9.0));
  own += rimmed() * (starlight ? 0.0 : rim);
  if (morph > 0.0) { float line = exp(-form / 0.035), all = 4.0 * uForm * (1.0 - uForm); own += vec3(0.62, 0.86, 1.0) * (line * 2.2 + all * (0.16 + 0.85 * edge)); diffuseColor.rgb *= 1.0 - 0.55 * all; }
}
`;
const HOLES = { top: `${TILES}${KINDS}${FORM}`, cut: 'if (formed(vLocal) < 0.0) discard; if (vAlong > 0.80 && !isKind(CLOTH)) discard;' };
const LOOK = {
  vertexTop: `${SKIN_TOP}${KINDS}${WAVING}`, normal: 'told(); objectNormal = normalize(skinned(objectNormal, 0.0));', shape: 'told(); transformed = skinned(waving(tucked(transformed)), 1.0);',
  fragmentTop: `${KINDS}${CHANCE}${FORM}${STRANDS}${STARRY}${LAVA_BODY}`, color: PAINT, bend: 'if (vAlong > 0.0 && !gl_FrontFacing) normal = -normal;', holes: HOLES,
} as const;
/** Strands have soft edges without being sorted: the picture is drawn with several samples per point, and a strand covers some of them. */
const SOFT = { alphaToCoverage: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: ZeroFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor } as const;

export type Tuck = readonly [by: number, from: number, to: number, above: number];
export interface BodyUniforms {
  /** 1 whole, 0 gone. */ readonly uForm: { value: number }; /** Height of the model, for the way in which it dissolves. */ readonly uHigh: { value: number };
  /** 0 calm air, 1 full ride. */ readonly uWind: { value: number }; /** How freely its hair moves. */ readonly uSoft: { value: number };
  /** Slimmer by so much below its cloth: between two places along the body, and above a height. */ readonly uTuck: { value: Vector4 };
  /** 1: its fur is a night sky. */ readonly uStarry: { value: number }; /** 1: its hair is wool and grows all over its coat. */ readonly uWool: { value: number };
}
export const bodyUniforms = ({ high, soft = 1, tuck = [0, 0, 0, 0], isStarry = false, wool = 0 }: { readonly high: number; readonly soft?: number; readonly tuck?: Tuck; readonly isStarry?: boolean; /** 1 wool, 0 a mane: how softly locks grow out of the coat. */ readonly wool?: number }): BodyUniforms => ({ uForm: { value: 1 }, uHigh: { value: high }, uWind: { value: 0 }, uSoft: { value: soft }, uTuck: { value: new Vector4(...tuck) }, uStarry: { value: isStarry ? 1 : 0 }, uWool: { value: wool } });
export function placeBody(geometry: BufferGeometry, shared: Shared, uniforms: BodyUniforms, uBones: { readonly value: Float32Array }): Mesh {
  const dress: Dress = { name: 'body', ...LOOK, uniforms: { ...uniforms, uBones } }, mesh = place(geometry, riderMaterial(shared, dress, { side: DoubleSide, ...SOFT }), { casts: true, receives: true, shape: riderShadow(shared, dress) });
  mesh.frustumCulled = false;
  return mesh;
}
