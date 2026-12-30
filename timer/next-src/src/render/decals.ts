// Shapes of light in the air: crescents, slashes, shock rings, impact stars and
// halos. Each is one flat square somewhere in space, and all are one drawing.
import { BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from 'three';
import type { Vec3 } from '../core/place.ts';
import type { Rgb } from './color.ts';
import { CHANCE } from './noise.ts';
import { OVER } from './over.ts';

/** What a square shows. */
export const INK = { crescent: 0, slash: 1, ring: 2, star: 3, halo: 4, sign: 5 } as const;
export type Ink = keyof typeof INK;
export interface Decal {
  readonly ink: Ink; readonly at: Vec3;
  /** From the middle to the right edge and to the upper edge. */
  readonly x: Vec3; readonly y: Vec3;
  readonly color: Rgb; readonly power: number;
  /** 0 to 1: how far its life has gone. */
  readonly age: number; readonly seed?: number;
  /** Lies so much nearer to the eye without looking larger, so that it is not hidden by what it hits. 0 to 1. */
  readonly pull?: number;
}

const VERTEX = /* glsl */`
attribute vec3 aAt, aX, aY; attribute vec4 aInk, aLook;
varying vec2 vP; varying vec4 vInk; varying vec3 vLook;
void main() {
  vP = position.xy; vInk = aInk; vLook = aLook.xyz;
  vec4 seen = viewMatrix * vec4(aAt + aX * position.x + aY * position.y, 1.0); seen.xyz *= 1.0 - aLook.w;
  gl_Position = projectionMatrix * seen;
}
`;
const FRAGMENT = /* glsl */`
varying vec2 vP; varying vec4 vInk; varying vec3 vLook;
${CHANCE}
float bell(float x, float w) { x /= w; return exp(-x * x); }
/** Uneven streaks along an arc. */
float streaks(float x, float seed) { float k = floor(x), f = smoothstep(0.0, 1.0, fract(x)); return mix(chance(vec2(k, seed)), chance(vec2(k + 1.0, seed)), f); }
void main() {
  vec2 p = vP; float age = vLook.y, seed = vLook.z, r = length(p), body = 0.0, core = 0.0;
  int ink = int(vLook.x + 0.5);
  if (ink == 0) {
    float s = atan(p.x, p.y) / 1.9, taper = max(0.0, 1.0 - s * s), thin = 1.0 - 0.65 * smoothstep(0.35, 1.0, age), wide = 0.40 * pow(taper, 1.2) * thin + 0.001, q = (0.93 - r) / wide, head = -1.15 + 2.5 * smoothstep(0.0, 0.22, age);
    float shown = 1.0 - smoothstep(head - 0.30, head, s);
    body = step(0.0, q) * step(q, 1.0) * pow(max(0.0, 1.0 - q), 1.7) * sqrt(taper) * (0.55 + 0.75 * streaks(q * 7.0, seed)) + 0.35 * bell(r - 0.94, 0.05) * taper;
    core = bell(r - 0.915, 0.022 * thin) * pow(taper, 0.7) + 0.5 * bell(r - 0.80, 0.010) * taper * thin;
    body *= 0.8 * shown; core *= shown;
  } else if (ink == 1) {
    float lens = max(0.0, 1.0 - p.x * p.x), head = -1.1 + 2.4 * smoothstep(0.0, 0.16, age), shown = 1.0 - smoothstep(head - 0.2, head, p.x), thin = 1.0 - 0.8 * smoothstep(0.30, 1.0, age);
    body = bell(p.y, 0.42 * lens * thin + 0.01) * lens * 0.8 * shown; core = bell(p.y, 0.10 * lens * thin + 0.004) * sqrt(lens) * shown;
  } else if (ink == 2) {
    float a = atan(p.y, p.x), wave = r + 0.018 * sin(a * 7.0 + seed) + 0.010 * sin(a * 13.0 - seed * 2.0);
    body = bell(wave - 0.86, 0.055) * (0.65 + 0.5 * sin(a * 3.0 + seed)) + 0.07 * smoothstep(0.30, 0.86, wave) * step(wave, 0.86); core = 0.6 * bell(wave - 0.875, 0.014);
    body *= 1.0 - smoothstep(0.93, 1.0, r);
  } else if (ink == 3) {
    float n = 26.0, a = (atan(p.y, p.x) / 6.28318 + 0.5) * n, near = 0.0;
    for (int i = -1; i <= 1; i++) {
      float cell = mod(floor(a) + float(i), n), one = chance(vec2(cell, seed)), two = chance(vec2(cell, seed + 3.0)), far = mod(cell, 3.0) < 0.5 ? 0.70 + 0.30 * one : 0.22 + 0.35 * one;
      float off = abs(a - floor(a) - float(i) - 0.25 - 0.5 * two) * 6.28318 / n * r, w = 0.045 * (0.5 + one) * max(0.0, 1.0 - r / far);
      near += w > 0.0 ? smoothstep(w, w * 0.35, off) * (1.0 - r / far) : 0.0;
    }
    body = near * 1.2 + 0.32 * pow(max(0.0, 1.0 - r), 3.5); core = bell(r, 0.085) * 1.3 + near * 0.35;
  } else if (ink == 4) body = pow(max(0.0, 1.0 - r), 2.2);
  else {
    float a = atan(p.y, p.x) + age, tick = abs(fract(a * 24.0 / 6.28318) - 0.5), w = fwidth(r) + 0.004;
    body = bell(r - 0.95, w + 0.004) + bell(r - 0.80, w) * 0.8 + bell(r - 0.42, w) * 0.7 + step(0.83, r) * step(r, 0.92) * smoothstep(0.30, 0.22, tick) * step(0.35, chance(vec2(floor(a * 24.0 / 6.28318), seed)));
    vec2 q = vec2(cos(a), sin(a)) * r; float three = min(abs(q.y + 0.40), min(abs(q.x * 0.866 - q.y * 0.5 + 0.40), abs(-q.x * 0.866 - q.y * 0.5 + 0.40)));
    body += bell(three, w) * step(r, 0.80) * 0.8; core = 0.25 * body;
  }
  vec3 c = vInk.rgb * body + (vInk.rgb * 0.25 + 0.75) * core;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * vInk.a, 1.0);
}
`;
const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), PLACE = 3, FOUR = 4;

export function createDecals(most: number) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(QUAD, 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const row = (name: string, size: number): InstancedBufferAttribute => { const a = new InstancedBufferAttribute(new Float32Array(most * size), size).setUsage(DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const at = row('aAt', PLACE), x = row('aX', PLACE), y = row('aY', PLACE), ink = row('aInk', FOUR), look = row('aLook', FOUR), all = [at, x, y, ink, look];
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, side: DoubleSide, ...OVER }));
  mesh.frustumCulled = false; mesh.renderOrder = 18;
  let count = 0;
  return {
    mesh,
    begin(): void { count = 0; },
    add({ ink: kind, at: place, x: right, y: up, color, power, age, seed = 0, pull = 0 }: Decal): void {
      if (count >= most || power <= 0.004) return;
      at.setXYZ(count, ...place); x.setXYZ(count, ...right); y.setXYZ(count, ...up);
      ink.setXYZW(count, ...color, power); look.setXYZW(count, INK[kind], age, seed, pull);
      count++;
    },
    end(): void {
      geometry.instanceCount = count; mesh.visible = count > 0;
      for (const a of all) { a.clearUpdateRanges(); a.addUpdateRange(0, count * a.itemSize); a.needsUpdate = count > 0; }
    },
  };
}
export type Decals = ReturnType<typeof createDecals>;
