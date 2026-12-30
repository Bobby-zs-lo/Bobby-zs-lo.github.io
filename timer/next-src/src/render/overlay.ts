// What a drawn fight adds on top of the picture: lines of speed that rush towards
// one place, and one short moment in which all is dark except the strike itself.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Rgb } from './color.ts';
import { CHANCE } from './noise.ts';

const VERTEX = 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }';
/** The lines stream outwards; none of them blinks. They stay weak at the top, behind the clock. */
const LINES = /* glsl */`
uniform vec3 uHue, uTo; uniform float uShape, uTime, uPower; varying vec2 vAt;
${CHANCE}
void main() {
  vec2 p = (vAt - uTo.xy) * vec2(uShape, 1.0); float r = length(p), a = (atan(p.y, p.x) / 6.28318 + 0.5) * 96.0, k = floor(a), one = chance(vec2(k, 1.0)), two = chance(vec2(k, 2.0));
  float inner = uTo.z * (0.80 + 0.9 * one), off = abs(fract(a) - 0.5) * 6.28318 / 96.0 * r, wide = (0.0015 + 0.0075 * two) * smoothstep(inner, inner + 0.9, r);
  float run = 0.55 + 0.45 * sin(r * 3.0 - uTime * 9.0 + one * 40.0), line = smoothstep(wide, wide * 0.4, off) * step(inner, r) * run * step(0.35, chance(vec2(k, 3.0)));
  gl_FragColor = vec4(sRGBTransferOETF(vec4(uHue, 1.0)).rgb * line * uPower * mix(1.0, 0.25, smoothstep(0.35, 0.75, vAt.y)), 1.0);
}
`;
const DARK = 'uniform float uPower; void main() { gl_FragColor = vec4(0.05, 0.03, 0.14, 0.86 * uPower); }';
export function createOverlay() {
  const geometry = (): BufferGeometry => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; }, common = { vertexShader: VERTEX, transparent: true, depthWrite: false, depthTest: false };
  const uniforms = { uHue: { value: new Vector3() }, uTo: { value: new Vector3() }, uShape: { value: 1 }, uTime: { value: 0 }, uPower: { value: 0 } }, uDark = { value: 0 };
  const lines = new Mesh(geometry(), new ShaderMaterial({ ...common, uniforms, fragmentShader: LINES, blending: AdditiveBlending }));
  const dark = new Mesh(geometry(), new ShaderMaterial({ ...common, uniforms: { uPower: uDark }, fragmentShader: DARK }));
  lines.frustumCulled = dark.frustumCulled = false; lines.renderOrder = 30; dark.renderOrder = 14;                 // before everything that a strike leaves in the air
  return {
    meshes: [lines, dark],
    /** `to` is the place in the picture that everything rushes to, and how much around it stays free. `darkness` 1 leaves only the strike itself bright. */
    update(to: readonly [x: number, y: number, free: number], hue: Rgb, power: number, darkness: number, seconds: number, shape: number): void {
      lines.visible = power > 0.01; dark.visible = darkness > 0.01;
      uniforms.uHue.value.set(...hue); uniforms.uTo.value.set(...to); uniforms.uPower.value = power; uniforms.uShape.value = shape; uniforms.uTime.value = seconds; uDark.value = darkness;
    },
  };
}
