// The two wings: bones and torn skin of shadow that burns along its edge. They
// bend, so they are not a model: the shader lays skin between the curves of the
// bones that `warden.ts` gives it.
import { BufferAttribute, BufferGeometry, DoubleSide, Vector3 } from 'three';
import type { Vec3 } from '../../core/place.ts';
import { hex, type Rgb } from '../../render/color.ts';
import { place } from '../../render/models.ts';
import { GIANT, type Wing, type WardenJoints } from '../warden.ts';
import { mix3 } from '../../core/place.ts';
import { duelMaterial, duelShadow, type Dress, type Shared } from './materials.ts';

/** Per wing: five fingers, the hem at the body, and the two bones of the arm. */
const CURVES = 8, HEM = 5, SKINS = 5, POINTS = CURVES * 3 * 2;
const SKIN_ACROSS = 10, SKIN_ALONG = 14, BONE_ROUND = 7, BONE_ALONG = 7;
const RADII: readonly (readonly [number, number])[] = [...Array.from({ length: 5 }, () => [0.17, 0.02] as const), [0, 0], [0.36, 0.28], [0.26, 0.19]];
const COAL = hex('#2a2036');

function wingGeometry(): BufferGeometry {
  const on: number[] = [], kind: number[] = [], index: number[] = [];
  const sheet = (rows: number, cols: number, first: number): void => { for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) { const p = first + a * (cols + 1) + b, q = p + cols + 1; index.push(p, q, q + 1, p, q + 1, p + 1); } };
  for (const wing of [0, 1]) {
    for (let n = 0; n < SKINS; n++) { const first = on.length / 4; for (let a = 0; a <= SKIN_ALONG; a++) for (let b = 0; b <= SKIN_ACROSS; b++) { on.push(wing * CURVES + n, b / SKIN_ACROSS, a / SKIN_ALONG, n); kind.push(0, 0, 0); } sheet(SKIN_ALONG, SKIN_ACROSS, first); }
    RADII.forEach(([r0, r1], n) => {
      if (n === HEM) return;
      const first = on.length / 4;
      for (let a = 0; a <= BONE_ALONG; a++) for (let b = 0; b <= BONE_ROUND; b++) { const t = a / BONE_ALONG; on.push(wing * CURVES + n, b / BONE_ROUND * 2 * Math.PI, t, n); kind.push(1, r0 + (r1 - r0) * t, 0); }
      sheet(BONE_ALONG, BONE_ROUND, first);
    });
  }
  const points = on.length / 4, g = new BufferGeometry(), up = new Float32Array(points * 3), color = new Float32Array(points * 4);
  for (let i = 0; i < points; i++) { up[i * 3 + 2] = 1; color.set([...COAL, 0], i * 4); }
  g.setAttribute('position', new BufferAttribute(new Float32Array(points * 3), 3)); g.setAttribute('normal', new BufferAttribute(up, 3)); g.setAttribute('color', new BufferAttribute(color, 4));
  g.setAttribute('aOn', new BufferAttribute(new Float32Array(on), 4)); g.setAttribute('aKind', new BufferAttribute(new Float32Array(kind), 3)); g.setIndex(index);
  return g;
}
const VERTEX = /* glsl */`
attribute vec4 aOn; attribute vec3 aKind; uniform vec3 uCurve[${POINTS}], uCutAt; uniform vec4 uCutWay; uniform float uCutOpen; varying vec4 vOn; varying float vBone, vCut; vec3 wingPoint;
/** A place on a curve through three points. */
vec3 on(int c, float t) { vec3 a = uCurve[c * 3], m = uCurve[c * 3 + 1], b = uCurve[c * 3 + 2], k = 2.0 * m - 0.5 * (a + b); return mix(mix(a, k, t), mix(k, b, t), t); }
vec3 wingAt(out vec3 looks) {
  int c = int(aOn.x + 0.5); vec3 p;
  if (aKind.x < 0.5) {
    vec3 a = on(c, aOn.z), b = on(c + 1, aOn.z), way = on(c, aOn.z + 0.02) - on(c, aOn.z - 0.02), across = b - a;
    looks = normalize(cross(across + vec3(0.0001), way + vec3(0.0, 0.0001, 0.0)));
    float sag = sin(aOn.y * 3.14159) * aOn.z; p = mix(a, b, aOn.y) - vec3(0.0, 0.0, 0.5 * sag * ${GIANT.toFixed(1)}); looks = normalize(looks + normalize(across) * cos(aOn.y * 3.14159) * 0.5 * aOn.z);
  } else {
    vec3 way = normalize(on(c, min(1.0, aOn.z + 0.05)) - on(c, max(0.0, aOn.z - 0.05))), side = normalize(cross(way, vec3(0.31, 0.12, 0.94)));
    looks = side * cos(aOn.y) + cross(way, side) * sin(aOn.y); p = on(c, aOn.z) + looks * aKind.y * ${GIANT.toFixed(1)};
  }
  return p;
}
`;
const SHAPE = 'vCut = dot(wingPoint - uCutAt, uCutWay.xyz); transformed = wingPoint + uCutWay.xyz * uCutOpen * (vCut < 0.0 ? -1.0 : 1.0);';
/** The skin ends in rags, and what is lost burns away from the tip inwards. */
const COLOR = /* glsl */`
{
  float lost = vOn.x < ${CURVES}.0 - 0.5 ? uLost.x : uLost.y, s = vOn.y, t = vOn.z, n = vOn.w;
  if (vBone < 0.5) {
    float rag = 0.74 + 0.20 * abs(sin(s * 9.0 + n * 2.0)) + 0.10 * sin(s * 31.0 + n), holes = tile(vec2(s * 3.0 + n * 3.7, t * 5.0)).b, end = 1.0 - (1.0 - rag) * sqrt(max(0.0, sin(s * 3.14159)));
    float left = end - lost * 0.62 * (0.75 + 0.7 * holes), burn = t / max(0.05, left);
    if (burn > 1.0 || (holes > 0.66 - 0.10 * uCrack && t > 0.25)) discard;
    float vein = pow(abs(sin(s * 13.0 + 3.0 * sin(t * 7.0 + n))), 14.0) * 0.45, hot = clamp(pow(clamp((burn - 0.72) / 0.28, 0.0, 1.0), 2.2) + vein * t + smoothstep(0.60, 0.66, holes) * 0.8, 0.0, 1.0);
    vec3 fire = mix(vec3(1.0, 0.10, 0.012), vec3(1.0, 0.46, 0.045), uHeat * 0.8 + 0.2 * hot);
    diffuseColor.rgb = vec3(0.022, 0.003, 0.014); own += fire * hot * (1.0 + 0.4 * sin(uTime * 3.0 + s * 9.0 + t * 6.0)) + vec3(0.050, 0.008, 0.026) * (1.0 - t);
  } else {
    if (t > 1.0 - lost * 0.75 && n < 4.5) discard;
    own += burning(vec3(vOn.x + s * 0.6, t * 5.0, s), vec3(0.0, 0.0, 1.0), 0.008 + 0.030 * uCrack) * (1.0 + uHeat);
  }
  if (uEnd > 0.0) { float torn = clamp((tile(vec2(s * 2.0 + n, t * 4.0)).b - 0.24) * 1.9, 0.02, 0.98) + 0.05 * abs(vCut) / 5.2 - 0.12; if (torn < uEnd * 1.15 || abs(vCut) < uCutOpen * 0.5) discard; own += vec3(1.0, 0.72, 0.34) * smoothstep(uEnd * 1.15 + 0.2, uEnd * 1.15, torn) * 1.8; }
  own += uRim * pow(1.0 - saturate(abs(dot(normalize(vNormal), normalize(vViewPosition)))), 3.0) * 0.20;
}
`;
interface CutUniforms { readonly uCutAt: { value: Vector3 }; readonly uCutWay: { value: number[] }; readonly uCutOpen: { value: number }; readonly uEnd: { value: number } }

export function createWings(shared: Shared, cut: CutUniforms) {
  const curve = new Float32Array(POINTS * 3), own = { uCurve: { value: curve }, uLost: { value: [0, 0] }, uRim: { value: new Vector3() } };
  const dress: Dress = {
    name: 'wings', uniforms: { ...own, ...cut }, vertexTop: VERTEX, normal: 'wingPoint = wingAt(objectNormal); vOn = aOn; vBone = aKind.x;', shape: SHAPE,
    fragmentTop: 'uniform vec2 uLost; uniform vec3 uRim; uniform float uCutOpen, uEnd; varying vec4 vOn; varying float vBone, vCut;', color: COLOR,
  };
  const mesh = place(wingGeometry(), duelMaterial(shared, dress, { side: DoubleSide }), { casts: true, shape: duelShadow(shared, { ...dress, shape: `vec3 unused; wingPoint = wingAt(unused); ${SHAPE}` }) });
  mesh.frustumCulled = false;
  const bent = (a: Vec3, b: Vec3, up: number): readonly [Vec3, Vec3, Vec3] => { const m = mix3(a, b, 0.5); return [a, [m[0], m[1] + up, m[2]], b]; };
  const curvesOf = (w: Wing): readonly (readonly [Vec3, Vec3, Vec3])[] => [...w.fingers, w.hem, bent(w.shoulder, w.elbow, 0.5), bent(w.elbow, w.wrist, 0.5)];
  return {
    mesh,
    update({ wings }: WardenJoints, lost: readonly [number, number], rim: Rgb): void {
      let k = 0;
      for (const w of wings) for (const points of curvesOf(w)) for (const p of points) { curve.set(p, k); k += 3; }
      own.uLost.value = [...lost]; own.uRim.value.set(...rim);
    },
  };
}
