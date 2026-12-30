// The night sky of The Hoard: the sinking moon, and at the end the rising sun behind the window.
import { Vector4 } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { createBackdrop } from '../../render/backdrop.ts';
import { valuesFor, type View } from '../../render/camera.ts';
import type { Light } from '../light.ts';
import { isTall, MOON, MOON_SIZE, SUN_AT, SUN_SIZE } from '../views.ts';

/** How far below its place the sun begins: outside the picture. */
const SUN_CLIMB = 1.9;

const TOP = /* glsl */`
uniform vec4 uMoon, uSun;      // x, y, size, clearness
float cloud(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
}
vec2 onMoon(vec2 way) { return (way - vec2(uMoon.x * uShape, uMoon.y)) / uMoon.z; }
float moonDisc(float r) { return smoothstep(1.0, 1.0 - fwidth(r) * 1.5, r) * uMoon.w; }
`;
const PAINT = /* glsl */`
  vec2 m = onMoon(way);
  float r = length(m), disc = moonDisc(r);
  if (uMoon.w > 0.001) {
    c += vec3(0.42, 0.52, 0.95) * uMoon.w * (0.30 * exp(-1.7 * max(0.0, r - 1.0)) + 0.10 * exp(-0.5 * max(0.0, r - 1.0)));
    vec2 q = m * 2.1 + 5.0;
    float seas = clamp((0.55 * cloud(q) + 0.30 * cloud(q * 2.3 + 5.0) + 0.15 * cloud(q * 6.0 + 7.0) - 0.47) * 5.0, 0.0, 1.0);
    vec3 face = mix(vec3(1.0, 0.94, 0.79), vec3(0.485, 0.527, 0.791), 0.62 * seas);
    face = mix(face, vec3(0.107, 0.141, 0.479), clamp(-0.10 - 0.62 * m.x - 0.30 * m.y, 0.0, 0.8));
    c = mix(c, face, disc);
  }
  if (uSun.w > 0.001) {
    float s = length(way - vec2(uSun.x * uShape, uSun.y)) / uSun.z;
    c = mix(c, mix(vec3(1.0, 0.45, 0.20), vec3(1.0, 0.89, 0.48), smoothstep(-0.9, 0.2, uSun.y)), uSun.w * smoothstep(1.0, 1.0 - fwidth(s) * 1.5, s));
    c += vec3(1.0, 0.52, 0.16) * uSun.w * 0.45 * exp(-1.6 * max(0.0, s - 1.0));
  }
`;

export function createSky() {
  const sky = createBackdrop({ uMoon: { value: new Vector4() }, uSun: { value: new Vector4() } }, { top: TOP, cover: 'moonDisc(length(onMoon(way)))', paint: PAINT }), { uMoon, uSun } = sky.uniforms;
  return {
    mesh: sky.mesh,
    update(light: Light, seconds: number, shape: number, view: View): void {
      const size = 1 / (Math.tan(view.fov * Math.PI / 360) * view.distance), [mx, my] = valuesFor(MOON, shape) as [number, number], side = isTall(shape) ? 'tall' : 'wide';
      sky.update(light, seconds, shape);
      uMoon.value.set(mx, my - light.moonDown, MOON_SIZE[side] * size, light.moon);
      uSun.value.set(SUN_AT[side][0]!, SUN_AT[side][1]! - SUN_CLIMB * (1 - light.sun), SUN_SIZE * size, smoothstep(0, 0.04, light.sun));
    },
  };
}
