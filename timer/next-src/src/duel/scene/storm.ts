// The storm around the rift: a great whirl of cloud whose edges catch its light,
// broken towers at the horizon, and a sea of cloud below. The last cut goes
// through it, and morning is behind it. Painted by direction, so it stays where
// it is however the camera moves.
import { Vector2, Vector3, type PerspectiveCamera } from 'three';
import { type Vec3 } from '../../core/place.ts';
import { createBackdrop } from '../../render/backdrop.ts';
import type { Rgb } from '../../render/color.ts';
import { glsl } from '../../render/shine.ts';
import { TILES } from '../../render/tiles.ts';
import { unit3, sub3 } from '../../core/rig.ts';
import { DAWN, type Light } from '../light.ts';
import { HURRY, tell, type Shared } from './materials.ts';

/** The middle of the storm, high behind the giant. */
export const RIFT: Vec3 = [0, 33, -62];
/** One step of the drawing in radians. */
const STEP = 0.60;

const TOP = /* glsl */`${TILES}${HURRY}
uniform vec3 uAhead, uAcross, uUpward, uStorm0, uStorm1, uStorm2, uStorm3, uEdge, uRiftLight, uHazeNow, uFar, uCutWay, uCutLine; uniform vec2 uStops, uRift; uniform float uHeart, uBright, uTwist, uOpen, uDawn, uClear, uAbyss;
vec3 fourth(float t) { return t < uStops.x ? mix(uStorm0, uStorm1, t / uStops.x) : t < uStops.y ? mix(uStorm1, uStorm2, (t - uStops.x) / (uStops.y - uStops.x)) : mix(uStorm2, uStorm3, (t - uStops.y) / (1.0 - uStops.y)); }
float cloudAt(float r, float a) {
  float q = pow(r, 0.62) * 2.5; vec2 p = vec2(cos(a), sin(a)) * q;
  float bend = tile(p * 1.1 + vec2(5.0, 2.0)).b;
  return tile(p * 1.5 + bend * 1.4 + vec2(9.0, 0.0)).b;
}
/** Clouds that turn around the rift; the side that faces it is bright. */
vec3 whirl(vec2 p) {
  float r = length(vec2(p.x, p.y * 1.18)) + 0.02, a = atan(p.y * 1.18, p.x) + uTwist * log(r + 0.06) - uTime * 0.045;
  float c = cloudAt(r, a), lit = clamp((c - cloudAt(r * 0.90, a + uTwist * (log(r * 0.90 + 0.06) - log(r + 0.06)))) * 4.2 + 0.42, 0.0, 1.6), thick = smoothstep(0.36, 0.64, c), near = exp(-pow(r / uHeart, 1.25));
  vec3 base = fourth(clamp(r / 2.15, 0.0, 1.0)), body = base * (0.30 + 0.95 * lit) + uEdge * near * lit * 0.85, gap = mix(base * 0.45, uEdge * 1.05, clamp(near * 1.05, 0.0, 1.0));
  float middle = r / (uHeart * 0.42), pulse = 0.94 + 0.06 * sin(uTime * 1.7);
  return mix(gap, body, thick * (1.0 - 0.75 * exp(-middle * middle))) + uRiftLight * exp(-pow(r / (uHeart * 0.40), 2.0)) * uBright * pulse;
}
vec3 morning(float up, float x) {
  vec3 c = up < 0.18 ? mix(${glsl(DAWN.low)}, ${glsl(DAWN.first)}, up / 0.18) : up < 0.45 ? mix(${glsl(DAWN.first)}, ${glsl(DAWN.second)}, (up - 0.18) / 0.27) : mix(${glsl(DAWN.second)}, ${glsl(DAWN.top)}, min(1.0, (up - 0.45) / 0.55));
  float wisps = smoothstep(0.50, 0.78, tile(vec2(x * 2.2 + 3.0 + uTime * 0.02, up * 7.7)).b);
  return mix(c, vec3(1.0, 0.86, 0.72), wisps * 0.55) + vec3(1.0, 0.90, 0.58) * exp(-length(vec2(x, up * 0.9 - 0.08)) / 0.20) * 1.1;
}
/** Broken towers and peaks, layer by layer in the haze. */
vec3 towers(vec3 c, vec2 at) {
  c += uHazeNow * exp(-at.y * at.y / 0.0256) * 0.9;
  for (int i = 0; i < 3; i++) {
    float k = float(i), high = i == 0 ? 0.24 : i == 1 ? 0.16 : 0.09, size = i == 0 ? 2.1 : i == 1 ? 3.4 : 5.2, pale = i == 0 ? 0.62 : i == 1 ? 0.36 : 0.14, x = at.x * size + 7.0 * k;
    float peak = tile(vec2(x, 3.0 + k)).b, slot = x * 2.4 + k * 0.37, cell = floor(slot), stands = step(0.72, chance(vec2(cell, k))) * (0.35 + 0.65 * chance(vec2(cell, k + 7.0))) * step(abs(fract(slot) - 0.5), 0.26);
    float top = high * (peak * 1.25 - 0.22) + stands * high * 0.55, soft_ = fwidth(at.y) + 0.0015;
    c = mix(c, mix(uFar, uHazeNow, pale) * (1.0 + 0.5 * clamp(1.0 - (top - at.y) * 9.0, 0.0, 1.0)), smoothstep(-soft_, soft_, top - at.y));
  }
  return c;
}
`;
const PAINT = /* glsl */`
{
  vec3 d = normalize(uAhead + uAcross * vAt.x + uUpward * vAt.y);
  vec2 at = vec2(atan(d.x, -d.z), atan(d.y, length(d.xz))) / ${STEP.toFixed(2)}, p = at - uRift;
  if (uOpen > 0.001) {
    float off = dot(d, uCutWay) / ${STEP.toFixed(2)}, s = dot(d, uCutLine) / ${STEP.toFixed(2)}, side = off < 0.0 ? -1.0 : 1.0;
    float rough = (tile(vec2(s * 5.0, 2.0)).b - 0.5) * 0.07, wide = uOpen * (0.095 + 0.12 * clamp(s + 0.3, 0.0, 2.0)) + uClear * 1.6, open_ = smoothstep(0.0, 0.03, wide + rough * uOpen - abs(off));
    vec3 storm_ = whirl(p - vec2(side * wide * 0.8, 0.0)) * (1.0 + 1.6 * uDawn * exp(-abs(off) / 0.35));
    float up = clamp(at.y / 1.1, 0.0, 1.0), edge = exp(-abs(abs(off) - wide - rough * uOpen) / 0.04) * (1.0 - open_);
    float rays = exp(-abs(off) / 0.55) * (0.5 + 0.5 * sin(atan(at.y - 0.10, at.x) * 34.0 + 2.0 * sin(atan(at.y, at.x) * 9.0 + uTime * 0.2))) * 0.16 * uDawn;
    c = mix(storm_, morning(up, at.x), open_ * smoothstep(0.0, 0.35, uDawn + uOpen)) + vec3(1.0, 0.62, 0.22) * edge * 1.1 * uOpen + vec3(1.0, 0.70, 0.28) * rays;
  } else c = whirl(p);
  c = towers(c, at);
  if (at.y < 0.10) {
    float deep = -at.y, far_ = 1.0 / (0.06 + max(0.0, deep) * 1.6);
    float sea = tile(vec2(at.x * far_ * 0.9, far_ * 1.3 + uTime * 0.05)).b;
    vec3 below = mix(uFar * 1.1, uHazeNow, smoothstep(0.35, 0.70, sea) * 0.75 + 0.12) + vec3(1.0, 0.14, 0.015) * uAbyss * exp(-dot(at - vec2(0.0, -0.32), at - vec2(0.0, -0.32)) * 3.5) * (0.5 + sea);
    c = mix(c, below, smoothstep(0.02, -0.14, at.y));
  }
  c = hurried(c);
}
`;

export interface SkyCut { readonly way: Vec3; readonly line: Vec3; readonly open: number; readonly dawn: number; readonly clear: number }
export function createStorm(shared: Shared) {
  const v = () => ({ value: new Vector3() }), n = (value = 0) => ({ value });
  const own = { uTiles: shared.uTiles, uHurry: shared.uHurry, uAhead: v(), uAcross: v(), uUpward: v(), uStorm0: v(), uStorm1: v(), uStorm2: v(), uStorm3: v(), uEdge: v(), uRiftLight: v(), uHazeNow: v(), uFar: v(), uCutWay: v(), uCutLine: v(), uStops: { value: new Vector2() }, uRift: { value: new Vector2() }, uHeart: n(1), uBright: n(), uTwist: n(), uOpen: n(), uDawn: n(), uClear: n(), uAbyss: n() };
  const sky = createBackdrop(own, { top: TOP, paint: PAINT }), none: Rgb = [0, 0, 0];
  return {
    mesh: sky.mesh,
    update(light: Light, camera: PerspectiveCamera, seconds: number, shape: number, progress: number, cut: SkyCut): void {
      const e = camera.matrixWorld.elements, half = Math.tan(camera.fov * Math.PI / 360), eye: Vec3 = [e[12]!, e[13]!, e[14]!], to = unit3(sub3(RIFT, eye));
      own.uAcross.value.set(e[0]!, e[1]!, e[2]!).multiplyScalar(half * shape); own.uUpward.value.set(e[4]!, e[5]!, e[6]!).multiplyScalar(half); own.uAhead.value.set(-e[8]!, -e[9]!, -e[10]!);
      own.uRift.value.set(Math.atan2(to[0], -to[2]) / STEP, Math.atan2(to[1], Math.hypot(to[0], to[2])) / STEP);
      tell(own.uStorm0, light.storm0); tell(own.uStorm1, light.storm1); tell(own.uStorm2, light.storm2); tell(own.uStorm3, light.storm3); tell(own.uEdge, light.edge); tell(own.uRiftLight, light.rift); tell(own.uHazeNow, light.haze); tell(own.uFar, light.far);
      own.uStops.value.set(light.stormA, light.stormB); own.uHeart.value = light.heart; own.uBright.value = light.bright; own.uTwist.value = light.twist; own.uAbyss.value = 0.55 + 0.45 * progress;
      own.uCutWay.value.set(...cut.way); own.uCutLine.value.set(...cut.line); own.uOpen.value = cut.open; own.uDawn.value = cut.dawn; own.uClear.value = cut.clear;
      sky.update({ skyTop: none, skyMid: none, skyLow: none, stars: 0 }, seconds, shape);
    },
  };
}
