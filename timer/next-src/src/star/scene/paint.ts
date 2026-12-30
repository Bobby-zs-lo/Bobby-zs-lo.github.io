// The code that paints the sky, the living star and its last burst, all in one
// go: so their light is added up as light, and nothing is painted twice.
import { CHANCE } from '../../render/noise.ts';
import { TILES } from '../../render/tiles.ts';

export const HEAVEN_VERTEX = /* glsl */`
varying vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`;
const TOP = /* glsl */`
uniform float uTime, uShape, uHorizon;
uniform vec3 uRing;                    // its middle in halves of the height of the picture, and its inner radius
uniform vec3 uSky[4], uNebula, uRiver; uniform vec2 uSkyAt; uniform float uMist, uGiven, uTall;
uniform vec3 uStar[5], uStarAt, uFace; // mean heat, how uneven, how fine
uniform float uSize, uBeat, uWhite;    // radius as a part of the ring, the beat of the last seconds, how white it burns when it sinks
uniform vec3 uCrownIn, uCrownOut; uniform float uLong, uRays, uCrown;
uniform float uOpen, uNew;             // how far the burst has opened, and the new star
varying vec2 vAt;
${CHANCE}${TILES}
/** Bright by its coldest places, white by its hottest. */
vec3 heat(float t) {
  vec3 c = mix(uStar[0], uStar[1], clamp(t / uStarAt.x, 0.0, 1.0));
  c = mix(c, uStar[2], clamp((t - uStarAt.x) / (uStarAt.y - uStarAt.x), 0.0, 1.0)); c = mix(c, uStar[3], clamp((t - uStarAt.y) / (uStarAt.z - uStarAt.y), 0.0, 1.0));
  return mix(c, uStar[4], clamp((t - uStarAt.z) / (1.0 - uStarAt.z), 0.0, 1.0));
}
/** Four long and four short needles of light. */
float needles(vec2 p, float thin, float long_, float short_, float falls) {
  float all = 0.0;
  for (int k = 0; k < 4; k++) {
    float a = float(k) * 0.7853982, reach = k == 0 || k == 2 ? long_ : short_;
    vec2 d = vec2(cos(a), sin(a));
    all += exp(-abs(p.x * d.y - p.y * d.x) / thin) * pow(clamp(1.0 - abs(dot(p, d)) / reach, 0.0, 1.0), falls);
  }
  return all;
}
`;
const SKY = /* glsl */`
vec3 heaven(vec2 way) {
  float up = clamp((vAt.y - uHorizon) / (1.0 - uHorizon), 0.0, 1.0);
  vec3 c = up < uSkyAt.x ? mix(uSky[0], uSky[1], up / uSkyAt.x) : up < uSkyAt.y ? mix(uSky[1], uSky[2], (up - uSkyAt.x) / (uSkyAt.y - uSkyAt.x)) : mix(uSky[2], uSky[3], (up - uSkyAt.y) / (1.0 - uSkyAt.y));
  vec2 p = way * 2.3 + vec2(uTime * 0.010, 0.0);
  vec2 veil = vec2(tile(p * 0.75 + 5.0).b, tile(p.yx * 0.80 + 31.0).b);
  float drift = tile(p + veil * 1.5 + 3.0).b;
  c += uNebula * 0.9 * smoothstep(0.42, 0.72, drift) * uMist;
  float sx = vAt.x, sy = vAt.y, middle = uTall > 0.5 ? 0.50 * sin(sy * 2.1 + 0.3) - 0.10 : 0.42 * sin(sy * 1.7 - 0.5) + 0.04, half_ = uTall > 0.5 ? 0.46 + 0.10 * sin(sy * 5.0) : 0.27 + 0.06 * sin(sy * 5.0);
  float side = (sx - middle) / half_, bed = exp(-side * side);                                    // the river of stars, as in star/heaven.ts
  float band = bed * (0.25 + 1.05 * tile(p * 1.6 + veil + 17.0).b), lanes = smoothstep(0.48, 0.66, tile(p * 1.25 - veil * 1.4 + 9.0).b) * 0.75;
  return c + uRiver * band * (1.0 - lanes) * 0.42 * uGiven;
}
`;
const STAR = /* glsl */`
/** Boiling cells, bright threads, dark spots and a glowing rim. Two pictures take turns in being pushed along, so the surface flows and never tears. */
vec3 face(vec2 q) {
  float r = min(length(q), 1.0), z = sqrt(1.0 - r * r), rim = pow(1.0 - z, 2.6);
  vec2 u = q * (r > 0.001 ? asin(r) / r : 1.0), turn = vec2(uTime * 0.020, uTime * 0.007);
  vec2 warp = vec2(tile(u * 2.4 + 3.0 + turn).b, tile(u * 2.4 + vec2(11.0, 5.0) - turn).b) - 0.5, at = u * uFace.z + warp * 2.2 + turn;
  vec2 push = (vec2(tile(at * 0.45 + 2.0).b, tile(at * 0.45 + 7.3).b) - 0.5) * 2.6;
  float a = fract(uTime / 11.0), b = fract(uTime / 11.0 + 0.5), swap = abs(1.0 - 2.0 * a);
  vec2 one = at + push * (a - 0.5), two = at + push * (b - 0.5) + vec2(3.7, 1.9);
  float big = mix(tile(one).r, tile(two).r, swap), fine = mix(tile(one * 2.9 + 7.0).r, tile(two * 2.9 + 7.0).r, swap);
  float flow = pow(max(0.0, 1.0 - abs(2.0 * tile(u * 3.1 + warp * 3.6 + turn * 1.6).b - 1.0) * 1.35), 2.2), broad = tile(u * 1.5 + 21.0 + turn * 0.5).b;
  float hot = 0.46 * big + 0.34 * fine + 0.42 * flow;
  float t = clamp(uFace.x + uWhite + 0.06 * uBeat + (hot - 0.62) * uFace.y + (broad - 0.48) * uFace.y * 1.7 + rim * 0.42, 0.0, 1.0);
  return heat(t) * (1.0 + 0.25 * rim);
}
vec3 crown(vec2 p, float r) {
  float over = max(0.0, r - uSize);
  vec2 d = p / max(r, 0.0001);
  float ray = 0.40 + 1.0 * pow(tile(d * 5.0 + 9.0 + uTime * 0.05).b, 1.6) + 1.1 * pow(tile(d * 19.0 + 40.0 - uTime * 0.07).b, 3.0);
  float light = exp(-over / (uLong * ray)) * 0.62 + exp(-over / (uLong * 3.2)) * 0.30 + exp(-over / 0.035) * 0.55;
  light *= smoothstep(2.5, 1.4, r) * uCrown * (1.0 + 0.22 * uBeat);
  vec3 c = light * mix(uCrownIn, uCrownOut, smoothstep(0.0, uLong * 2.6, over));
  if (uRays > 0.01) c += needles(p, 0.012 + 0.010 * uSize, uRays * (1.0 + 0.04 * sin(uTime * 0.9)), uRays * 0.45, 2.2) * 0.9 * uCrownIn * uCrown;
  return c;
}
`;
const BURST = /* glsl */`
/** Shells of coloured light around a small new star. They open outwards, so everything in them is drawn in their own measure. */
vec3 burst(vec2 p, float r) {
  float open = max(uOpen, 0.02) * 1.22, rq = r / open;
  vec2 q = p / open, drift = vec2(uTime * 0.006, 0.0);
  float bend = tile(q * 1.3 + 4.0 + drift).b - 0.5, turn = tile(q * 1.6 + vec2(14.0, 2.0) - drift).b - 0.5, d = rq * (1.0 + 0.55 * bend);
  vec2 u = q + 0.9 * vec2(turn, bend), way = p / max(r, 0.0001);
  float threads = pow(tile(u * 2.6 + 20.0).g * 1.12, 1.5), cloud = tile(u * 2.0 + 8.0 - drift).b, streaks = pow(tile(way * 26.0 + 60.0).b, 2.0) * 1.0 + pow(tile(way * 60.0 + 90.0).b, 3.0) * 1.1, body = 0.22 * cloud + 1.05 * threads + 0.55 * streaks * cloud;
  vec3 c = vec3(0.0);
#define SHELL(at, wide, color, power) { float e = (d - at) / wide; c += exp(-e * e) * power * body * color; }
  SHELL(0.34, 0.20, vec3(0.078, 0.745, 1.0), 0.50) SHELL(0.62, 0.22, vec3(0.039, 0.584, 0.479), 0.62) SHELL(0.92, 0.22, vec3(1.0, 0.565, 0.102), 0.85)
  SHELL(1.22, 0.26, vec3(1.0, 0.144, 0.209), 0.85) SHELL(1.62, 0.34, vec3(0.434, 0.069, 0.745), 0.60) SHELL(2.05, 0.40, vec3(0.069, 0.069, 0.745), 0.42)
  float a = (d - 1.02) / 0.035, b = (d - 1.46) / 0.03;
  c += (exp(-a * a) * (0.25 + 0.9 * cloud) + exp(-b * b) * (0.1 + 0.6 * cloud)) * 0.75 * vec3(1.0, 0.815, 0.527);
  c *= smoothstep(2.5, 1.55, rq) * smoothstep(-1.55, -0.95, p.y) * smoothstep(0.0, 0.12, uOpen) * mix(1.5, 1.0, uOpen);      // it stays above the clouds
  vec3 heart = (exp(-r / 0.11) * 1.1 + exp(-r / 0.36) * 0.34) * uNew * vec3(0.521, 0.776, 1.0);
  heart += needles(p, 0.012, 0.95, 0.42 + 0.03 * sin(uTime * 1.1), 2.0) * uNew * vec3(0.737, 0.871, 1.0);
  c += heart;
  return mix(c, vec3(1.18, 1.27, 1.3), clamp((0.055 * uNew - r) / fwidth(r) + 0.5, 0.0, 1.0));
}
`;
export const HEAVEN = /* glsl */`${TOP}${SKY}${STAR}${BURST}
void main() {
  vec2 way = vec2(vAt.x * uShape, vAt.y), p = (way - uRing.xy) / uRing.z;
  float r = length(p), inside = uSize > 0.002 ? clamp((uSize - r) / fwidth(r) + 0.5, 0.0, 1.0) : 0.0;
  vec3 c = vec3(0.0);
  if (inside < 1.0) {
    c = heaven(way);
    if (uCrown > 0.002) c += crown(p, r);
    if (uOpen > 0.001) c += burst(p, r);
  }
  if (inside > 0.0) c = mix(c, face(p / uSize), inside);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;
