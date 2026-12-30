// The top of the sea from the cut to the horizon, with foam around everything
// that stands in it, the path of light under sun or moon, and the bright skin
// where the sea is cut open.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial, Vector3, Vector4 } from 'three';
import { NOISE } from '../../render/noise.ts';
import type { Light } from '../light.ts';
import { CUT, SURFACE, WAVES } from '../water.ts';

const COLS = 200, NEAR_ROWS = 46, FAR_ROWS = 30, NEAR = 16, FAR = 150;
const EDGE_COLS = 420, EDGE_ROWS = 8, SKIN_DEEP = 2.6;
const MOST_RINGS = 5;
/** Foam around something that stands in the water: x, z, radius, strength. */
export type FoamRing = readonly [x: number, z: number, radius: number, strength: number];

const f = (n: number): string => n.toFixed(3);
const WAVE = /* glsl */`
uniform float uTime, uChop;
float waveAt(float x, float z) {
  return uChop * (${WAVES.map(([kx, kz, speed, high, begin]) => `${f(high)} * sin(x * ${f(kx)} + z * ${f(kz)} + uTime * ${f(speed)} + ${f(begin)})`).join(' + ')});
}
`;
const PLANE_VERTEX = /* glsl */`${WAVE}
uniform float uReach;
varying vec3 vAt; varying vec4 vClip;
void main() {
  float d = position.y, x = position.x * (uReach + 0.8 * d), z = ${f(CUT)} - d;
  vAt = vec3(x, ${f(SURFACE)} + waveAt(x, z) * exp(-d / 60.0), z);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); vClip = gl_Position;
}
`;
const PLANE_FRAGMENT = /* glsl */`
uniform vec3 uNear, uFar, uGlitter, uFoam; uniform vec4 uRings[${MOST_RINGS}]; uniform float uTime; uniform vec3 uOrb;     // x in the picture, half width of the path, strength
varying vec3 vAt; varying vec4 vClip;
${NOISE}
void main() {
  float d = ${f(CUT)} - vAt.z, far = 1.0 / (1.0 + d * 0.06);
  vec3 c = mix(uNear, uFar, pow(min(1.0, d / 90.0), 0.6));
  vec2 p = vec2(vAt.x * 0.9, vAt.z * 2.4) * (0.35 + 0.65 * far);
  float ripple = soft(p + vec2(uTime * 0.25, uTime * 0.35)) * 0.6 + soft(p * 2.3 - vec2(uTime * 0.3, 0.0)) * 0.4;
  float near = 1.0 - smoothstep(60.0, ${f(FAR - 5)}, d);
  c *= mix(1.0, 0.90 + 0.30 * smoothstep(0.35, 0.75, ripple), near);
  float off = (vClip.x / vClip.w - uOrb.x) / (uOrb.y * (0.55 + 0.75 * far));
  float line = soft(vec2(vAt.x * 1.1 * (0.3 + far), vAt.z * 3.2 * (0.25 + far)) + vec2(uTime * 0.4, uTime * 1.1));
  c = mix(c, uGlitter, uOrb.z * near * exp(-off * off) * smoothstep(0.54, 0.70, line + 0.10 * exp(-off * off)));
  float foam = 0.0;
  for (int i = 0; i < ${MOST_RINGS}; i++) {
    vec4 ring = uRings[i];
    if (ring.w < 0.01) continue;
    vec2 way = vAt.xz - ring.xy; float r = length(way) / ring.z, a = atan(way.x, way.y);
    float torn = soft(vec2(a * 3.0 + 9.0, r * 5.0 - uTime * 0.5)) * 0.6 + soft(way * 3.2 + uTime * 0.3) * 0.4;
    foam = max(foam, ring.w * smoothstep(0.30, 0.42, torn * smoothstep(1.50, 1.00, r)));
  }
  gl_FragColor = vec4(mix(c, uFoam, min(1.0, foam)), 1.0);
  #include <colorspace_fragment>
}
`;
const EDGE_VERTEX = /* glsl */`${WAVE}
uniform float uReach;
varying float vDown; varying float vX;
void main() {
  float x = position.x * uReach; vX = x; vDown = position.y * ${f(SKIN_DEEP)};
  gl_Position = projectionMatrix * viewMatrix * vec4(x, ${f(SURFACE)} + waveAt(x, ${f(CUT)}) + 0.05 - vDown, ${f(CUT + 0.02)}, 1.0);
}
`;
const EDGE_FRAGMENT = /* glsl */`
uniform vec3 uEdge;
varying float vDown; varying float vX;
void main() {
  float thick = 0.10 + 0.06 * pow(sin(vX * 2.3), 2.0), line = 1.0 - smoothstep(thick, thick + 0.05, vDown), skin = pow(1.0 - vDown / ${f(SKIN_DEEP)}, 2.4);
  gl_FragColor = sRGBTransferOETF(vec4(uEdge, 1.0)) * (0.9 * line + 0.34 * skin);
}
`;

/** x from -1 to 1, y as given by `rows`. */
function sheet(cols: number, rows: readonly number[]): BufferGeometry {
  const at = new Float32Array(cols * rows.length * 3), index: number[] = [];
  rows.forEach((y, r) => { for (let c = 0; c < cols; c++) at.set([-1 + 2 * c / (cols - 1), y, 0], (r * cols + c) * 3); });
  for (let r = 0; r + 1 < rows.length; r++) for (let c = 0; c + 1 < cols; c++) { const k = r * cols + c; index.push(k, k + 1, k + cols, k + 1, k + cols + 1, k + cols); }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(at, 3)); geometry.setIndex(index);
  return geometry;
}
const evenly = (n: number, to: number): number[] => Array.from({ length: n }, (_, i) => to * i / (n - 1));
const DISTANCES = [...evenly(NEAR_ROWS, NEAR), ...evenly(FAR_ROWS, 1).map(t => NEAR + 0.4 * (FAR / 0.4) ** t)];

export function createSea() {
  const uniforms = {
    uTime: { value: 0 }, uChop: { value: 1 }, uReach: { value: 17 }, uNear: { value: new Vector3() }, uFar: { value: new Vector3() }, uGlitter: { value: new Vector3() }, uFoam: { value: new Vector3() },
    uOrb: { value: new Vector3() }, uRings: { value: Array.from({ length: MOST_RINGS }, () => new Vector4()) }, uEdge: { value: new Vector3() },
  };
  const plane = new Mesh(sheet(COLS, DISTANCES), new ShaderMaterial({ uniforms, vertexShader: PLANE_VERTEX, fragmentShader: PLANE_FRAGMENT, side: 2 }));
  const edge = new Mesh(sheet(EDGE_COLS, evenly(EDGE_ROWS, 1)), new ShaderMaterial({ uniforms, vertexShader: EDGE_VERTEX, fragmentShader: EDGE_FRAGMENT, transparent: true, depthWrite: false, blending: AdditiveBlending, side: 2 }));
  const group = new Group();
  plane.frustumCulled = edge.frustumCulled = false; edge.renderOrder = 15; plane.renderOrder = 5;
  group.add(plane, edge);
  return {
    group,
    /** `orb`: x of sun or moon in the picture, half the width of its path of light, and its strength. */
    update(light: Light, seconds: number, wide: boolean, orb: readonly [number, number, number], rings: readonly FoamRing[]): void {
      uniforms.uTime.value = seconds; uniforms.uChop.value = light.chop; uniforms.uReach.value = wide ? 46 : 17;
      uniforms.uNear.value.set(...light.planeNear); uniforms.uFar.value.set(...light.planeFar); uniforms.uGlitter.value.set(...light.glitter); uniforms.uEdge.value.set(...light.edge);
      uniforms.uFoam.value.set(...light.edge).lerp(new Vector3(1, 1, 1), 0.4); uniforms.uOrb.value.set(...orb);
      uniforms.uRings.value.forEach((v, i) => { const ring = rings[i]; if (ring) v.set(...ring); else v.set(0, 0, 1, 0); });
    },
  };
}
