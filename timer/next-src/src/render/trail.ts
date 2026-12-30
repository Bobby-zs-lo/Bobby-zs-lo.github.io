// The light that the blade leaves in the air: a ribbon through the places where
// it really was a moment ago.
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial, Vector3 } from 'three';
import { lerp } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { mix3 } from '../core/place.ts';
import type { Rgb } from './color.ts';
import { DEEP, OVER } from './over.ts';

const STEPS = 30, ACROSS = 4, ROWS = ACROSS + 1;
/** So long the light stays, and how far it reaches beyond the point of the blade. */
export const TRAIL_MS = 210;
/** `from`: which share of the blade leaves light, new and old; `most`: how bright it is. A long blade leaves a crescent that grows thin, or it would hide the picture. */
export interface TrailLook { readonly from: readonly [fresh: number, old: number]; readonly beyond: number; readonly most: number }
const BLADE: TrailLook = { from: [0.18, 0.18], beyond: 1.28, most: 1 };

const VERTEX = /* glsl */`
attribute vec3 aOn; varying vec3 vOn;
void main() { vOn = aOn; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }
`;
const FRAGMENT = /* glsl */`
uniform vec3 uHue; uniform float uDeep; varying vec3 vOn;
void main() {
  float t = 1.0 - vOn.x, s = vOn.y, streak = 0.70 + 0.30 * sin(s * 40.0) * sin(s * 17.0 + 1.0), edge = exp(-pow((s - 0.86) / 0.07, 2.0));
  float body = smoothstep(0.0, 0.55, s) * (1.0 - smoothstep(0.90, 1.0, s)) * pow(t, 1.5) * streak;
  vec3 hot = mix(uHue, vec3(1.0), 0.8) * edge * t * 0.9, c = uHue * body * 0.95 + hot + mix(uHue, vec3(1.0), 0.8) * smoothstep(0.80, 1.0, t) * body * 0.7;
  vec3 full = sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, deep = ${DEEP} * min(1.0, body * 1.3) + sRGBTransferOETF(vec4(min(hot, vec3(1.0)), 1.0)).rgb * smoothstep(0.35, 0.85, t);
  gl_FragColor = vec4(mix(full, deep, uDeep) * vOn.z, 1.0);
}
`;
export function createTrail({ from, beyond, most }: TrailLook = BLADE) {
  const geometry = new BufferGeometry(), at = new BufferAttribute(new Float32Array((STEPS + 1) * ROWS * 3), 3).setUsage(DynamicDrawUsage), on = new BufferAttribute(new Float32Array((STEPS + 1) * ROWS * 3), 3).setUsage(DynamicDrawUsage), index: number[] = [];
  for (let i = 0; i < STEPS; i++) for (let j = 0; j < ACROSS; j++) { const p = i * ROWS + j, q = p + ROWS; index.push(p, q, q + 1, p, q + 1, p + 1); }
  geometry.setAttribute('position', at); geometry.setAttribute('aOn', on); geometry.setIndex(index);
  const uHue = { value: new Vector3() }, uDeep = { value: 0 }, mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { uHue, uDeep }, side: DoubleSide, ...OVER }));
  mesh.frustumCulled = false; mesh.renderOrder = 17;
  return {
    mesh,
    /** `swordAt` says where the blade was so many milliseconds ago, `strengthAt` how bright its light was then. `deep` 1 is dark blue light with a white edge. */
    update(swordAt: (agoMs: number) => readonly [root: Vec3, tip: Vec3], strengthAt: (agoMs: number) => number, hue: Rgb, deep: number): void {
      const powers = Array.from({ length: STEPS + 1 }, (_, i) => strengthAt(i / STEPS * TRAIL_MS) * most);
      mesh.visible = powers.some(p => p > 0.01);
      if (!mesh.visible) return;                 // most of the time: then nobody works out where the blade was
      uHue.value.set(...hue); uDeep.value = deep;
      for (let i = 0; i <= STEPS; i++) {
        const first = lerp(from[0], from[1], (i / STEPS) ** 0.6), [root, tip] = swordAt(i / STEPS * TRAIL_MS);
        for (let j = 0; j < ROWS; j++) { const s = j / ACROSS, k = i * ROWS + j; at.setXYZ(k, ...mix3(root, tip, first + (beyond - first) * s)); on.setXYZ(k, i / STEPS, s, powers[i]!); }
      }
      at.needsUpdate = on.needsUpdate = true;
    },
  };
}
