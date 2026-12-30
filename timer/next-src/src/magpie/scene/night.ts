// The night behind everything: sky, rosy clouds, the river of stars that falls
// between the shores, its many small stars, and the moon that fills with light.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CircleGeometry, Group, Mesh, PlaneGeometry, Points, ShaderMaterial, Vector3 } from 'three';
import { createRng } from '../../core/rng.ts';
import { hex } from '../../render/color.ts';
import type { Light } from '../light.ts';
import type { Night } from '../night.ts';
import { MOON, MOON_R } from '../views.ts';
import { SOFT, tell, type Shared } from './materials.ts';

const BACK = -22, WIDE = 190, HIGH = 150;
/** Middle and half width of the river of stars at a height; `riverAt` is the same for the stars in it. */
const RIVER = /* glsl */`
vec2 river(float y) {
  float down = clamp((-4.0 - y) / 26.0, 0.0, 1.6);
  return vec2(1.5 * sin(y * 0.16 + 0.5) * clamp(1.15 - down * 0.4, 0.3, 1.0), 2.5 + clamp((y - 6.0) / 20.0, 0.0, 1.0) + 7.5 * pow(down, 1.35));
}
`;
export function riverAt(y: number): readonly [middle: number, half: number] {
  const down = Math.min(1.6, Math.max(0, (-4 - y) / 26));
  return [1.5 * Math.sin(y * 0.16 + 0.5) * Math.min(1, Math.max(0.3, 1.15 - down * 0.4)), 2.5 + Math.min(1, Math.max(0, (y - 6) / 20)) + 7.5 * down ** 1.35];
}
const SKY_VERTEX = /* glsl */`
varying vec2 vAt;
void main() { vec4 at = modelMatrix * vec4(position, 1.0); vAt = at.xy; gl_Position = projectionMatrix * viewMatrix * at; }
`;
const SKY = /* glsl */`
uniform vec3 uSky[5], uRose, uHalo, uDeep, uFlow, uCrest;
uniform float uRosy, uHaloStrength, uLit, uTime;
varying vec2 vAt;
${SOFT}${RIVER}
vec3 ramp(float t) {
  vec3 c = mix(uSky[0], uSky[1], smoothstep(0.0, 0.38, t));
  c = mix(c, uSky[2], smoothstep(0.38, 0.52, t)); c = mix(c, uSky[3], smoothstep(0.52, 0.66, t));
  return mix(c, uSky[4], smoothstep(0.66, 1.0, t));
}
void main() {
  float x = vAt.x, y = vAt.y, wind = uTime * 0.018;
  vec3 c = ramp((y + 44.0) / 80.0);
  vec2 drift = vec2(x * 0.055 + wind * 0.6, y * 0.30 + 0.35 * sin(x * 0.11 + 1.0)), veil = vec2(soft(vec2(x * 0.22 + 9.0, y * 0.7 + wind)), soft(vec2(x * 0.18 + 33.0, y * 0.8))) - 0.5;
  float bank = 0.62 * soft(drift + veil * 0.30 + 3.0), wisps = 0.26 * soft(vec2(x * 0.17 + wind * 1.6, y * 1.05 + 17.0) + veil * 0.8) + 0.12 * soft(vec2(x * 0.42 + wind * 2.4, y * 2.7 + 41.0) + veil * 1.2);
  float cloud = bank + wisps, below = 0.62 * soft(drift + veil * 0.30 + vec2(3.0, 2.72)) + wisps;               // the same bank a little lower: where it ends, moonlight catches the edge
  float belt = exp(-pow((y - 2.0) / 10.5, 2.0)) * uRosy, body = smoothstep(0.36, 0.74, cloud);
  c = mix(c, uRose * 0.58, belt * body * 0.62);
  belt *= smoothstep(0.46, 0.84, cloud);                                                                       // their hearts are the brightest
  c = mix(c, uRose, belt * 0.72);
  c += (uRose * 0.30 + vec3(0.05, 0.03, 0.0)) * belt * clamp((cloud - below) * 7.0, 0.0, 1.0);
  vec2 way = vec2(x, y - ${MOON[1].toFixed(1)});
  float far = length(way) / 10.5, turn = atan(way.y, way.x);
  float rays = 0.86 + 0.28 * soft(vec2(turn * 5.0 + 30.0, uTime * 0.05)) * soft(vec2(turn * 11.0 + 60.0, 7.0 - uTime * 0.04));
  c += uHalo * exp(-far * far) * uHaloStrength * 0.55 * rays + vec3(1.0, 0.25, 0.024) * pow(max(0.0, 1.0 - far * 0.74), 2.0) * (0.10 + 0.24 * uLit);
  vec2 bed = river(y);
  float s = (x - bed.x + soft(vec2(x * 0.5, y * 0.22 + 70.0 + uTime * 0.03)) * 1.6 - 0.8) / bed.y;
  float inside = exp(-pow(abs(s), 3.2) * 1.3), fall = 1.0 - smoothstep(-9.0, -3.0, y), run = uTime * 0.26;                                       // one pace everywhere, or it would shear apart
  float flow = 0.60 * soft(vec2(s * 9.0 + 0.6 * sin(y * 0.5 + run) + 40.0, y * 0.16 + run)) + 0.40 * soft(vec2(s * 22.0 + 80.0, y * 0.26 + run * 1.7));
  float k = clamp(flow * 1.15 - 0.06 + 0.12 * fall, 0.0, 1.0);
  vec3 stream = mix(uDeep, uFlow, smoothstep(0.0, 0.42, k));
  stream = mix(stream, uCrest, smoothstep(0.42, 0.68, k)); stream = mix(stream, vec3(1.0), smoothstep(0.68, 1.0, k));
  c = mix(c, stream, inside * (0.34 + 0.58 * fall) * (1.0 - 0.55 * smoothstep(9.0, 13.0, y)));
  float track = exp(-pow((x - bed.x * 0.5) / (1.0 + 0.10 * clamp(-y - 6.0, 0.0, 40.0)), 2.0)) * (1.0 - smoothstep(-8.0, -5.0, y)) * smoothstep(-34.0, -14.0, y);
  c = mix(c, vec3(1.0, 0.62, 0.16), track * (0.05 + 0.20 * uLit));
  vec2 dash = vec2(x * (1.1 - 0.010 * clamp(-y, 0.0, 40.0)), y * 4.2 + run * 2.0);                       // moonlight breaks on the water, more as the moon grows
  float glint = smoothstep(0.80 - 0.16 * uLit, 0.97, soft(dash + 90.0) * (0.72 + 0.42 * soft(vec2(x * 3.0 + run * 3.0, floor(dash.y) * 7.0))));
  c = mix(c, vec3(1.0, 0.80, 0.40), glint * min(1.0, track * 1.5) * (0.35 + 0.65 * uLit));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
}
`;
const STARS = 2_400, IN_RIVER = 0.62;
const STAR_VERTEX = /* glsl */`
attribute vec3 aTint; attribute vec2 aStar;       // size, phase
uniform float uTime, uPixels;
varying vec3 vTint;
void main() {
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
  float size = aStar.x * uPixels * projectionMatrix[1][1] / gl_Position.w;
  gl_PointSize = max(size, 1.6);
  vTint = aTint * (0.62 + 0.38 * sin(uTime * (0.6 + aStar.y) + aStar.y * 60.0)) * min(1.0, size / 1.6);
}
`;
const STAR = /* glsl */`
varying vec3 vTint;
void main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.35, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }
`;
function createStars(shared: Shared) {
  const rng = createRng(3), random = (): number => rng.next(), tint = ['#ffffff', '#cfe4ff', '#ffe6b0', '#ffc8e8'].map(hex), at = new Float32Array(STARS * 3), color = new Float32Array(STARS * 3), star = new Float32Array(STARS * 2);
  const bell = (): number => (random() + random() + random() + random() - 2) * 1.05;
  for (let i = 0; i < STARS; i++) {
    const y = random() * 78 - 40, [middle, half] = riverAt(y), x = random() < IN_RIVER ? middle + bell() * 0.75 * half : (random() - 0.5) * 100;
    at.set([x, y, BACK + 0.4], i * 3); color.set(tint[Math.floor(random() * tint.length)]!, i * 3); star.set([(0.050 + 0.13 * random() ** 7) * (Math.abs(x) < 8 && y > 11 ? 0.7 : 1), random()], i * 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(at, 3)); geometry.setAttribute('aTint', new BufferAttribute(color, 3)); geometry.setAttribute('aStar', new BufferAttribute(star, 2));
  const uniforms = { uTime: shared.uTime, uPixels: { value: 1_000 } };
  const points = new Points(geometry, new ShaderMaterial({ vertexShader: STAR_VERTEX, fragmentShader: STAR, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending, premultipliedAlpha: true }));
  points.frustumCulled = false; points.renderOrder = 11;
  points.onBeforeRender = renderer => { uniforms.uPixels.value = renderer.domElement.height; };
  return points;
}

const MOON_FRAGMENT = /* glsl */`
uniform float uLit, uTime;
varying vec2 vAt;
${SOFT}
void main() {
  vec2 p = vAt - vec2(${MOON[0].toFixed(1)}, ${MOON[1].toFixed(1)});
  float r = length(p) / ${MOON_R.toFixed(1)}, pixel = fwidth(r);
  if (r > 1.045) discard;
  float reach = sqrt(max(0.0001, 1.0 - pow(p.y / ${MOON_R.toFixed(1)}, 2.0))), u = p.x / ${MOON_R.toFixed(1)} / reach;
  float on = smoothstep(-0.03, 0.03, u - (1.0 - 2.0 * uLit)) * step(0.0005, uLit); on = uLit >= 0.9995 ? 1.0 : on;
  float spot = 0.55 * soft(p * 0.30 + 12.0) + 0.30 * soft(p * 0.62 + 31.0) + 0.15 * soft(p * 1.4 + 57.0);
  vec2 low = p / ${MOON_R.toFixed(1)} - vec2(0.10, -0.16);
  float heart = clamp(1.10 - 0.95 * dot(low, low) - 0.42 * smoothstep(0.42, 0.74, spot), 0.0, 1.0);             // the bulbs hang a little below the middle; the seas of the moon stay darker
  vec3 gold = mix(vec3(0.82, 0.155, 0.006), vec3(1.0, 0.40, 0.036), smoothstep(0.0, 0.45, heart));
  gold = mix(gold, vec3(1.0, 0.70, 0.18), smoothstep(0.36, 0.86, heart)); gold = mix(gold, vec3(1.0, 0.90, 0.52), smoothstep(0.80, 1.10, heart) * 0.8);
  gold *= (1.0 - 0.20 * pow(r, 7.0)) * (0.98 + 0.03 * sin(uTime * 0.9));
  vec3 dark = mix(vec3(0.069, 0.034, 0.352), vec3(0.018, 0.012, 0.133), r) * (0.70 + 0.65 * spot);
  vec3 c = mix(dark, gold, on);
  float seam = 1.0;
  for (int i = 0; i < 4; i++) { float at = -0.62 + float(i) * 0.42, away = abs(u - at) * reach; seam = min(seam, smoothstep(0.0022, 0.0022 + 1.6 * pixel, away)); }
  c = mix(c * 0.42, c, seam);
  vec3 wire = vec3(0.012, 0.005, 0.027), edge = vec3(1.0, 0.479, 0.069) * (0.45 + 0.75 * uLit);
  c = mix(c, wire, smoothstep(1.0 - pixel, 1.0, r)); c = mix(c, edge, smoothstep(1.022 - pixel, 1.022, r));
  float cover = 1.0 - smoothstep(1.045 - 1.5 * pixel, 1.045, r);
  gl_FragColor = vec4(c, cover);
  #include <colorspace_fragment>
}
`;
export function createNight(shared: Shared) {
  const group = new Group(), vec = () => ({ value: new Vector3() }), uLit = { value: 0 };
  const sky = { ...shared, uSky: { value: Array.from({ length: 5 }, () => new Vector3()) }, uRose: vec(), uHalo: vec(), uDeep: vec(), uFlow: vec(), uCrest: vec(), uRosy: { value: 0 }, uHaloStrength: { value: 0 }, uLit };
  const back = new Mesh(new PlaneGeometry(WIDE, HIGH), new ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: SKY, uniforms: sky, depthWrite: false }));
  back.position.z = BACK; back.renderOrder = 10; back.frustumCulled = false;                      // after the solid things, so that hidden sky costs nothing
  const moon = new Mesh(new CircleGeometry(MOON_R * 1.05, 96), new ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: MOON_FRAGMENT, uniforms: { ...shared, uLit }, transparent: true, depthWrite: false }));
  moon.position.set(...MOON); moon.renderOrder = 12;
  group.add(back, createStars(shared), moon);
  return {
    group,
    update(light: Light, night: Night): void {
      [light.sky0, light.sky1, light.sky2, light.sky3, light.sky4].forEach((c, i) => tell({ value: sky.uSky.value[i]! }, c));
      tell(sky.uRose, light.rose); tell(sky.uHalo, light.halo); tell(sky.uDeep, light.deep); tell(sky.uFlow, light.flow); tell(sky.uCrest, light.crest);
      sky.uRosy.value = light.rosy; sky.uHaloStrength.value = light.haloStrength; uLit.value = night.finaleMs > 0 ? 1 : night.walk;
    },
  };
}
