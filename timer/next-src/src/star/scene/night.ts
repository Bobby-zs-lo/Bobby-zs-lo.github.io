// The lights in the sky: five thousand small stars that come out one by one,
// the spark that leaves the star every second, and a bright star every ten.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Points, ShaderMaterial, Vector3, type IUniform } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import { BRIGHT_EVERY_MS, brightAt, brightSpots, createStars, FIRST_STARS, sparksAt, STARS } from '../heaven.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { ringOn, type RingSpot } from '../views.ts';
import { sizeNow, type Sight } from './heaven.ts';
import { tell, type Shared } from './materials.ts';

/** All places are places in the picture. When the camera looks aside, the sky moves by `uShift`, and comes in again on the other side. */
const PLACE = /* glsl */`
uniform vec2 uShift; uniform vec3 uRing; uniform float uShape, uSize, uPixels, uTime;
vec2 sky(vec2 at) { at += uShift; at.x = mod(at.x + 1.02, 2.04) - 1.02; return at; }
/** 0 in front of the great star, 1 beside it. */
float beside(vec2 at) { float r = length(vec2(at.x * uShape, at.y) - uRing.xy) / uRing.z; return smoothstep(uSize * 1.02, uSize * 1.02 + 0.12, r); }
/** On an upright screen it is quieter behind the name of the chapter. */
float quiet(vec2 at) { return uShape > 1.0 ? 1.0 : 1.0 - 0.68 * smoothstep(0.62, 0.36, abs(at.x)) * smoothstep(0.54, 0.61, at.y) * smoothstep(0.80, 0.72, at.y); }
`;
const STAR_VERTEX = /* glsl */`
attribute vec2 aHow;                        // brightness, and a number of its own
uniform float uLit, uPace;                  // how many are out, and how many come out every second
varying vec3 vTint;
${PLACE}
void main() {
  float age = uLit - float(gl_VertexID), born = clamp(age, 0.0, 1.0), flare = exp(-age / uPace * 0.9);
  vec2 at = sky(position.xy);
  gl_Position = born > 0.0 ? vec4(at, 0.9998, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  float size = (0.0017 + 0.0034 * aHow.x) * (1.0 + 1.3 * flare) * uPixels;
  gl_PointSize = max(size, 1.7);
  vec3 tint = aHow.y < 0.4 ? vec3(1.0) : aHow.y < 0.65 ? vec3(0.62, 0.76, 1.0) : aHow.y < 0.85 ? vec3(1.0, 0.81, 0.53) : vec3(1.0, 0.63, 0.58);
  vTint = tint * (0.10 + 1.05 * aHow.x + 1.0 * flare) * (0.78 + 0.22 * sin(uTime * (0.7 + aHow.y * 1.6) + aHow.y * 90.0)) * min(1.0, size / 1.7) * born * beside(at) * quiet(at);
}
`;
const DOT = /* glsl */`
varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.25, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }
`;
const SPARK_VERTEX = /* glsl */`
attribute vec2 aHow;                        // size, strength
uniform float uPixels; varying vec3 vTint; uniform vec3 uTint;
void main() { gl_Position = vec4(position.xy, 0.9997, 1.0); gl_PointSize = max(1.5, aHow.x * uPixels); vTint = mix(uTint, vec3(1.0), 0.45) * aHow.y; }
`;
const GLINT_VERTEX = /* glsl */`
attribute vec4 aSpot;                       // place, size, number
uniform float uNewest, uOpening; uniform vec3 uTint;
varying vec2 vAt; varying vec3 vTint;
${PLACE}
void main() {
  float open = aSpot.w < uNewest ? 1.0 : aSpot.w > uNewest ? 0.0 : uOpening, blaze = aSpot.w == uNewest ? sin(min(1.0, uOpening) * 3.14159) : 0.0;
  vec2 at = sky(aSpot.xy); vAt = position.xy * 9.0; vTint = mix(vec3(1.0), uTint, 0.3) * open * (0.82 + 0.18 * sin(uTime * 1.3 + aSpot.w * 2.4)) * beside(at) * (1.0 + blaze);
  float size = 0.0066 * aSpot.z * (0.4 + 0.6 * open + 0.9 * blaze);
  gl_Position = open > 0.0 ? vec4(at + position.xy * 9.0 * size * vec2(1.0 / uShape, 1.0) * 0.5, 0.9997, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`;
/** A bright star with four fine rays. */
export const GLINT = /* glsl */`
varying vec2 vAt; varying vec3 vTint;
void main() {
  vec2 a = abs(vAt); float r2 = dot(vAt, vAt), light = exp(-r2) * 1.3 + exp(-a.x * 0.55 - a.y * 6.0) + exp(-a.y * 0.55 - a.x * 6.0) + 0.22 * exp(-r2 / 18.0);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint * light * smoothstep(9.0, 4.0, length(vAt)), 1.0)).rgb, 0.0);
}
`;
export const LIGHTS = { transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true } as const;
const TRAIL = [0, 90, 200, 330, 480, 650, 840] as const, AROUND = 3, MOST = 260;

function starPoints(tall: boolean, uniforms: Record<string, IUniform>): Points {
  const { at, how } = createStars(tall), geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(Float32Array.from({ length: STARS * 3 }, (_, i) => i % 3 === 2 ? 0 : at[Math.floor(i / 3) * 2 + i % 3]!), 3)); geometry.setAttribute('aHow', new BufferAttribute(how, 2));
  const points = new Points(geometry, new ShaderMaterial({ ...LIGHTS, vertexShader: STAR_VERTEX, fragmentShader: DOT, uniforms }));
  points.frustumCulled = false; points.renderOrder = 11;
  return points;
}
/** Sparks with a tail of dust. */
function createSparks(uniforms: Record<string, IUniform>) {
  const at = new BufferAttribute(new Float32Array(MOST * 3), 3).setUsage(DynamicDrawUsage), how = new BufferAttribute(new Float32Array(MOST * 2), 2).setUsage(DynamicDrawUsage), geometry = new BufferGeometry();
  geometry.setAttribute('position', at); geometry.setAttribute('aHow', how);
  const points = new Points(geometry, new ShaderMaterial({ ...LIGHTS, vertexShader: SPARK_VERTEX, fragmentShader: DOT, uniforms })); points.frustumCulled = false; points.renderOrder = 13;
  /** Behind the name of the chapter it is quiet. */
  const quiet = (x: number, y: number, tall: boolean): number => tall && Math.abs(x) < 0.55 ? 1 - 0.75 * smoothstep(0.58, 0.63, y) * smoothstep(0.78, 0.73, y) : 1;
  return { points, update(life: Life, ring: RingSpot, shape: number): void {
    let n = 0;
    TRAIL.forEach((late, step) => { for (const s of sparksAt({ ...life, elapsedMs: life.elapsedMs - late }, ring, shape)) for (let i = 0; i < (step ? AROUND : 1) && n < MOST; i++) {
      const own = s.second * 31 + step * AROUND + i, wide = step ? (0.006 + 0.030 * s.t) * (0.4 + step * 0.18) : 0, fades = smoothstep(0, 0.05, s.t) * (1 - 0.55 * s.t) * (1 - step / TRAIL.length) * (step ? smoothstep(1, 0.8, s.t) : 1);
      at.setXYZ(n, s.x + (randomAt(77, own) - 0.5) * wide * 2 / shape, s.y + (randomAt(78, own) - 0.5) * wide * 2, 0);
      how.setXY(n++, step ? 0.0024 + 0.0026 * randomAt(79, own) : 0.0105, (step ? 0.80 : 1.8) * fades * quiet(s.x, s.y, life.tall));
    } });
    geometry.setDrawRange(0, n); points.visible = n > 0; at.needsUpdate = how.needsUpdate = n > 0;
  } };
}
const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
export function quads(): InstancedBufferGeometry { const g = new InstancedBufferGeometry(); g.setAttribute('position', new BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 1; return g; }

export function createNight(shared: Shared) {
  const num = (value = 0): { value: number } => ({ value }), u = { uTime: shared.uTime, uShift: { value: [0, 0] }, uRing: { value: new Vector3() }, uShape: num(1), uSize: num(), uPixels: num(1_000), uLit: num(), uPace: num(1), uTint: { value: new Vector3() }, uNewest: num(-1), uOpening: num() };
  const group = new Group(), tall = starPoints(true, u), wide = starPoints(false, u), sparks = createSparks(u), glints = new Mesh(quads(), new ShaderMaterial({ ...LIGHTS, vertexShader: GLINT_VERTEX, fragmentShader: GLINT, uniforms: u }));
  glints.frustumCulled = false; glints.renderOrder = 12; tall.onBeforeRender = wide.onBeforeRender = renderer => { u.uPixels.value = renderer.domElement.height; };
  group.add(tall, wide, glints, sparks.points);
  let made = '';
  const lay = (life: Life): void => {
    const key = `${life.durationMs} ${life.tall}`;
    if (key === made) return;
    made = key;
    const spots = brightSpots(life.durationMs, life.tall), geometry = quads();
    geometry.setAttribute('aSpot', new InstancedBufferAttribute(Float32Array.from(spots.flatMap((s, k) => [s.x, s.y, s.size, k])), 4)); geometry.instanceCount = spots.length;
    glints.geometry.dispose(); glints.geometry = geometry;
  };
  return {
    group,
    update(life: Life, light: Light, sight: Sight, shape: number): void {
      lay(life);
      const rest = ringOn(shape), newest = life.started ? Math.floor(life.elapsedMs / BRIGHT_EVERY_MS) : -1, over = life.finaleMs > 0;
      tall.visible = life.tall; wide.visible = !life.tall;
      u.uShift.value = [sight.x / shape - rest.x, sight.y - rest.y]; u.uRing.value.set(sight.x, sight.y, sight.r); u.uShape.value = shape; u.uSize.value = sizeNow(life);
      u.uLit.value = FIRST_STARS + life.progress * (STARS - FIRST_STARS); u.uPace.value = (STARS - FIRST_STARS) / (life.durationMs / 1_000); tell(u.uTint, light.river);
      u.uNewest.value = over ? 1e6 : newest; u.uOpening.value = newest >= 0 && !over ? brightAt(newest, life) : 0;
      sparks.update(life, rest, shape);
    },
  };
}
