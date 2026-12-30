// Arcs of fire on the edge of the old star. Each rises, stands and falls back in
// about fourteen seconds, and the next one rises somewhere else.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { sizeNow, type Sight } from './heaven.ts';
import { tell, type Shared } from './materials.ts';
import { LIGHTS } from './night.ts';

const MOST = 13, STEPS = 30;
/** One ribbon per arc: along it x from 0 to 1, across it y from -1 to 1, and its number. */
function ribbons(): BufferGeometry {
  const at = new Float32Array(MOST * (STEPS + 1) * 2 * 3), index: number[] = [];
  for (let k = 0; k < MOST; k++) for (let i = 0; i <= STEPS; i++) for (let side = 0; side < 2; side++) {
    const point = (k * (STEPS + 1) + i) * 2 + side;
    at.set([i / STEPS, side * 2 - 1, k], point * 3);
    if (i < STEPS && side) index.push(point - 1, point + 1, point, point, point + 1, point + 2);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(at, 3)); g.setIndex(index);
  return g;
}
const VERTEX = /* glsl */`
uniform float uTime, uShape, uSize, uMany; uniform vec3 uRing;
varying float vAcross, vStrong, vAlong;
float hash(float n) { return fract(sin(n * 91.7 + 4.1) * 47453.5453); }
vec2 on(float x, float middle, float wide, float high, float lean) {
  float turn = x * 3.14159265, a = middle - wide * cos(turn) + lean * sin(turn), r = uSize * (0.985 + high * sin(turn));
  return uRing.xy + uRing.z * r * vec2(sin(a), cos(a));
}
void main() {
  float k = position.z, clock = uTime / (11.0 + 6.0 * hash(k)) + hash(k + 50.0), round_ = floor(clock), life = fract(clock), own = k * 13.0 + round_ * 7.0;
  float up = smoothstep(0.0, 0.35, life) * smoothstep(1.0, 0.70, life), middle = (k + hash(own) * 0.8) * 6.2831853 / ${MOST}.0 * 5.0, wide = mix(0.09, 0.26, hash(own + 1.0)), high = mix(0.07, 0.20, hash(own + 2.0)) * (0.35 + 0.65 * up), lean = 0.10 * (hash(own + 3.0) - 0.5);
  vec2 here = on(position.x, middle, wide, high, lean), way = normalize(on(position.x + 0.02, middle, wide, high, lean) - on(position.x - 0.02, middle, wide, high, lean));
  float thick = 0.034 * uRing.z * (1.45 - 0.85 * sin(position.x * 3.14159265)) * (0.5 + uSize);
  here += vec2(-way.y, way.x) * position.y * thick;
  vAcross = position.y; vAlong = position.x * wide * 40.0 + own; vStrong = up * clamp(uMany - k, 0.0, 1.0);
  gl_Position = vStrong > 0.0 ? vec4(here.x / uShape, here.y, 0.9998, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
const FRAGMENT = /* glsl */`
uniform vec3 uIn, uOut; uniform float uTime;
varying float vAcross, vStrong, vAlong;
void main() {
  float edge = 1.0 - vAcross * vAcross, core = exp(-vAcross * vAcross * 22.0), flow = 0.72 + 0.28 * sin(vAlong * 1.7 - uTime * 1.1);
  vec3 light = (mix(uIn, vec3(1.0, 0.92, 0.74), 0.35) * core * 1.1 + uOut * exp(-vAcross * vAcross * 4.0) * 0.55) * edge * vStrong * flow;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(light, 1.0)).rgb, 0.0);
}
`;
export function createFlames(shared: Shared) {
  const u = { uTime: shared.uTime, uShape: { value: 1 }, uSize: { value: 0 }, uMany: { value: 0 }, uRing: { value: new Vector3() }, uIn: { value: new Vector3() }, uOut: { value: new Vector3() } };
  const mesh = new Mesh(ribbons(), new ShaderMaterial({ ...LIGHTS, vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u }));
  mesh.frustumCulled = false; mesh.renderOrder = 11;
  return { mesh, update(life: Life, light: Light, sight: Sight, shape: number): void {
    u.uMany.value = light.flames; mesh.visible = light.flames > 0.01;
    u.uShape.value = shape; u.uSize.value = sizeNow(life); u.uRing.value.set(sight.x, sight.y, sight.r); tell(u.uIn, light.crownIn); tell(u.uOut, light.crownOut);
  } };
}
