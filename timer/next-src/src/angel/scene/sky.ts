// The sky over the lake, painted by direction, so that the picture in the ice is
// the same sky: stars, northern lights, clouds, three ranges of mountains, the
// sun, and the line along which the last cut opens the night.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Rgb } from '../../render/color.ts';
import { CHANCE } from '../../render/noise.ts';
import { TILES } from '../../render/tiles.ts';
import { dawnAt, nightOpensAt, slashAt } from '../finale.ts';
import { glsl } from '../../render/shine.ts';
import type { Life } from '../life.ts';
import { MORNING, type Light } from '../light.ts';
import { DIM, tell, type Shared } from './materials.ts';

/** The sky of the morning that lies behind the night. */
const DAY = `const vec3 MORNING_SKY[5] = vec3[5](${[MORNING.sky0, MORNING.sky1, MORNING.sky2, MORNING.sky3, MORNING.sky4].map(glsl).join(', ')}); const vec3 MORNING_AT = ${glsl([MORNING.skyA, MORNING.skyB, MORNING.skyC])};`;
const VERTEX = /* glsl */`
varying vec3 vWay;
void main() {
  gl_Position = vec4(position.xy, 0.9999, 1.0);
  vWay = transpose(mat3(viewMatrix)) * vec3((position.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (position.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0);
}
`;
/** Numbers of the drawing (sky.py): \`s\` is a place in its picture, 1 at the edge of an upright phone; the shore lies at SHORE. */
const FRAGMENT = /* glsl */`
uniform vec3 uSky[5], uSkyAt, uAuroraLow, uAuroraHigh, uCloud, uFar, uNear, uLit, uSunColor; uniform float uStars, uAurora, uClouds, uSun, uTime, uSlash, uOpen, uDawn;
varying vec3 vWay;
${CHANCE}${TILES}${DIM}
const float SHORE = -0.13;
${DAY}
vec3 ramp(float h) {
  vec3 c = mix(uSky[0], uSky[1], smoothstep(0.0, uSkyAt.x, h));
  c = mix(c, uSky[2], smoothstep(uSkyAt.x, uSkyAt.y, h)); c = mix(c, uSky[3], smoothstep(uSkyAt.y, uSkyAt.z, h)); return mix(c, uSky[4], smoothstep(uSkyAt.z, 1.0, h));
}
vec3 morning(float h) { vec3 c = mix(MORNING_SKY[0], MORNING_SKY[1], smoothstep(0.0, MORNING_AT.x, h)); c = mix(c, MORNING_SKY[2], smoothstep(MORNING_AT.x, MORNING_AT.y, h)); c = mix(c, MORNING_SKY[3], smoothstep(MORNING_AT.y, MORNING_AT.z, h)); return mix(c, MORNING_SKY[4], smoothstep(MORNING_AT.z, 1.0, h)); }
/** One star in every cell, small ones and a few great ones with rays. */
float stars(vec2 p, float px) {
  float all = 0.0;
  for (int i = 0; i < 2; i++) {
    float size = i == 0 ? 0.021 : 0.075; vec2 q = p / size, k = floor(q), f = fract(q); float seed = float(i) * 7.0;
    vec2 at = 0.2 + 0.6 * vec2(chance(k + seed), chance(k + 13.0 + seed)); float one = chance(k + 29.0 + seed), power = i == 0 ? pow(one, 6.0) : step(0.88, one) * 1.1, r = length(f - at) * size;
    power *= 0.82 + 0.18 * sin(uTime * (0.6 + one) + one * 40.0);
    all += power * (smoothstep(px * 1.5, px * 0.3, r) + (i == 1 ? 0.35 * exp(-r / px * 0.30) + 0.5 * smoothstep(px * 0.9, 0.0, min(abs(f.x - at.x), abs(f.y - at.y)) * size) * smoothstep(px * 11.0, 0.0, r) : 0.0));
  }
  return all;
}
vec3 curtains(vec2 s) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float n = float(i), y0 = i == 0 ? 0.10 : i == 1 ? 0.42 : 0.74, tall = i == 0 ? 0.55 : i == 1 ? 0.75 : 0.60, w = i == 0 ? 0.9 : i == 1 ? 1.0 : 0.55;
    float x = s.x + 0.20 * sin(s.y * 4.0 + n * 2.0 + uTime * 0.05), base = y0 + 0.16 * sin(x * 2.6 + n * 1.9 + uTime * 0.07) + 0.07 * sin(x * 6.1 + n - uTime * 0.11) - 0.10 * (n - 1.0) * x, h = (s.y - base) / tall;
    if (h < -0.25 || h > 1.6) continue;
    float rays = 0.45 + 1.1 * tile(vec2(x * 17.0 + 5.0 * n + uTime * 0.10, s.y * 0.5 + n)).b * (0.3 + 1.1 * tile(vec2(x * 3.0 + n - uTime * 0.03, s.y * 0.4 + 4.0)).b);
    float fall = h > 0.0 ? exp(-h * 3.2) : exp(h * 26.0);
    c += fall * rays * w * mix(uAuroraLow, uAuroraHigh, smoothstep(0.05, 0.75, h));
  }
  return c * uAurora * 0.72;
}
/** Height of a range over the shore, and how much snow lies there. */
vec2 range(vec2 s, float high, float scale, float seed) {
  float x = s.x * scale, line = SHORE + high * (0.30 + 1.45 * abs(2.0 * tile(vec2(x * 0.55 + seed, seed)).a - 0.55) + 0.35 * (tile(vec2(x * 2.2 + seed, seed * 2.0)).b - 0.5)) * (0.72 + 0.40 * min(abs(s.x), 2.0));
  float deep = line - s.y, slope = tile(vec2(x * 2.6 + deep * 26.0, deep * 15.0 + seed)).b * 0.7 + tile(vec2(x * 7.0 - deep * 40.0, deep * 34.0)).g * 0.45;
  return vec2(deep, smoothstep(0.40, 0.62, slope) * smoothstep(high * 1.15, 0.0, deep));
}
void main() {
  float high = vWay.y / length(vWay.xz), turn = atan(vWay.x, -vWay.z); vec2 s = vec2(turn / 0.215, (high - 0.061) / 0.466), px = fwidth(vec2(turn, high));
  vec3 n_ = normalize(vWay); vec2 dome = n_.xz / (1.0 + max(n_.y, 0.0));          // the same everywhere, also straight above
  vec3 c = ramp(clamp((s.y - SHORE) / 1.25, 0.0, 1.0));
  if (uStars > 0.01) c += vec3(0.82, 0.90, 1.0) * stars(dome, max(length(dFdx(dome)), length(dFdy(dome)))) * uStars * smoothstep(0.0, 0.7, s.y);
  if (uAurora > 0.01) c += curtains(s);
  vec2 sun = vec2(s.x, s.y / 0.462 + 0.16); float r = length(sun), a = atan(sun.y, sun.x);
  if (uSun > 0.01) {
    float beams = smoothstep(0.36, 0.70, 0.6 * tile(vec2(a * 4.5, 1.5 + uTime * 0.012)).b + 0.4 * tile(vec2(a * 11.0, 3.5 - uTime * 0.02)).b);
    c += uSunColor * uSun * (1.5 * uSun * exp(-r * r / 0.04) + 0.55 * exp(-r / 0.50) + 0.55 * uSun * beams * exp(-r / 1.25));
  }
  vec2 q = vec2(s.x * 0.75 + uTime * 0.004, s.y * 5.2); vec4 cloud = tile(q + 0.35 * tile(q * 0.8).b);
  float puff = smoothstep(0.42, 0.74, cloud.b * 0.72 + tile(q * 2.3 + 2.0).b * 0.30) * smoothstep(1.05, 0.10, s.y) * uClouds, lit = smoothstep(0.35, 0.75, tile(q + vec2(0.03, 0.16)).b);
  c = mix(c, mix(uCloud * 0.72, uCloud * 1.15 + 0.05 + uSunColor * uSun * 0.35 * exp(-r / 0.9), lit), puff * 0.62);
  // the last cut leaves a line of light in the night; it opens, and behind it is the morning
  if (uSlash > 0.0 && uDawn < 1.0) {
    vec2 q2 = s - vec2(0.0, 0.40); float across = abs(dot(q2, normalize(vec2(-0.62, 0.78)))), along = dot(q2, normalize(vec2(0.78, 0.62))), drawn = smoothstep(-2.6 + 6.0 * uSlash, -3.2 + 6.0 * uSlash, along), wide = 0.006 + 2.6 * uOpen * uOpen;
    c = mix(c, morning(clamp((s.y - SHORE) / 1.25, 0.0, 1.0)), smoothstep(wide, wide * 0.82, across) * drawn);
    c += vec3(1.0, 0.72, 0.30) * drawn * (1.0 - uOpen) * (1.2 * exp(-abs(across - wide) / 0.010) + 0.35 * exp(-max(0.0, across - wide) / 0.10));
  }
  for (int i = 0; i < 3; i++) {
    float n = float(i); vec2 hill = range(s, i == 0 ? 0.150 : i == 1 ? 0.105 : 0.055, i == 0 ? 2.2 : i == 1 ? 3.4 : 5.5, i == 0 ? 3.0 : i == 1 ? 8.0 : 14.0);
    vec3 body = mix(mix(uFar, uNear, (n + 0.4) / 2.6), uLit, hill.y * (0.62 - 0.14 * n));
    body = mix(body, uSky[0], smoothstep(0.075, 0.0, s.y - SHORE) * 0.50);
    c = mix(c, body, smoothstep(-px.y * 1.6, px.y * 1.6, hill.x));
  }
  gl_FragColor = vec4(dimmed(min(c, vec3(1.4))), 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;
export function createSky(shared: Shared) {
  const geometry = new BufferGeometry(), vec = () => ({ value: new Vector3() }), num = () => ({ value: 0 });
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = { uTiles: shared.uTiles, uTime: shared.uTime, uDim: shared.uDim, uSky: { value: Array.from({ length: 5 }, () => new Vector3()) }, uSkyAt: vec(), uAuroraLow: vec(), uAuroraHigh: vec(), uCloud: vec(), uFar: vec(), uNear: vec(), uLit: vec(), uSunColor: vec(), uStars: num(), uAurora: num(), uClouds: num(), uSun: num(), uSlash: num(), uOpen: num(), uDawn: num() };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 10;             // after the solid things, so that hidden sky costs nothing
  return {
    mesh,
    update(life: Life, light: Light): void {
      const skies: readonly Rgb[] = [light.sky0, light.sky1, light.sky2, light.sky3, light.sky4];
      skies.forEach((c, i) => u.uSky.value[i]!.set(...c)); u.uSkyAt.value.set(light.skyA, light.skyB, light.skyC);
      tell(u.uAuroraLow, light.auroraLow); tell(u.uAuroraHigh, light.auroraHigh); tell(u.uCloud, light.cloud); tell(u.uFar, light.far); tell(u.uNear, light.near); tell(u.uLit, light.lit); tell(u.uSunColor, light.sunColor);
      u.uStars.value = light.stars; u.uAurora.value = light.aurora; u.uClouds.value = light.clouds; u.uSun.value = light.sun;
      u.uSlash.value = life.finaleMs > 0 ? slashAt(life.finaleMs) : 0; u.uOpen.value = life.finaleMs > 0 ? nightOpensAt(life.finaleMs) : 0; u.uDawn.value = life.finaleMs > 0 ? dawnAt(life.finaleMs) : 0;
    },
  };
}
