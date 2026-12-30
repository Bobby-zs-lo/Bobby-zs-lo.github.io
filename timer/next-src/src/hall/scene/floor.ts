// The polished floor: a great star of inlaid stone and gold, the light of the windows lying on it
// in colours, and the whole hall upside down in its shine.
import { ShaderMaterial, type Matrix4, type Texture } from 'three';
import { WINDOW } from '../place.ts';
import { COMMON, PAINT, type Shared } from './shared.ts';

const VERTEX = /* glsl */`
attribute vec4 light; attribute float aBay; attribute vec3 aTiles, aShine;
varying vec3 vAt, vLight, vShine; varying vec2 vHere; flat varying vec3 vTiles;
${COMMON}
void main() {
  vec4 l = light * light; float s = sin(aBay * STEP), c = cos(aBay * STEP);
  vHere = vec2(position.x, -position.z); vAt = vec3(position.x * c - position.z * s, position.y, position.x * s + position.z * c); vTiles = aTiles; vShine = aShine;
  vLight = l.x * uLamps[0] + l.y * uLamps[1] * 0.16 * vec3(0.8, 0.7, 1.0) + l.z * uLamps[2] + l.w * uLamps[3] * caught(vAt.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`;
const FRAGMENT = /* glsl */`
uniform sampler2D uMirrored; uniform mat4 uSeen; uniform vec3 uStands;
varying vec3 vAt, vLight, vShine; varying vec2 vHere; flat varying vec3 vTiles;
${PAINT}
const float TAU = 6.2831853;
float px;                                                                          // size of a point of the screen, in metres
float fill(float d) { return smoothstep(px, -px, d); }
float line(float d, float wide) { return smoothstep(wide + px, wide - px, abs(d)) * min(1.0, wide / px + 0.35); }
/** Distance to the edge of a star with n long points; below 0 inside. */
float star(float r, float a, float n, float outer, float inner, float turn) {
  float half_ = 3.14159265 / n, w = abs(mod(a + turn * half_ + half_, 2.0 * half_) - half_);
  vec2 p = r * vec2(cos(w), sin(w)), tip = vec2(outer, 0.0), notch = inner * vec2(cos(half_), sin(half_)), way = notch - tip;
  return dot(p - tip, normalize(vec2(-way.y, way.x))) * (way.x < 0.0 ? -1.0 : 1.0);
}
/** The mirror's picture, a little blurred, more so up and down: that is how light smears on a polished floor. */
vec3 polished(vec2 at) {
  vec3 c = vec3(0.0); float sum = 0.0;
  for (int i = -3; i <= 3; i++) { float k = float(i), w = exp(-k * k * 0.16); vec3 one = pow(texture2D(uMirrored, at + vec2(0.0, 0.0050 * k), 1.6).rgb, vec3(2.1)); c += one * w; sum += w; }
  c /= sum; return c * (1.0 + 0.7 * dot(c, vec3(0.33)));
}
struct Inlay { vec3 stone; float gold; };
Inlay pattern(vec2 at) {
  float r = length(at), a = atan(at.x, -at.y), bay = a / STEP;
  vec3 night = vec3(0.020, 0.024, 0.085), blue = vec3(0.045, 0.060, 0.20), pale = vec3(0.34, 0.31, 0.46), wine = vec3(0.12, 0.022, 0.075);
  vec3 c = night; float g = 0.0, d;
  if (r < 9.4) {
    c = mix(night, blue, step(0.0, sin(a * 24.0)) * 0.55);                         // rays between the points
    d = star(r, a, 12.0, 8.9, 4.4, 1.0); c = mix(c, blue * 1.25, fill(d)); g = max(g, line(d, 0.016));
    d = star(r, a, 12.0, 7.4, 2.9, 0.0); c = mix(c, wine, fill(d)); g = max(g, line(d, 0.020));
    d = star(r, a, 6.0, 6.2, 1.9, 0.0); { float w = abs(mod(a + TAU / 12.0, TAU / 6.0) - TAU / 12.0), s = step(0.0, sin(a * 6.0)); c = mix(c, mix(pale, pale * 0.45, s), fill(d)); } g = max(g, line(d, 0.024));
    d = r - 1.15; c = mix(c, night, fill(d)); g = max(g, line(d, 0.030)); g = max(g, line(r - 0.95, 0.015));
    d = star(r, a, 8.0, 0.86, 0.36, 0.0); g = max(g, fill(d));
  } else if (r < 10.9) {                                                           // a ring of diamonds
    c = pale * 0.62; float k = fract(bay * 4.0) - 0.5; d = (abs(k) * 1.33 + abs(r - 10.15) * 0.95) - 0.50; c = mix(c, night, fill(d)); g = max(g, line(d, 0.022));
    g = max(g, fill(star(length(vec2(k * 1.33, r - 10.15)), atan(k * 1.33, r - 10.15), 4.0, 0.24, 0.08, 0.0)));
  } else {                                                                         // slabs towards the windows
    vec2 k = vec2(bay * 6.0, (r - 10.9) / 1.02); float odd = mod(floor(k.x) + floor(k.y), 2.0); c = mix(night * 1.1, blue * 0.85, odd);
    vec2 e = abs(fract(k) - 0.5); g = max(g, line((0.5 - e.y) * 1.02, 0.010)); g = max(g, line((0.5 - e.x) * r * STEP / 6.0, 0.010));
  }
  g = max(g, max(line(r - 9.4, 0.030), line(r - 10.9, 0.030))); g = max(g, max(line(r - 9.58, 0.012), line(r - 10.72, 0.012)));
  return Inlay(c, g);
}
/** The light of the own window as it lies on the floor: long, soft, and wider the further it falls. */
vec3 pool() {
  float out_ = ${(16 + WINDOW.deep).toFixed(2)} - vHere.y, high = out_ * 1.02, soft_ = clamp(1.6 + out_ * 0.22, 1.6, 4.6);
  vec2 p = vec2(vHere.x / (${WINDOW.wide.toFixed(2)} * (1.0 + out_ * 0.012)) + 0.5, (high - ${WINDOW.sill.toFixed(2)}) / ${WINDOW.high.toFixed(2)});
  float in_ = smoothstep(-0.02, 0.07, p.x) * smoothstep(1.02, 0.93, p.x) * smoothstep(-0.01, 0.04, p.y) * smoothstep(1.02, 0.80, p.y);
  return textureLod(uGlass, onSheet(vTiles.y, clamp(p, 0.01, 0.99)), soft_).rgb * in_ * (1.0 - 0.45 * p.y) * vShine.y;
}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away); float far = length(away);
  px = max(fwidth(vAt.x), fwidth(vAt.z)) * 0.75;
  Inlay in_ = pattern(vAt.xz); vec4 vein = tile(vAt.xz * 0.55), fine = tile(vAt.xz * 2.7);
  vec3 stone = in_.stone * (0.60 + 0.75 * vein.b) + vec3(0.10, 0.09, 0.15) * smoothstep(0.62, 0.95, tile(vAt.xz * 0.35 + vein.b * 0.4).g) * 0.35;
  vec2 to = vAt.xz - uStands.xy; float shadow = 1.0 - uStands.z * 0.72 * exp(-dot(to, to) * 2.6);
  vec2 back = normalize(uStands.xy + vec2(0.0001)) * -1.0; float along = dot(to, back), wide = length(to - back * along) / (0.34 + 0.10 * max(along, 0.0));
  float falls = 1.0 - uStands.z * 0.55 * smoothstep(1.0, 0.35, wide) * smoothstep(-0.3, 0.2, along) * smoothstep(4.2, 0.6, along);
  vec3 e = vLight * shadow + pool() * uLamps[1] * 1.5 * shadow * falls, c = stone * e;
  vec2 bump = (fine.rg - 0.5) * 0.0007 + (vein.rg - 0.5) * 0.0018;
  vec4 s = uSeen * vec4(vAt.x + bump.x * far, vAt.y, vAt.z + bump.y * far, 1.0);
  vec3 other = polished(s.xy / s.w);
  float edge = pow(1.0 - max(v.y, 0.0), 4.0), shine = mix(0.16, 0.86, edge) * (0.78 + 0.3 * fine.b);
  c = c * (1.0 - 0.5 * edge) + other * shine * mix(vec3(0.86, 0.88, 1.0), vec3(1.0, 0.78, 0.42) * 1.25, in_.gold);
  c += in_.gold * uGold * (e * 0.55 + 0.010);
  gl_FragColor = seen(c, far);
}
`;
export function floorMaterial(shared: Shared, mirror: { readonly uMirrored: { value: Texture }; readonly uSeen: { value: Matrix4 } }): ShaderMaterial {
  return new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: { ...shared, ...mirror } });
}

const YARD_VERTEX = /* glsl */`
attribute vec4 light; varying vec3 vAt, vLight;
${COMMON}
void main() { vec4 l = light * light; vAt = position; vLight = l.x * uFires[0] + l.y * uFires[1] + l.z * uFires[2] + l.w * uFires[3]; vLight /= 1.0 + 0.42 * max(vLight.r, max(vLight.g, vLight.b)); gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }
`;
/** The yard before the doors, wet from rain. */
const YARD = /* glsl */`
uniform sampler2D uMirrored; uniform mat4 uSeen; varying vec3 vAt, vLight;
${PAINT}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away); float far = length(away);
  vec2 p = vAt.xz / 1.25; p.x += 0.5 * mod(floor(p.y), 2.0); vec2 e = abs(fract(p) - 0.5), w = fwidth(p) + 0.001; float gap = max(smoothstep(0.485 - w.x, 0.485, e.x), smoothstep(0.482 - w.y, 0.482, e.y)) * exp(-far * 0.03);
  float tone = fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453), wet = smoothstep(0.36, 0.60, tile(vAt.xz * 0.13).b + 0.05 - gap * 0.3), grain = tile(vAt.xz * 1.9).b;
  vec3 stone = vec3(0.16, 0.17, 0.30) * (0.62 + 0.42 * tone) * (0.65 + 0.7 * grain) * (1.0 - 0.62 * gap) * mix(1.0, 0.55, wet);
  vec2 bump = (tile(vAt.xz * 1.1).rg - 0.5) * mix(0.040, 0.004, wet);
  vec4 s = uSeen * vec4(vAt.x + bump.x * far * 0.4, vAt.y, vAt.z + bump.y * far * 0.4, 1.0);
  vec3 other = pow(texture2D(uMirrored, s.xy / s.w).rgb, vec3(2.1)); other *= 1.0 + 0.7 * dot(other, vec3(0.33));
  float edge = pow(1.0 - max(v.y, 0.0), 4.0);
  gl_FragColor = seen(stone * vLight + other * mix(0.10, 0.62, edge) * mix(0.35, 1.0, wet), far);
}
`;
export const yardMaterial = (shared: Shared, mirror: { readonly uMirrored: { value: Texture }; readonly uSeen: { value: Matrix4 } }): ShaderMaterial => new ShaderMaterial({ vertexShader: YARD_VERTEX, fragmentShader: YARD, uniforms: { ...shared, ...mirror } });
