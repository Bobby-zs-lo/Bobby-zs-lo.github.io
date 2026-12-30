// Whoever visits the hall: a hooded figure in wine red, seen from behind. Six poses with the same
// points are mixed for every picture, so that standing, pushing and walking flow into each other.
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Model } from '../../render/glb.ts';
import { TALL } from '../place.ts';
import { COMMON, MIRRORED, PAINT, type Shared } from './shared.ts';

const WALK = 4, METRES_PER_ROUND = 1.75;       // four poses make two steps
const POSES = ['visitor-stand', 'visitor-push', ...Array.from({ length: WALK }, (_, k) => `visitor-walk-${k}`)];

const VERTEX = /* glsl */`
attribute vec4 color; varying vec3 vAt, vNormal, vAlbedo; flat varying float vKind; varying float vHigh;
${COMMON}
void main() {
  vec3 p = position; float hang = clamp(0.75 - p.y, 0.0, 1.0); p.x += hang * hang * 0.012 * sin(uTime * 1.1 + p.z * 9.0); p.z += hang * hang * 0.010 * sin(uTime * 0.83 + p.x * 11.0);
  vAlbedo = color.rgb; vKind = floor(color.a * 255.0 + 0.5); vHigh = p.y; vNormal = mat3(modelMatrix) * normal; vAt = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`;
const FRAGMENT = /* glsl */`
uniform float uOutside, uFront, uShine, uGate; uniform vec3 uTowards;
varying vec3 vAt, vNormal, vAlbedo; flat varying float vKind; varying float vHigh;
${PAINT}${MIRRORED}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), n = normalize(vNormal); if (dot(n, v) < 0.0) n = -n;
  float far = length(away), edge = pow(1.0 - max(dot(n, v), 0.0), 3.0); vec3 tint = tintOf(uFront, 0.0, 6.0) * uShine, e, r = reflect(-v, n);
  // in the hall: the window in front, the chandelier above, the candles on both sides, and what the floor throws back
  vec3 lamp = normalize(vec3(0.0, 17.5, 0.0) - vAt), inside = uLamps[0] * (0.30 * max(dot(n, lamp), 0.0) + 0.05) + tint * uLamps[1] * (0.95 * max(dot(n, uTowards) * 0.8 + 0.2, 0.0) + 0.9 * edge + 0.05) + uLamps[2] * 0.10 * max(n.y, 0.0);
  inside += uLamps[3] * caught(vAt.xz) * (0.10 + 0.16 * abs(n.x)) + vec3(0.020, 0.018, 0.040);
  vec3 outside = uFires[2] * (0.60 * max(dot(n, normalize(vec3(-0.55, 0.72, 0.50))), 0.0) + 0.04) + uFires[1] * uGate * (1.0 * max(-n.z, 0.0) + 1.3 * edge);
  for (int i = 0; i < 2; i++) { vec3 to = vec3(i == 0 ? -5.1 : 5.1, 1.2, 24.6) - vAt; float d = length(to); outside += uFires[0] * max(dot(n, to / d), 0.0) * 30.0 / (d * d + 14.0); }
  e = mix(inside, outside, uOutside);
  vec3 c = vAlbedo * e * (0.86 + 0.28 * tile(vec2(vHigh * 30.0, atan(n.x, n.z) * 6.0)).b) + vAlbedo * edge * dot(e, vec3(0.2));
  if (vKind > 2.5 && vKind < 3.5) c = mix(mirrored(vAt, r, tint), mirroredOutside(vAt, r), uOutside) * vec3(1.0, 0.70, 0.29) * 0.8 + vec3(1.0, 0.68, 0.27) * e * 0.55;
  if (vKind > 8.5) c = vec3(0.001);
  gl_FragColor = seen(c * mix(0.62, 1.0, smoothstep(0.0, 0.5, vHigh)), far);
}
`;
export interface Stands { readonly x: number; readonly z: number; /** Which way they look; 0 is the first window. */ readonly yaw: number; readonly far: number; readonly walking: number; readonly pushing: number; readonly front: number; readonly shine: number; readonly outside: number; readonly gate: number }

export function createVisitor(models: ReadonlyMap<string, Model>, shared: Shared) {
  const poses = POSES.map(name => models.get(name)!), first = poses[0]!, points = first.position.length / 3;
  const geometry = new BufferGeometry(), position = new BufferAttribute(new Float32Array(points * 3), 3).setUsage(DynamicDrawUsage), normal = new BufferAttribute(new Float32Array(points * 3), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', position); geometry.setAttribute('normal', normal); geometry.setAttribute('color', new BufferAttribute(first.color, 4, true)); geometry.setIndex(new BufferAttribute(first.index, 1));
  const own = { uOutside: { value: 0 }, uFront: { value: 0 }, uShine: { value: 1 }, uGate: { value: 0 }, uTowards: { value: new Vector3(0, 0, -1) } };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...shared, ...own }, side: DoubleSide, transparent: true }));
  mesh.renderOrder = 16;                       // after the light in the doorway, which is in front of the doors but behind the visitor
  mesh.frustumCulled = false; mesh.scale.setScalar(TALL);
  let shown = '';
  /** The shares of the poses add up to 1. */
  function mix(shares: readonly number[]): void {
    const key = shares.map(s => s.toFixed(3)).join();
    if (key === shown) return;
    shown = key;
    const p = position.array, q = normal.array;
    p.fill(0); q.fill(0);
    shares.forEach((share, k) => {
      if (share < 0.0005) return;
      const { position: from, normal: way } = poses[k]!;
      for (let i = 0; i < points; i++) for (let c = 0; c < 3; c++) { p[i * 3 + c]! += from[i * 3 + c]! * share; q[i * 3 + c]! += way[i * 4 + c]! / 127 * share; }
    });
    position.needsUpdate = normal.needsUpdate = true;
  }
  return {
    mesh,
    update({ x, z, yaw, far, walking, pushing, front, shine, outside, gate }: Stands): void {
      const round = ((far / METRES_PER_ROUND) % 1 + 1) % 1 * WALK, k = Math.floor(round), t = (round - k) ** 2 * (3 - 2 * (round - k));
      mix([Math.max(0, 1 - walking - pushing), pushing, ...Array.from({ length: WALK }, (_, i) => walking * (i === k ? 1 - t : i === (k + 1) % WALK ? t : 0))]);
      mesh.position.set(x, 0, z); mesh.rotation.y = Math.PI - yaw;
      own.uOutside.value = outside; own.uFront.value = front; own.uShine.value = shine; own.uGate.value = gate;
      own.uTowards.value.set(Math.sin(yaw), 0.25, -Math.cos(yaw)).normalize();
      shared.uStands.value.set(x, z, 1);
    },
  };
}
