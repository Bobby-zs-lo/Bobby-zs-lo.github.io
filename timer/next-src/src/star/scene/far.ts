// What lies around the ring: a slow sea of clouds, and needles of rock with
// small lit temples that lose themselves in the haze.
import { BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Model } from '../../render/glb.ts';
import { toGeometry } from '../../render/models.ts';
import { TILES } from '../../render/tiles.ts';
import type { Light } from '../light.ts';
import { RING_DEPTH } from '../views.ts';
import { HIDING, tell, type Hiding, type Shared } from './materials.ts';

const CLOUD_Y = -7.5, NEAR = 14, FAR = 330, EYE_Z = 9.6, ROWS = 120, COLS = 96;
const BEHIND = (-RING_DEPTH).toFixed(1);
const LIT = /* glsl */`
uniform vec3 uKey, uAmbient, uWay;
/** The star stands behind everything: it lights the heads of the clouds, and the edges of the rocks. */
vec3 light(vec3 n, float wrap) { return uAmbient * (0.72 + 0.28 * n.y) + uKey * max(0.0, (dot(n, uWay) + wrap) / (1.0 + wrap)); }
`;
const CLOUD_VERTEX = /* glsl */`
uniform float uTime, uWide;
varying vec3 vAt; varying vec3 vFacing; varying float vFar; varying vec3 vSeen;
${TILES}${HIDING}
float heap(vec2 p) { return mix(textureLod(uTiles, (p * 0.085 + vec2(uTime * 0.012, 0.0)) / 8.0, 1.0).a, textureLod(uTiles, (p * 0.060 + vec2(31.0 - uTime * 0.007, uTime * 0.004)) / 8.0, 1.0).a, 0.38); }
void main() {
  float d = ${NEAR.toFixed(1)} * pow(${(FAR / NEAR).toFixed(4)}, position.y), step_ = 0.4 + d * 0.012, high = 6.0 * clamp(d / 40.0, 0.55, 2.6);
  vec2 p = vec2(position.x * (8.0 + d * uWide), ${EYE_Z.toFixed(1)} - d);
  float h = heap(p);
  vFacing = normalize(vec3((h - heap(p + vec2(step_, 0.0))) * high, step_, (h - heap(p + vec2(0.0, step_))) * high));
  vAt = vec3(p.x, ${CLOUD_Y.toFixed(1)} + (h - 0.45) * high, p.y); vFar = pow(clamp((d - 46.0) / 230.0, 0.0, 1.0), 0.9);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); vSeen = vec3(fromRing(gl_Position) * gl_Position.w, gl_Position.w);
}
`;
const CLOUD = /* glsl */`
uniform float uTime; uniform vec3 uPale, uDeep, uHaze;
varying vec3 vAt; varying vec3 vFacing; varying float vFar; varying vec3 vSeen; uniform float uStarSize;
${TILES}${LIT}
void main() {
  if (vAt.z < ${BEHIND} && length(vSeen.xy / vSeen.z) < uStarSize) discard;
  float heap = mix(tile(vAt.xz * 0.085 + vec2(uTime * 0.012, 0.0)).a, tile(vAt.xz * 0.060 + vec2(31.0 - uTime * 0.007, uTime * 0.004)).a, 0.38), d = max(4.0, ${EYE_Z.toFixed(1)} - vAt.z);
  // seen this flat, puffs would become streaks: their depth is measured as the eye sees it
  vec2 puff = vec2(vAt.x * 0.21 + uTime * 0.02, -log(d) * 3.4 + vAt.y * 0.10); float fluff = tile(puff).a, soft = tile(puff * 0.5 + 3.0).b;
  vec2 slope = fluff - vec2(tile(puff + vec2(0.09, 0.0)).a, tile(puff + vec2(0.0, 0.09)).a);
  vec3 n = normalize(vFacing + vec3(slope.x * 1.6, 0.30 + slope.y * 2.2, -slope.y * 1.2) * (1.0 - vFar));
  vec3 c = mix(uDeep, uPale, smoothstep(0.0, 1.0, (heap - 0.10) * 1.55 + (fluff - 0.35) * 0.80 + (soft - 0.5) * 0.5)) * light(n, 0.45) * (1.0 + slope.y * 1.1);
  c += uPale * uKey * 0.20 * smoothstep(0.42, 0.85, heap + (fluff - 0.4) * 0.35);                  // light shines through the round heads
  gl_FragColor = vec4(mix(c, uHaze, vFar), 1.0);
  #include <colorspace_fragment>
}
`;
const ROCK_VERTEX = /* glsl */`
attribute vec4 color;
varying vec4 vColor; varying vec3 vAt, vFacing; varying vec3 vSeen; varying vec2 vKind;     // how far it is lost in the haze, and whether it keeps its own colour
${HIDING}
void main() { vColor = color; vKind = uv; vAt = (modelMatrix * vec4(position, 1.0)).xyz; vFacing = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); vSeen = vec3(fromRing(gl_Position) * gl_Position.w, gl_Position.w); }
`;
const ROCK = /* glsl */`
uniform vec3 uSpire, uHaze; uniform float uTime;
varying vec4 vColor; varying vec3 vAt, vFacing, vSeen; varying vec2 vKind; uniform float uStarSize;
${LIT}
void main() {
  if (vAt.z < ${BEHIND} && length(vSeen.xy / vSeen.z) < uStarSize) discard;
  vec3 own = vKind.y > 0.5 ? vColor.rgb : uSpire * vColor.r, c = own * light(normalize(vFacing), 0.30) * (vKind.y > 0.5 ? 1.0 : 1.25);
  if (vColor.a > 0.5) c = vColor.rgb * (1.25 + 0.10 * sin(uTime * 1.7 + vAt.x));
  float lost = max(vKind.x * (vColor.a > 0.5 ? 0.35 : 1.0), 0.75 * smoothstep(-2.5, -9.0, vAt.y));
  gl_FragColor = vec4(mix(c, uHaze, lost), 1.0);
  #include <colorspace_fragment>
}
`;
function cloudSheet(): BufferGeometry {
  const at = new Float32Array(ROWS * COLS * 3), index: number[] = [];
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < COLS; j++) {
    at.set([j / (COLS - 1) * 2 - 1, i / (ROWS - 1), 0], (i * COLS + j) * 3);
    if (i < ROWS - 1 && j < COLS - 1) { const a = i * COLS + j; index.push(a, a + 1, a + COLS + 1, a, a + COLS + 1, a + COLS); }
  }
  const sheet = new BufferGeometry();
  sheet.setAttribute('position', new BufferAttribute(at, 3)); sheet.setIndex(index);
  return sheet;
}
export function createFar(models: ReadonlyMap<string, Model>, shared: Shared, hiding: Hiding) {
  const vec = (): { value: Vector3 } => ({ value: new Vector3() }), group = new Group();
  const u = { ...hiding, uTime: shared.uTime, uTiles: shared.uTiles, uKey: vec(), uAmbient: vec(), uWay: vec(), uPale: vec(), uDeep: vec(), uHaze: vec(), uSpire: vec(), uWide: { value: 1 } };
  const rock = new ShaderMaterial({ vertexShader: ROCK_VERTEX, fragmentShader: ROCK, uniforms: u }), clouds = new Mesh(cloudSheet(), new ShaderMaterial({ vertexShader: CLOUD_VERTEX, fragmentShader: CLOUD, uniforms: u }));
  const rocks = (name: string): Mesh => new Mesh(toGeometry(models.get(name)!), rock), few = rocks('needles'), many = rocks('needles-wide');
  clouds.frustumCulled = false;
  group.add(clouds, few, many);
  return {
    group,
    update(light: Light, tall: boolean, halfWidth: number): void {
      few.visible = tall; many.visible = !tall;
      const strong = light.keyStrength * 0.27, soft = light.ambientStrength * 1.05;
      u.uKey.value.set(...light.key).multiplyScalar(strong); u.uAmbient.value.set(...light.ambient).multiplyScalar(soft); u.uWay.value.set(...light.keyFrom);
      tell(u.uPale, light.cloud); tell(u.uDeep, light.deep); tell(u.uHaze, light.haze); tell(u.uSpire, light.spire); u.uWide.value = halfWidth * 1.3 + 0.08;
    },
  };
}
