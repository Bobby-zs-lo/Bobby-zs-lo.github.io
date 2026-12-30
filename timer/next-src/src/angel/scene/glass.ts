// Ice that light shines through: what the great crystal, its pieces and the
// spikes of the cage have in common. It is laid over the picture in two layers,
// first the sides that look away from us, then the ones that look at us.
import { BackSide, CustomBlending, FrontSide, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, type BufferGeometry, type IUniform } from 'three';
import { TILES } from '../../render/tiles.ts';
import type { Light } from '../light.ts';
import { DIM, tell, type Shared } from './materials.ts';

/** A vertex shader sets these: place and direction in the world; how far a point is from the rim of its side (0 on it), how brightly the side shines and 1 for old skin; golden light, rim light, how much is seen, and a number of its own. */
export const GLASS_OUT = 'varying vec3 vAt, vLooks, vSide; varying vec4 vHow;\n';
const FRAGMENT = /* glsl */`
uniform vec3 uTint, uGlowColor, uAbove, uLow, uSunFrom, uSunLight, uGoldLight; uniform float uPower, uMilk, uTime, uFace, uNight;
varying vec3 vAt, vLooks, vSide; varying vec4 vHow;
CUT_TOP
${TILES}${DIM}
vec3 shown(vec3 c) { return sRGBTransferOETF(vec4(dimmed(clamp(c, 0.0, 1.0)), 1.0)).rgb; }
void main() {
  CUT
  vec3 n = normalize(vLooks) * uFace, eye = normalize(cameraPosition - vAt); float facing = abs(dot(n, eye)), edge = pow(1.0 - facing, 1.7);
  float px = fwidth(vSide.x) + 0.0001, rim = smoothstep(px * 1.25, px * 0.25, vSide.x), soft_ = exp(-vSide.x / (px * 5.0 + 0.02));
  // fine planes and bubbles deep in the ice, seen through the side
  vec3 in_ = vAt - eye * 0.55; vec2 deep = vec2(in_.x + in_.z * 0.6, in_.y * 0.55 + in_.z * 0.3); vec4 grain = tile(deep * 1.1 + vHow.w * 3.0);
  float veins = smoothstep(0.40, 0.75, grain.g) * 0.5 + smoothstep(0.52, 0.78, grain.b) * 0.35;
  vec3 back = reflect(-eye, n), sky = mix(uLow, uAbove, smoothstep(-0.15, 0.75, back.y)); float spot = pow(max(0.0, dot(back, uSunFrom)), 42.0), wide = pow(max(0.0, dot(back, uSunFrom)), 5.0);
  float lit = vSide.y;
  // the ice itself: a colour that covers a little of what is behind, so that many layers grow deep and never white
  vec3 rich = pow(uGlowColor, vec3(1.7)), body = rich * (0.16 + 0.10 * uPower + (0.10 + uPower) * (1.50 * lit * lit + 0.70 * veins)) + sky * 0.06 + uTint * uSunLight * 0.05 * lit;
  body *= 1.0 - 0.62 * uNight;                      // the ice steps back behind the figure in moonlight
  float cover = clamp(0.24 + (0.10 + uMilk) * (0.10 + 0.55 * lit * lit + 0.42 * veins) + 0.26 * edge, 0.0, 0.80) * (uFace > 0.0 ? 1.0 : 0.75);
  cover = clamp(cover + rim * 0.10, 0.0, 0.9) * (1.0 - 0.45 * uNight);
  // what it throws back: the sky at its edges, the sun, and light in every rim. Colours are brightened before they are made faint, or they would all turn white.
  float faces = uFace > 0.0 ? 1.0 : 0.4; vec3 pale = mix(rich, vec3(1.0), 0.30);
  vec3 c = shown(body) * cover + shown(sky) * edge * 0.13 * faces + shown(uTint * uSunLight) * (0.05 * wide + spot * (0.16 + 0.22 * veins + 0.16 * soft_)) * faces;   // a flat side mirrors the sun all at once: only a gleam, or it would look like paper
  c += shown(pale) * (rim * (0.13 + 0.24 * vSide.z) + soft_ * 0.05) * vHow.y * (0.4 + 0.6 * faces) * (1.0 - 0.35 * uNight);
  c += shown(uGoldLight) * vHow.x * (rim * 0.95 + soft_ * 0.30 + 0.07 + 0.22 * veins);
  c += CUT_GLOW;
  // what shines adds its light, and what is milky covers what is behind
  gl_FragColor = vec4(min(c, vec3(1.0)), cover) * vHow.z;
}
`;
export interface GlassCode { readonly vertex: string; readonly uniforms: Record<string, IUniform>; /** May throw points away, and give the rim of a cut its own light. */ readonly cutTop?: string; readonly cut?: string; readonly cutGlow?: string }
export function createGlass(shared: Shared, geometry: BufferGeometry, { vertex, uniforms, cutTop = '', cut = '', cutGlow = 'vec3(0.0)' }: GlassCode) {
  const vec = () => ({ value: new Vector3() }), u = { uTiles: shared.uTiles, uTime: shared.uTime, uDim: shared.uDim, uNight: shared.uNight, uTint: vec(), uGlowColor: vec(), uAbove: vec(), uLow: vec(), uSunFrom: vec(), uSunLight: vec(), uGoldLight: { value: new Vector3(1, 0.62, 0.20) }, uPower: { value: 0 }, uMilk: { value: 0 }, ...uniforms };
  const fragmentShader = FRAGMENT.replace('CUT_TOP', cutTop).replace('CUT\n', `${cut}\n`).replace('CUT_GLOW', cutGlow);
  const meshes = ([[BackSide, -1, 12], [FrontSide, 1, 13]] as const).map(([side, uFace, order]) => {
    const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: vertex, fragmentShader, uniforms: { ...u, uFace: { value: uFace } }, side, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }));
    mesh.frustumCulled = false; mesh.renderOrder = order;
    return mesh;
  });
  return {
    meshes,
    update(light: Light): void {
      tell(u.uTint, light.tint); tell(u.uGlowColor, light.glow); tell(u.uAbove, light.sky2); tell(u.uLow, light.sky0); tell(u.uSunLight, light.key, light.keyStrength * 0.34); u.uSunFrom.value.set(...light.keyFrom);
      u.uPower.value = light.power; u.uMilk.value = light.milk;
    },
  };
}
