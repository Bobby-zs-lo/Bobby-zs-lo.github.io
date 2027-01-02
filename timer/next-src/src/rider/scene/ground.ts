// The ground of eleven ages in one shader. It is one sheet that stays where it is;
// what is painted on it comes towards the rider along the same curve as the road.
import { BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial, Vector2, Vector3 } from 'three';
import { lerp, smoothstep } from '../../core/ease.ts';
import { CHANCE } from '../../render/noise.ts';
import { TILES } from '../../render/tiles.ts';
import type { Change } from '../flow.ts';
import type { Life } from '../life.ts';
import { landLeft, type Light } from '../light.ts';
import { FAR, FAR_Z, GROUND, NEAR_Z, TABLE, WAY_TABLE } from '../way.ts';
import { HAZE, tell, WAVE, type Shared } from './materials.ts';

/** After so many metres the ground repeats. Every pattern has to fit into it: scales are whole numbers of TILE per LOOP. */
const LOOP = 860, UNIT = 8 / LOOP;
/** The sheet: metres to both sides, and from behind the camera to beyond the haze. */
const WIDE = 330, FROM_Z = 22, TO_Z = -430, COLUMNS = 88, ROWS = 120;
function sheet(): BufferGeometry {
  const at: number[] = [], index: number[] = [];
  for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLUMNS; c++) { const u = c / COLUMNS * 2 - 1, v = r / ROWS; at.push(WIDE * (0.18 * u + 0.82 * u * u * u), 0, lerp(FROM_Z, TO_Z, 0.22 * v + 0.78 * v * v)); }
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) { const a = r * (COLUMNS + 1) + c, b = a + COLUMNS + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setIndex(index);
  return g;
}
const COMMON = /* glsl */`
uniform float uTime, uBehind, uLeft; uniform int uFromAge, uToAge;
${TILES}${WAVE}
/** Steps of the noise per metre: n * U goes round exactly once in LOOP. */
const float U = ${UNIT.toFixed(8)};
`;
const VERTEX = /* glsl */`
uniform vec2 uWay[${TABLE}]; varying vec3 vAt; varying vec2 vLand;
${COMMON}
/** Distance along the road and middle of the land, at a depth. */
vec2 wayAt(float z) { float x = clamp((z - ${NEAR_Z.toFixed(3)}) / (${(FAR_Z - NEAR_Z).toFixed(3)}), 0.0, 1.0) * ${(TABLE - 1).toFixed(1)}, k = min(floor(x), ${(TABLE - 2).toFixed(1)}); int i = int(k); vec2 w = mix(uWay[i], uWay[i + 1], x - k); w.x += max(0.0, ${FAR_Z.toFixed(3)} - z) - max(0.0, z - ${NEAR_Z.toFixed(3)}); return w; }
float highAt(int age, vec2 p, float side) {
  vec2 q = p * U; float soft_ = texture2DLodEXT_(q * 22.0) - 0.5;
  if (age == 2) return 0.55 * sin(p.y * 0.1315 * 2.0 + p.x * 0.11 + uTime * 0.9) + 0.35 * sin(p.y * 0.1315 - p.x * 0.23 - uTime * 0.7) - 0.2;
  if (age == 5) return 2.6 * soft_ * side + 0.4 * sin(p.y * 0.1315 + p.x * 0.06) * side;
  if (age == 0 || age == 1) return 0.0;
  if (age == 9) return 1.0 * soft_;
  return (age == 7 ? 2.0 : 1.5) * soft_;
}
void main() {
  vec3 at = position; vec2 w = wayAt(at.z); vLand = vec2(at.x - w.y, w.x + uBehind); float side = smoothstep(6.0, 26.0, abs(vLand.x));
  vec3 flat_ = vec3(at.x, ${GROUND.toFixed(1)}, at.z); float b = length(flat_.xz) - uFront, a = highAt(uFromAge, vLand, side), c = highAt(uToAge, vLand, side);
  at.y = ${GROUND.toFixed(1)} + mix(c, a, smoothstep(-6.0, 6.0, b)) + 1.7 * exp(-b * b / 40.0) * smoothstep(2.0, 20.0, uFront);
  vAt = at; gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
}
`.replaceAll('texture2DLodEXT_(q * 22.0)', 'textureLod(uTiles, q * 22.0 / 8.0, 0.0).b');

/** One branch per age; each gives back light that has already fallen on it. `p`: metres to the right and along, `n`: noise per metre that fits into the loop. */
const FRAGMENT = /* glsl */`
uniform vec3 uKey, uSkyLight, uStarGlow; varying vec3 vAt; varying vec2 vLand;
${COMMON}${CHANCE}${HAZE}
/** Light on rough ground: brighter where it rises towards the light. */
float relief(vec2 q, float d, float deep) { return 1.0 + deep * (tile(q).b - tile(q + vec2(0.6, 0.8) * d).b); }
vec3 lit(vec3 c, float r) { return c * (uSkyLight + uKey * max(0.0, r) * 0.72); }
float line(float x, float w) { float d = fwidth(x), f = abs(fract(x - 0.5) - 0.5); return mix(1.0 - smoothstep(w - d, w + d, f), 2.0 * w, smoothstep(0.3, 0.9, d)); }

/** Leaves that lie over each other in three layers; each has its own direction and tone. Rows fit into the loop. x: its own number, y: light on it, z: its rib, w: how far away. */
vec4 leaves(vec2 p, float rows, float long_) {
  float size = ${LOOP.toFixed(1)} / rows, far = smoothstep(0.10, 0.45, fwidth(p.y) / size); vec4 top = vec4(0.5, 0.42, 0.0, far);
  for (int i = 0; i < 3; i++) {
    float n = float(i); vec2 q = p / size + vec2(0.37, 0.0) * n, id = floor(q), f = fract(q) - 0.5; id.y = mod(id.y, rows); vec2 key = id + 19.0 * n; f += 0.34 * (vec2(chance(key), chance(key + 5.0)) - 0.5);
    float a = 6.28318 * chance(key + 11.0), x = (cos(a) * f.x + sin(a) * f.y) / 0.50, y = (cos(a) * f.y - sin(a) * f.x) / (0.50 * long_), edge = (1.0 - x * x) * (1.0 - 0.35 * x) - abs(y), inside = smoothstep(0.0, 0.14, edge);
    top = mix(top, vec4(chance(key + 23.0), 0.62 + 0.16 * n + 0.30 * smoothstep(0.0, 0.10, abs(y) + 0.02) * (y > 0.0 ? 1.0 : 0.62) * smoothstep(-1.0, 0.7, x), smoothstep(0.07, 0.0, abs(y)), far), inside); top.y *= 1.0 - 0.35 * smoothstep(-0.28, 0.0, edge) * (1.0 - inside);
  }
  top.xyz = mix(top.xyz, vec3(0.5, 0.80, 0.05), far); return top;
}
vec3 city(vec2 p) {
  vec2 q = p / vec2(10.0, 860.0 / 86.0), m = p / vec2(2.5, 860.0 / 344.0); float a = line(q.x, 0.035), b = line(q.y, 0.035), fine = max(line(m.x, 0.05), line(m.y, 0.05)) * 0.22;
  float lane = floor(q.x + 0.5), way = mod(lane, 2.0) * 2.0 - 1.0, run = fract(q.y * 0.25 + way * uTime * 0.22 + chance(vec2(lane, 4.0))), car = a * smoothstep(0.90, 1.0, run) * 3.5;
  vec3 c = lit(mix(vec3(0.0075, 0.0051, 0.054), vec3(0.0232, 0.0103, 0.133), tile(p * U * 60.0).b), 1.0);
  return c + vec3(0.08, 0.66, 1.0) * (b * 0.9 + fine * 0.5) + vec3(1.0, 0.10, 0.52) * (a * 0.8 + fine * 0.3) + (way > 0.0 ? vec3(1.0, 0.82, 0.55) : vec3(1.0, 0.18, 0.30)) * car;
}
vec3 town(vec2 p) {
  vec2 q = p / vec2(1.1, 860.0 / 1024.0); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float w = fwidth(q.y), one = mix(chance(floor(q)), 0.5, smoothstep(0.3, 1.0, w)), seam = smoothstep(0.36, 0.5, max(f.x, f.y)) * (1.0 - smoothstep(0.3, 1.0, w));
  vec3 c = mix(vec3(0.070, 0.026, 0.045), vec3(0.160, 0.070, 0.070), one) * (1.0 - 0.6 * seam) * (0.7 + 0.6 * tile(p * U * 40.0).b);
  vec2 l = p / vec2(14.0, 860.0 / 62.0), id = floor(l); l = (fract(l) - 0.5) * 14.0; float far = length(l - 3.0 * (vec2(chance(id), chance(id + 5.0)) - 0.5)), lamp = exp(-far * far / 9.0) * step(0.25, chance(id + 9.0));
  return lit(c, 0.9) + vec3(1.0, 0.42, 0.11) * lamp * 0.50 * (0.5 + one);
}
vec3 sea(vec2 p, vec3 to) {
  vec2 a = vec2(p.x * 0.16, p.y * U * 17.0) + vec2(0.05, -0.09) * uTime, b = vec2(p.x * 0.42, p.y * U * 45.0) + vec2(-0.13, 0.11) * uTime; float e = 0.12, fade = 1.0 / (1.0 + length(vAt - cameraPosition) * 0.018);
  vec2 slope = vec2(tile(a + vec2(e, 0.0)).b - tile(a - vec2(e, 0.0)).b, tile(a + vec2(0.0, e)).b - tile(a - vec2(0.0, e)).b) * 1.5 + vec2(tile(b + vec2(e, 0.0)).b - tile(b - vec2(e, 0.0)).b, tile(b + vec2(0.0, e)).b - tile(b - vec2(0.0, e)).b) * 1.1;
  vec3 n = normalize(vec3(slope.x * fade * 2.2, 1.0, -slope.y * fade * 2.2)), r = reflect(to, n); float up = pow(1.0 - max(0.0, dot(-to, n)), 4.0), crest = smoothstep(0.60, 0.76, tile(a + 0.3 * tile(b).b).b) * smoothstep(0.50, 0.70, tile(b * 1.7).b);
  vec3 deep = mix(vec3(0.006, 0.060, 0.190), vec3(0.010, 0.260, 0.360), smoothstep(0.42, 0.66, tile(a).b));
  vec3 c = mix(lit(deep, 1.0), hazeAt(r) * 0.85 + uStarGlow * 0.15, clamp(up, 0.0, 0.85)) + uStarGlow * (pow(max(0.0, dot(r, uStar)), 90.0) * 2.2 + 0.35 * pow(max(0.0, dot(normalize(r.xz), normalize(uStar.xz))), 26.0) * smoothstep(0.52, 0.68, tile(b).b));
  return mix(c, uSkyLight + uKey * 0.6, crest * 0.75);
}
vec3 autumn(vec2 p) {
  vec4 l = leaves(p, 1450.0, 0.46); float big = tile(p * U * 14.0).b; vec3 c = mix(vec3(0.36, 0.055, 0.016), vec3(0.78, 0.24, 0.030), smoothstep(0.15, 0.75, l.x + 0.9 * (big - 0.5))); c = mix(c, vec3(0.86, 0.50, 0.085), smoothstep(0.70, 0.90, l.x + 0.5 * (big - 0.5)));
  return lit(c * (0.45 + 0.68 * l.y) * (1.0 + 0.25 * l.z), relief(p * U * 30.0, 0.5, 2.6));
}
vec3 meadow(vec2 p) {
  float big = tile(p * U * 12.0).b, grass = tile(vec2(p.x * 1.1, p.y * U * 74.0)).b; vec3 c = mix(vec3(0.090, 0.250, 0.060), vec3(0.560, 0.440, 0.110), smoothstep(0.38, 0.64, big + 0.22 * (grass - 0.5))); vec2 q = p * vec2(1.3, U * 140.0), id = floor(q); float dot_ = smoothstep(0.24, 0.10, length(fract(q) - 0.5)) * step(0.86, chance(id)) * (1.0 - smoothstep(0.3, 0.8, fwidth(q.y)));
  return lit(mix(c * (0.72 + 0.56 * grass), chance(id + 3.0) < 0.5 ? vec3(1.0, 0.86, 0.75) : vec3(0.85, 0.12, 0.20), dot_ * 0.85), relief(p * U * 24.0, 0.5, 2.4));
}
vec3 dunes(vec2 p) {
  float bend = 5.0 * tile(p * U * 9.0).b, ripple = sin((p.y * 6.28318 * 560.0 / 860.0) + p.x * 1.3 + bend * 3.0), w = 1.0 - smoothstep(0.35, 1.2, fwidth(p.y) * 4.0); return lit(mix(vec3(0.53, 0.235, 0.085), vec3(0.88, 0.52, 0.19), tile(p * U * 17.0).b), relief(p * U * 15.0, 0.9, 3.6) + 0.16 * ripple * w);
}
vec3 snow(vec2 p) {
  float r = relief(p * U * 19.0, 0.8, 3.4), ice = smoothstep(0.56, 0.66, tile(p * U * 11.0 + 2.0).b), spark_ = step(0.985, chance(floor(p * vec2(5.0, 4.7)))) * (0.5 + 0.5 * sin(uTime * 2.0 + 30.0 * chance(floor(p * 5.0)))) * (1.0 - smoothstep(0.1, 0.5, fwidth(p.y)));
  vec3 c = mix(vec3(0.70, 0.79, 0.98), vec3(0.19, 0.42, 0.78) * (0.8 + 0.5 * tile(p * U * 90.0).g), ice * 0.8); return lit(c, mix(r, 1.1, ice)) * 0.86 + vec3(0.9, 0.97, 1.0) * spark_ * 0.8;
}
vec3 jungle(vec2 p) {
  vec4 l = leaves(p, 980.0, 0.50); float big = tile(p * U * 15.0).b, deep = smoothstep(0.40, 0.62, tile(p * U * 47.0).b); vec3 c = mix(vec3(0.010, 0.095, 0.036), vec3(0.055, 0.300, 0.050), l.x); c = mix(c, vec3(0.34, 0.62, 0.085), smoothstep(0.72, 1.0, l.x + 0.7 * (big - 0.5)) * 0.8);
  return lit(c * (0.34 + 0.86 * l.y) * (0.62 + 0.50 * deep) * (1.0 + 0.45 * l.z), relief(p * U * 26.0, 0.5, 2.8));
}
vec3 seabed(vec2 p) {
  vec2 q = vec2(p.x * 0.20, p.y * U * 22.0); float caustic = tile(q + vec2(0.05, 0.03) * uTime).g * tile(q * 1.0 + 3.7 - vec2(0.04, 0.05) * uTime).g, ripple = sin(p.y * 6.28318 * 430.0 / 860.0 + 9.0 * tile(p * U * 12.0).b) * (1.0 - smoothstep(0.3, 1.1, fwidth(p.y) * 3.0));
  return lit(mix(vec3(0.030, 0.220, 0.240), vec3(0.160, 0.420, 0.380), tile(p * U * 18.0).b), relief(p * U * 20.0, 0.8, 2.2) + 0.12 * ripple) + vec3(0.35, 1.0, 0.85) * caustic * 2.6;
}
vec3 lava(vec2 p) {
  vec2 q = vec2(p.x * 0.155, p.y * U * 17.0), w = vec2(0.25 * tile(q * 2.0).b); float cell = tile(q + w).r, fine = tile(q * 3.0 + w).r, heat = smoothstep(0.60, 0.20, tile(p * U * 7.0 + uTime * 0.004).b) * 0.6 + 0.55, crack = smoothstep(0.36, 0.22, cell), vein = smoothstep(0.33, 0.24, fine) * 0.5;
  float flow = 0.72 + 0.28 * sin(uTime * 0.9 + p.x * 0.3 + 6.0 * tile(q * 1.0 + uTime * 0.02).b), fire = clamp((crack + vein) * heat * flow, 0.0, 1.0);
  return lit(mix(vec3(0.018, 0.008, 0.014), vec3(0.085, 0.030, 0.038), cell), relief(q * 3.0, 0.4, 2.2)) * (1.0 - fire) + mix(vec3(1.0, 0.055, 0.006), vec3(1.0, 0.66, 0.22), fire * fire) * (fire * 1.7 + 0.16 * smoothstep(0.60, 0.28, cell) * heat);
}
vec3 groundOf(int age, vec2 p, vec3 to) {
  vec3 c = vec3(0.0);
  if (age == 0) c = city(p); else if (age == 1) c = town(p); else if (age == 2) c = sea(p, to); else if (age == 3) c = autumn(p); else if (age == 4) c = meadow(p);
  else if (age == 5) c = dunes(p); else if (age == 6) c = snow(p); else if (age == 7) c = jungle(p); else if (age == 8) c = seabed(p); else c = lava(p);
  return c;
}
void main() {
  vec3 to = vAt - cameraPosition; float b = beyond(vAt); int age = b > 0.0 ? uFromAge : uToAge;
  vec3 c = age >= 10 ? vec3(0.0) : groundOf(age, vLand, normalize(to));
  if (age >= 10 && b < -14.0) discard;
  c = hazed(c, vAt) + waveLight(b) * (1.0 - mistAt(vAt)); float left = (age >= 10 ? exp(b / 2.6) : 1.0) * uLeft;
  gl_FragColor = vec4(c, left);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;
export function createGround(shared: Shared) {
  const u = {
    uTiles: shared.uTiles, uTime: shared.uTime, uFront: shared.uFront, uHaze: shared.uHaze, uThick: shared.uThick, uMist: shared.uMist, uMistHues: shared.uMistHues, uStar: shared.uStar, uStarHue: shared.uStarHue,
    uBehind: { value: 0 }, uFromAge: { value: 0 }, uToAge: { value: 0 }, /** 1, until the last ground sinks into starlight. */ uLeft: { value: 1 }, uWay: { value: WAY_TABLE.map(([s, x]) => new Vector2(Math.min(s, FAR), x)) }, uKey: { value: new Vector3() }, uSkyLight: { value: new Vector3() }, uStarGlow: { value: new Vector3() },
  };
  const looks = { vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u }, sheets = sheet(), group = new Group();
  // after everything that stands on it; at the very end the ground is stardust, and only then must the sky be behind it
  const solid = new Mesh(sheets, new ShaderMaterial(looks)), fading = new Mesh(sheets, new ShaderMaterial({ ...looks, transparent: true })); solid.renderOrder = 8; fading.renderOrder = 11;
  for (const mesh of [solid, fading]) { mesh.frustumCulled = false; group.add(mesh); }
  return {
    group,
    update(life: Life, light: Light, { from, to }: Change): void {
      u.uBehind.value = life.behind % LOOP; u.uFromAge.value = from; u.uToAge.value = to; u.uLeft.value = to >= 10 ? smoothstep(0, 0.45, landLeft(life)) : 1;
      tell(u.uKey, light.key, light.keyStrength / Math.PI); tell(u.uSkyLight, light.ambient, light.ambientStrength); tell(u.uStarGlow, light.star);
      solid.visible = to < 10; fading.visible = to >= 10 && from < 10;
    },
  };
}
