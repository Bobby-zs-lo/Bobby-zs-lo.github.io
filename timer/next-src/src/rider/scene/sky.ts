// The sky is the clock. Every star drags a trail that is as long as the time that
// is left, and around the first star lies the hour arc, whose head runs backwards
// to twelve. Painted by direction, with the numbers of the approved drawing.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector4 } from 'three';
import { clamp01 } from '../../core/ease.ts';
import { cross3, unit3 } from '../../core/rig.ts';
import { valuesFor } from '../../render/camera.ts';
import type { Rgb } from '../../render/color.ts';
import { CHANCE } from '../../render/noise.ts';
import { glsl } from '../../render/shine.ts';
import { TILES } from '../../render/tiles.ts';
import { burstAt, galaxyAt, sinceTouch } from '../finale.ts';
import type { Lights } from '../flow.ts';
import type { Life } from '../life.ts';
import { LIGHTS, SKY_HIGH, type Light } from '../light.ts';
import { STAR } from '../way.ts';
import type { Shared } from './materials.ts';

/** Right and up as seen around the first star. */
const RIGHT = unit3(cross3(STAR, [0, 1, 0])), TOP = cross3(RIGHT, STAR);
const VERTEX = /* glsl */`
varying vec3 vWay; varying vec2 vOn;
void main() {
  gl_Position = vec4(position.xy, 0.9999, 1.0); vOn = position.xy;
  vWay = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0);
}
`;
/** Places around the star are measured in half heights of the drawing: half of its view angle is 26 degrees. */
const FRAGMENT = /* glsl */`
uniform vec4 uHere[12], uThere[12], uQuiet; uniform float uShare, uWave, uLeft, uTime, uGalaxy, uSince, uBurst, uLand;
varying vec3 vWay; varying vec2 vOn;
${CHANCE}${TILES}
const vec3 POLE = ${glsl(STAR)}, RIGHT = ${glsl(RIGHT)}, TOP = ${glsl(TOP)}, GOLD = vec3(1.0, 0.630, 0.144);
const float TAU = 6.283185, HALF = 0.48773, DIAL = 0.205, TALL = ${SKY_HIGH};
vec4 L[12];
float falls(float x) { return exp(-x * x); }
vec3 ramp(float h) { vec3 c = mix(L[0].rgb, L[1].rgb, smoothstep(0.0, L[0].a, h)); c = mix(c, L[2].rgb, smoothstep(L[0].a, L[1].a, h)); c = mix(c, L[3].rgb, smoothstep(L[1].a, L[2].a, h)); return mix(c, L[4].rgb, smoothstep(L[2].a, 1.0, h)); }
/** Rings of trails. \`a\` runs clockwise from twelve; every trail begins where its star will stand at zero. */
vec3 trails(float r, float a, float px) {
  const float GAP = 0.0036; vec3 all = vec3(0.0); float long_ = TAU * uLeft + 0.0012, k = floor(r / GAP), turned = uTime * 0.0016;
  for (int i = 0; i < 3; i++) {
    float n = float(i) * 17.0, one = chance(vec2(k, 3.0 + n)), bright = pow(one, 3.2) * 1.30 + 0.05; if (chance(vec2(k, 5.0 + n)) > 0.82) continue;
    float at = TAU * chance(vec2(k, 1.0 + n)), wide = max((0.30 + 0.32 * bright) * GAP, px * 0.62), thin = (0.30 + 0.32 * bright) * GAP / wide, off = (r - (k + 0.25 + 0.5 * chance(vec2(k, 2.0 + n))) * GAP) / wide, back = mod(a - at + turned, TAU);
    float line = back < long_ ? clamp((long_ - back) * r / (4.0 * px), 0.0, 1.0) * (0.40 + 0.60 * exp(-(long_ - back) / (0.25 * long_ + 0.05))) : 0.0, d = min(mod(back - long_, TAU), mod(long_ - back, TAU)) * r, hue = chance(vec2(k, 4.0 + n));
    all += (hue < 0.34 ? L[5].rgb : hue < 0.67 ? L[6].rgb : L[7].rgb) * (line + 1.9 * falls(d / (1.5 * wide))) * exp(-off * off) * bright * thin;
  }
  return all;
}
/** A star with four long and four short rays. */
float sparkle(vec2 p, float size) {
  vec2 q = abs(p); float r = length(p), d1 = abs(p.x + p.y) * 0.7071, d2 = abs(p.x - p.y) * 0.7071;
  return exp(-q.y / (0.035 * size) - q.x / (size * 0.55)) + exp(-q.x / (0.035 * size) - q.y / (size * 0.75)) + 0.6 * (exp(-d1 / (0.03 * size) - d2 / (size * 0.28)) + exp(-d2 / (0.03 * size) - d1 / (size * 0.28))) + 1.6 * falls(r / (size * 0.17)) + 0.30 * exp(-r / (size * 0.42));
}
vec3 hourArc(vec2 p, float r, float a) {
  float long_ = TAU * uLeft, on = smoothstep(0.0, 0.03, long_ - a) * step(0.002, uLeft), core = falls((r - DIAL) / 0.0052) + 0.32 * exp(-abs(r - DIAL) / 0.016), thin = 0.55 * falls((r - DIAL + 0.020) / 0.0018);
  vec3 c = mix(GOLD, vec3(1.0), 0.35) * (core + thin) * on * (0.75 + 0.6 * exp(-max(0.0, long_ - a) / 0.8)) * 1.25 + falls((r - DIAL) / 0.0016) * 0.20;
  float b = floor(a / TAU * 10.0 + 0.5) * TAU / 10.0; vec2 d = vec2(sin(b), cos(b)), m = p - d * DIAL; float q = abs(m.x * d.y - m.y * d.x) / 0.0095 + abs(dot(m, d)) / 0.0185, lit = (b > 6.2 || b < 0.1) ? 1.0 : smoothstep(-0.02, 0.02, long_ - b);
  c += mix(vec3(0.25, 0.19, 0.48) * 0.45, GOLD * 1.3, lit) * smoothstep(1.15, 0.85, q);
  vec2 head = vec2(sin(long_), cos(long_)) * DIAL; return (c + mix(GOLD, vec3(1.0), 0.6) * sparkle(p - head, 0.050) * 1.3 * step(0.0005, uLeft)) * (1.0 - uBurst);
}
/** The ring of the clock bursts open: waves of light run outwards, and the ten marks fly with the first of them. */
vec3 waves(float r, float a) {
  float gone = 1.0 - exp(-uSince * 1.5), fade = 0.40 + 0.60 * exp(-uSince * 0.16); vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++) { float n = float(i), at = mix(DIAL, i == 0 ? 0.235 : i == 1 ? 0.405 : 0.640, gone) + 0.006 * sin(uTime * 0.5 + n), wide = 0.0022 + 0.0005 * n; c += (i == 0 ? vec3(1.0, 0.76, 0.35) : i == 1 ? vec3(1.0, 0.55, 0.79) : vec3(0.39, 0.58, 1.0)) * (falls((r - at) / wide) + (r < at ? 0.22 * exp(-(at - r) / (at * 0.10)) : 0.0)) * (i == 0 ? 1.0 : i == 1 ? 0.62 : 0.42); }
  float at = mix(DIAL, 0.235, gone), b = mod(a + TAU / 20.0, TAU / 10.0) - TAU / 20.0; c += GOLD * smoothstep(1.15, 0.85, abs(b) * at / 0.0105 + abs(r - at) / 0.024) * 1.5;
  float flash = uSince * 1.9; c += vec3(1.0, 0.90, 0.72) * falls((r - flash) / (0.02 + 0.05 * flash)) * 1.2 * exp(-uSince * 1.6);          // the first and fastest
  return c * uBurst * fade;
}
/** What the first star becomes: arms of light, dust and young suns that turn around it. */
vec3 galaxy(vec2 p, float r0) {
  float t = 0.45 + uTime * 0.012, grown = mix(0.25, 1.0, uGalaxy); p /= grown; vec2 q = vec2(p.x * cos(0.45) + p.y * sin(0.45), (-p.x * sin(0.45) + p.y * cos(0.45)) * 1.32); float r = length(q) + 0.004, a = atan(q.y, q.x) + uTime * 0.03 - 1.8 * (1.0 - uGalaxy);
  vec2 spun = vec2(cos(t) * q.x - sin(t) * q.y, sin(t) * q.x + cos(t) * q.y); float w = tile(spun * 5.0 + vec2(3.0, 8.0)).b - 0.5, phase = a * 2.0 - 4.6 * log(r + 0.03) + w * 3.2, arm = pow(0.5 + 0.5 * cos(phase), 2.2), lane = pow(0.5 + 0.5 * cos(phase + 1.1), 7.0), fall = exp(-r / 0.50) * smoothstep(0.0, 0.10, r), dust = clamp((tile(spun * 9.0).b - 0.5) * 1.6 + 0.5, 0.0, 1.0), h = r / 0.95;
  vec3 tone = mix(vec3(1.0, 0.89, 0.61), vec3(1.0, 0.55, 0.25), smoothstep(0.0, 0.16, h)); tone = mix(tone, vec3(1.0, 0.155, 0.434), smoothstep(0.16, 0.34, h)); tone = mix(tone, vec3(0.254, 0.107, 1.0), smoothstep(0.34, 0.58, h)); tone = mix(tone, vec3(0.042, 0.262, 1.0), smoothstep(0.58, 0.85, h));
  vec2 g = spun * 62.0, id = floor(g); float one = chance(id), knots = smoothstep(0.30, 0.04, length(fract(g) - 0.3 - 0.4 * vec2(chance(id + 3.0), chance(id + 9.0)))) * step(0.66, one) * (0.4 + 0.8 * arm) * exp(-r / 0.6) * (0.7 + 0.3 * sin(uTime * 1.3 + one * 90.0));
  return (tone * arm * (0.25 + 1.5 * dust) * fall * 2.0 * (1.0 - 0.65 * lane * smoothstep(0.05, 0.25, r)) + vec3(0.52, 0.79, 1.0) * knots * 1.6 + vec3(1.0, 0.81, 0.48) * 1.1 * exp(-r / 0.045)) * uGalaxy;
}
vec3 curtains(vec2 s) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i), x = s.x + 0.20 * sin(s.y * 4.0 + n * 2.0 + uTime * 0.05), base = 0.10 + 0.30 * n + 0.13 * sin(x * 1.9 + n * 1.9 + uTime * 0.07) + 0.06 * sin(x * 4.7 + n - uTime * 0.11), h = (s.y - base) / (0.45 + 0.15 * n); if (h < -0.25 || h > 1.6) continue;
    float rays = 0.45 + 1.1 * tile(vec2(x * 13.0 + 5.0 * n + uTime * 0.10, s.y * 0.5 + n)).b * (0.3 + 1.1 * tile(vec2(x * 3.0 + n - uTime * 0.03, s.y * 0.4 + 4.0)).b);
    c += (h > 0.0 ? exp(-h * 3.2) : exp(h * 26.0)) * rays * mix(vec3(0.10, 0.95, 0.52), vec3(0.42, 0.16, 0.95), smoothstep(0.05, 0.75, h));
  }
  return c * 0.60;
}
/** Long torn clouds low over the land; they are drawn towards the star. */
vec3 clouds(vec3 c, vec2 p, float h) {
  float r = length(p) + 0.02, turn = atan(p.y, p.x) + 0.9 * log(r + 0.1) + uTime * 0.0022; vec2 q = vec2(cos(turn) * 2.2, sin(turn) * 4.0) * pow(r, 0.7); float w = tile(q + vec2(4.0, 1.0)).b; vec2 k = q * vec2(1.3, 1.6) + w * vec2(0.9, 0.6) + vec2(uTime * 0.006, 0.0);
  float d = tile(k).b, d2 = tile(k + vec2(0.05, -0.10)).b, thick = smoothstep(0.50, 0.70, d) * falls((h - 0.16) / 0.30) * L[4].a; return mix(c, mix(c * 0.75, L[8].rgb, clamp((d - d2) * 5.0 + 0.55, 0.1, 1.0)), thick);
}
/** Two great mountains stand over this valley in every age, and behind them a low range. */
float peak(float x, float at, float wide, float high) { return high * pow(clamp(1.0 - abs(x - at) / wide, 0.0, 1.0), 1.13); }
vec3 mountains(vec3 c, float x, float y, float px) {
  c += L[9].rgb * 0.55 * falls(y / 0.11); float hills = L[6].a * uLand; if (hills < 0.01) return c;
  for (int i = 0; i < 2; i++) {
    float n = float(i), rough = tile(vec2(x * (2.6 + 2.0 * n) + 3.0 * n + 0.5, 2.0 + n * 3.0)).b, twin = i == 0 ? max(max(peak(x, -0.78, 0.62, 0.30), peak(x, 0.86, 0.50, 0.235)), max(max(peak(x, -2.5, 0.75, 0.27), peak(x, 2.4, 0.8, 0.29)), max(peak(x, -4.4, 1.0, 0.33), peak(x, 4.3, 1.0, 0.26)))) : 0.0;
    float top = (i == 0 ? 1.0 : 0.55) * (twin + 0.07 * rough) + (i == 0 ? 0.060 * (tile(vec2(x * 9.0, 5.0)).b - 0.5) : 0.0), m = smoothstep(-px, px, top * hills - y); if (m <= 0.0) continue;
    float mid = x < 0.04 ? (x < -1.6 ? (x < -3.4 ? -4.4 : -2.5) : -0.78) : (x > 1.6 ? (x > 3.4 ? 4.3 : 2.4) : 0.86), side = x < 0.04 ? 1.0 : -1.0, ridge = (x - mid) * side + 0.16 * (tile(vec2(y * 11.0, mid)).b - 0.5), lit = smoothstep(-0.010, 0.014, ridge);
    float gully = tile(vec2(abs(ridge) * 15.0 - y * 10.0, (abs(ridge) * 7.0 + y * 9.0) * 0.55 + lit * 9.0)).b, relief = i == 0 ? (0.52 + 0.62 * lit) * (1.0 + 0.42 * clamp((gully - 0.5) * 4.5, -1.0, 1.0)) : 0.72 + 0.6 * tile(vec2(x * 9.0 + y * 7.0, y * 16.0)).b;
    vec3 tone = mix(L[10].rgb, L[9].rgb, i == 0 ? 0.46 : 0.22) * relief; c = mix(c, mix(tone, L[9].rgb, clamp(1.0 - y / 0.12, 0.0, 1.0) * 0.5), m);
  }
  return c;
}
/** The young moon is still close and half molten. */
vec3 moon(vec3 c, vec2 s, float there) {
  vec2 p = s - vec2(-0.342, 0.415); const float R = 0.185; float r = length(p), z = sqrt(max(0.0, 1.0 - r * r / (R * R))); vec2 q = p / R / (0.55 + 0.45 * z) + vec2(uTime * 0.004, 0.0);
  float cell = abs(tile(q * 2.1 + vec2(5.0, 2.0)).b - 0.5), crack = exp(-cell / 0.014) + 0.35 * exp(-cell / 0.05), light = clamp(0.25 + 0.75 * (q.x * 0.55 + q.y * 0.1 + z * 0.55), 0.08, 1.0);
  vec3 body = mix(vec3(0.102, 0.012, 0.025), vec3(0.745, 0.191, 0.068), light * (0.45 + 0.8 * tile(q * 4.0).b)) + vec3(1.0, 0.434, 0.068) * crack * 1.1 * pow(z, 0.3);
  return mix(c, mix(c + vec3(1.0, 0.144, 0.03) * exp(-max(0.0, r - R) / 0.035) * 0.5, body, smoothstep(R + 0.0012, R - 0.0012, r)), there);
}
void main() {
  vec3 w = normalize(vWay); float up = w.y / max(0.02, length(w.xz)), h = up / TALL, turn = atan(w.x, -w.z), x = turn / 0.2254, y = up / HALF;
  // the sky of the next age comes up from the horizon
  float k = uShare + (1.0 - uShare) * smoothstep(0.55 * clamp(h, 0.0, 1.0), 0.55 * clamp(h, 0.0, 1.0) + 0.45, uWave); for (int i = 0; i < 12; i++) L[i] = mix(uHere[i], uThere[i], k);
  vec2 p = vec2(dot(w, RIGHT), dot(w, TOP)) / (max(0.06, dot(w, POLE)) * HALF); float r = length(p), a = mod(atan(p.x, p.y), TAU), px = max(length(vec2(dFdx(p.x), dFdy(p.x))), 0.0004), far = uGalaxy;
  vec3 c = ramp(clamp(h, 0.0, 1.0)) * (0.86 + 0.28 * tile(vec2(x, y) * vec2(1.5, 2.2) + 3.0).b);
  if (far > 0.0) c = mix(c, ramp(clamp(r / 1.1, 0.0, 1.0)) * (0.35 + 0.9 * tile(vec2(x * 2.0 + 3.0, y * 4.0)).b), far) + galaxy(p, r);
  float quiet = 1.0 - 0.62 * exp(-pow((vOn.y - uQuiet.y) / uQuiet.w, 4.0)) * exp(-pow((vOn.x - uQuiet.x) / uQuiet.z, 4.0)), low = mix(smoothstep(-0.02, 0.20, y), 1.0, far);
  c += trails(r, a, px) * L[3].a * quiet * low;
  if (L[5].a > 0.01) c += curtains(vec2(x, h)) * L[5].a * quiet;
  if (L[9].a > 0.003) c = moon(c, vec2(x * 0.4621, y), L[9].a);
  if (far < 1.0) c = mix(mountains(clouds(c, p, h), x, y, max(fwidth(y), 0.0006)), c, far);
  c = mix(c, L[9].rgb, smoothstep(0.004, -0.03, y) * (1.0 - far));
  float g = L[7].a, beams = sin(a * 17.0 + 3.0) * sin(a * 29.0 + 6.0) + 0.5 * sin(a * 47.0 + 9.0 + uTime * 0.05); vec3 tint = L[11].rgb;
  c += tint * (pow(clamp(beams, 0.0, 1.0), 1.5) * exp(-r / 0.42) * 0.17 * mix(sqrt(g * 10.0), 0.9, far) + 0.55 * exp(-r / (g * 1.1)));
  c += hourArc(p, r, a); if (uSince > 0.0) c += waves(r, a);
  c += mix(tint, vec3(1.0), 0.45) * sparkle(p, g * 2.1 * (1.0 + 0.5 * uBurst * exp(-uSince * 0.7))) * 1.5;
  gl_FragColor = vec4(min(c, vec3(1.6)), 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;
/** Where the clock stands in every format, and how large it is: there the trails are faint. */
const QUIET: readonly (readonly [number, readonly number[]])[] = [[390 / 844, [0, 0.80, 0.75, 0.20]], [820 / 1180, [0, 0.80, 0.60, 0.20]], [1180 / 820, [-0.60, 0.66, 0.42, 0.34]], [844 / 390, [-0.62, 0.52, 0.36, 0.48]]];
const PACKED = 12, MOON_AGE = 9;
/** One light as twelve rows for the shader. */
function packed(rows: readonly Vector4[], l: Light, age: number): void {
  const row = (k: number, c: Rgb, v: number): void => { rows[k]!.set(c[0], c[1], c[2], v); };
  row(0, l.sky0, l.skyA); row(1, l.sky1, l.skyB); row(2, l.sky2, l.skyC); row(3, l.sky3, l.trails); row(4, l.sky4, l.clouds); row(5, l.trailA, l.aurora); row(6, l.trailB, l.hills); row(7, l.trailC, l.glare); row(8, l.cloud, l.thick); row(9, l.haze, age === MOON_AGE ? 1 : 0); row(10, l.far, 0); row(11, l.star, 0);
}
export function createSky(shared: Shared) {
  const geometry = new BufferGeometry(), num = () => ({ value: 0 }), rows = () => ({ value: Array.from({ length: PACKED }, () => new Vector4()) });
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { uTiles: shared.uTiles, uTime: shared.uTime, uHere: rows(), uThere: rows(), uQuiet: { value: new Vector4() }, uShare: num(), uWave: num(), uLeft: num(), uGalaxy: num(), uSince: num(), uBurst: num(), uLand: num() };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 10;             // after the solid things, so that hidden sky costs nothing
  return {
    mesh,
    /** `land`: how much of the mountains is left. */
    update({ progress, finaleMs }: Life, { from, to, share, front }: Lights, land: number, shape: number): void {
      packed(u.uHere.value, LIGHTS[from]!, from); packed(u.uThere.value, LIGHTS[to]!, to); u.uShare.value = share; u.uWave.value = front;
      const [x, y, w, h] = valuesFor(QUIET, shape) as unknown as readonly [number, number, number, number]; u.uQuiet.value.set(x, y, w, h);
      const ends = finaleMs > 0; u.uLeft.value = ends ? 0 : clamp01(1 - progress); u.uGalaxy.value = ends ? galaxyAt(finaleMs) : 0; u.uBurst.value = ends ? burstAt(finaleMs) : 0; u.uSince.value = ends ? Math.max(0, sinceTouch(finaleMs) / 1_000) : 0; u.uLand.value = land;
    },
  };
}
