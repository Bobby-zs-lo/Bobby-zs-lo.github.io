// Fire of all kinds: the aura around the fighter, the breath of the giant, and
// the black sun it gathers for its last blow.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Vector3, type Blending, type BlendingDstFactor } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Rgb } from '../../render/color.ts';
import { TILES } from '../../render/tiles.ts';
import { OVER, type Shared } from './materials.ts';

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
/** A square that faces the eye; `uFoot` 1 lets it stand on its place, 0 hang around it. */
const FACING = /* glsl */`
uniform vec3 uAt; uniform vec2 uSize; uniform float uFoot; varying vec2 vP;
void main() {
  vP = position.xy; vec4 seen = viewMatrix * vec4(uAt, 1.0); vec3 up = uFoot > 0.5 ? normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz) : vec3(0.0, 1.0, 0.0);
  seen.xyz += vec3(1.0, 0.0, 0.0) * position.x * uSize.x + up * (position.y + uFoot) * uSize.y; gl_Position = projectionMatrix * seen;
}
`;
interface Look { readonly fragment: string; readonly foot: number; readonly order: number; readonly blending: { blending: Blending; blendSrc: typeof OneFactor; blendDst: BlendingDstFactor } }
function createFacing(shared: Shared, { fragment, foot, order, blending }: Look) {
  const geometry = new BufferGeometry(); geometry.setAttribute('position', new BufferAttribute(QUAD, 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const uniforms = { uTiles: shared.uTiles, uTime: shared.uTime, uAt: { value: new Vector3() }, uSize: { value: [1, 1] }, uFoot: { value: foot }, uHue: { value: new Vector3() }, uPower: { value: 0 } };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: FACING, fragmentShader: `${TILES}uniform float uTime, uPower; uniform vec3 uHue; varying vec2 vP;\n${fragment}`, uniforms, transparent: true, depthWrite: false, ...blending }));
  mesh.frustumCulled = false; mesh.renderOrder = order; mesh.visible = false;
  return {
    mesh,
    show(at: Vec3, wide: number, high: number, hue: Rgb, power: number): void {
      mesh.visible = power > 0.01;
      uniforms.uAt.value.set(...at); uniforms.uSize.value = [wide, high]; uniforms.uHue.value.set(...hue); uniforms.uPower.value = power;
    },
  };
}
/** Tongues of light that rise and tear off. */
const AURA = /* glsl */`
void main() {
  float x = vP.x, h = vP.y * 0.5 + 0.5, bend = tile(vec2(x * 1.2 + 3.0, h * 1.0 - uTime * 0.7)).b - 0.5;
  float lick = tile(vec2(x * 3.4 + bend * 1.2, h * 1.1 - uTime * 1.0)).a, thin = tile(vec2(x * 7.0 + bend, h * 1.2 - uTime * 1.3 + 5.0)).g;
  float wide = 0.62 * (1.0 - 0.72 * pow(h, 1.25)) + bend * 0.30 * h, side = 1.0 - smoothstep(wide * 0.45, wide, abs(x)), body = side * smoothstep(h * 0.95 - 0.10, h * 0.95 + 0.42, lick + 0.18 * side) * (1.0 - smoothstep(0.55, 1.0, h));
  float rim = smoothstep(0.15, 0.55, body) * (1.0 - smoothstep(0.55, 0.95, body));
  vec3 c = uHue * (body * 0.50 + rim * 0.45) + mix(uHue, vec3(1.0), 0.7) * (thin * body * 0.45 + 0.35 * pow(body, 3.0));
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * uPower * smoothstep(0.0, 0.05, h), 1.0);
}
`;
/** Darkness with a burning edge that swallows light. */
const BLACK_SUN = /* glsl */`
void main() {
  float r = length(vP) * 2.6, a = atan(vP.y, vP.x); vec2 turn = vec2(cos(a - uTime * 0.5 + r), sin(a - uTime * 0.5 + r));
  float fire = tile(turn * 1.3 + r * 0.6).a, thin = tile(turn * 2.2 - r * 0.9 + uTime * 0.2).g, disc = 1.0 - smoothstep(0.97, 1.01, r);
  float edge = exp(-abs(r - 1.03) * 16.0) * 1.5, glow_ = max(0.0, 1.0 - (r - 1.0) / 1.6), crown = step(1.0, r) * glow_ * glow_ * (0.25 + 1.15 * fire * fire + 1.2 * thin);
  vec3 c = vec3(1.0, 0.80, 0.55) * edge + uHue * crown;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * uPower * (1.0 - disc * 0.96), max(disc, 0.0) * min(1.0, uPower * 1.5));
}
`;
export const createAura = (shared: Shared) => createFacing(shared, { fragment: AURA, foot: 1, order: 13, blending: OVER });
export const createBlackSun = (shared: Shared) => createFacing(shared, { fragment: BLACK_SUN, foot: 0, order: 12, blending: { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } });

const BEAM_VERTEX = /* glsl */`
attribute vec4 aFrom, aTo; attribute vec3 aFire; varying vec3 vOn; varying vec3 vFire;
void main() {
  vFire = aFire; float s = position.x * 0.5 + 0.5; vec3 at = mix(aFrom.xyz, aTo.xyz, s), way = normalize(aTo.xyz - aFrom.xyz); float wide = mix(aFrom.w, aTo.w, s);
  vec3 side = normalize(cross(way, cameraPosition - at)); vOn = vec3(s, position.y, length(aTo.xyz - aFrom.xyz) * s);
  gl_Position = projectionMatrix * viewMatrix * vec4(at + side * position.y * wide, 1.0);
}
`;
const BEAM = /* glsl */`
${TILES}uniform float uTime; varying vec3 vOn; varying vec3 vFire;
void main() {
  float y = vOn.y, run = vOn.z * 0.05 - uTime * 2.4 + vFire.z, bend = tile(vec2(run * 0.4, y * 0.4 + vFire.z)).b - 0.5, lick = tile(vec2(run, y * 0.8 + bend)).a, thin = tile(vec2(run * 1.6, y * 2.2 + 3.0)).g;
  float edge = abs(y + bend * 0.12), body = 1.0 - smoothstep(0.40 + 0.08 * lick, 1.0, edge), hot = 1.0 - smoothstep(0.0, 0.50, edge + 0.05 * (0.5 - lick));
  vec3 c = mix(vec3(0.95, 0.10, 0.02), vec3(1.0, 0.22, 0.03), lick) * body + vec3(1.0, 0.72, 0.26) * hot * 0.9 + vec3(1.0, 0.5, 0.2) * thin * body * 0.10;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * vFire.x * smoothstep(0.0, 0.04, vOn.x) * (1.0 - smoothstep(1.0 - vFire.y, 1.0, vOn.x)), body * vFire.x * 0.92);
}
`;
/** Streams of fire from place to place. */
export function createBeams(shared: Shared, most = 8) {
  const geometry = new InstancedBufferGeometry(); geometry.setAttribute('position', new BufferAttribute(QUAD, 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const row = (name: string, size: number): InstancedBufferAttribute => { const a = new InstancedBufferAttribute(new Float32Array(most * size), size).setUsage(DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const from = row('aFrom', 4), to = row('aTo', 4), fire = row('aFire', 3);
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: BEAM_VERTEX, fragmentShader: BEAM, uniforms: { uTiles: shared.uTiles, uTime: shared.uTime }, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }));
  mesh.frustumCulled = false; mesh.renderOrder = 15;
  let count = 0;
  return {
    mesh,
    begin(): void { count = 0; },
    /** `fades` is the share of its length over which its end dissolves. */
    add(a: Vec3, aWide: number, b: Vec3, bWide: number, power: number, fades: number): void {
      if (count >= most || power <= 0.01) return;
      from.setXYZW(count, ...a, aWide); to.setXYZW(count, ...b, bWide); fire.setXYZ(count, power, Math.max(0.001, fades), count * 1.7); count++;
    },
    end(): void { geometry.instanceCount = count; mesh.visible = count > 0; from.needsUpdate = to.needsUpdate = fire.needsUpdate = count > 0; },
  };
}
