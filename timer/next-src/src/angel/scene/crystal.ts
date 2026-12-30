// The great crystal: three hundred pieces in one drawing. Every point knows its
// piece, and every side its neighbour, so the graphics chip shows the skin of
// whatever is left, and lets each piece fly by itself when its time has come.
import { BufferAttribute, Vector3 } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { toGeometry } from '../../render/models.ts';
import { floatAt, stormAt } from '../finale.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { STANDS } from '../place.ts';
import { brokenAt, flightMs, PIECES } from '../story.ts';
import { createGlass, GLASS_OUT } from './glass.ts';
import type { Shared } from './materials.ts';

/** So many pieces show their golden cracks before they leave; the one that is next glows. */
const CRACKED = 9;
const VERTEX = /* glsl */`
attribute vec4 color; attribute vec3 aMiddle; uniform vec3 uStands; uniform float uGone, uFollow, uKeep, uFloat, uTime;
${GLASS_OUT}
float one(float k, float n) { return fract(sin(k * 12.9898 + n * 78.233) * 43758.5453); }
mat3 spun(vec3 axis, float a) { axis = normalize(axis); float s = sin(a), c = cos(a), o = 1.0 - c; return mat3(o * axis.x * axis.x + c, o * axis.x * axis.y + axis.z * s, o * axis.z * axis.x - axis.y * s, o * axis.x * axis.y - axis.z * s, o * axis.y * axis.y + c, o * axis.y * axis.z + axis.x * s, o * axis.z * axis.x + axis.y * s, o * axis.y * axis.z - axis.x * s, o * axis.z * axis.z + c); }
/** Its way: out of the crystal, slowly outwards and up; it grows small. Nothing passes in front of the face and the chest. */
vec4 flown(float k, float age) {
  float a = atan(aMiddle.x, aMiddle.z) + (one(k, 1.0) - 0.5) * 1.3 * smoothstep(0.0, 0.4, age), out_ = smoothstep(0.0, 0.16, age);
  float r = length(aMiddle.xz) + 0.62 * out_ + 2.6 * age * (0.6 + 0.6 * one(k, 2.0));
  vec3 at = vec3(sin(a) * r, aMiddle.y + 0.30 * out_ + (1.5 - 1.2 * one(k, 3.0)) * age + 0.05 * sin(uTime * 0.9 + k), cos(a) * r);
  float near = smoothstep(-1.4, 0.2, at.z) * smoothstep(4.4, 5.2, at.y); at.x = mix(at.x, sign(at.x + 0.0001) * max(abs(at.x), 1.75 + 0.9 * one(k, 4.0)), near * out_);
  return vec4(at, mix(1.0, 0.80 - 0.52 * age, out_) * smoothstep(1.0, 0.86, age));
}
/** After the fight all of them float around the mech. */
vec4 floating(float k) {
  float a = one(k, 5.0) * 6.28318 + uTime * 0.03 * (0.5 + one(k, 6.0)), r = 3.1 + 5.5 * pow(one(k, 7.0), 0.8);
  vec3 at = vec3(sin(a) * r * 0.95, 0.4 + 11.5 * one(k, 8.0) + 0.12 * sin(uTime * 0.7 + k), cos(a) * r * 0.8 - 2.6);
  // in front of the mech only a few, low over the ice
  float front = smoothstep(-1.6, -0.6, at.z) * smoothstep(3.1, 2.5, abs(at.x)); at.y = mix(at.y, 0.2 + 0.8 * one(k, 8.0), front);
  return vec4(mix(vec3(at.x * 1.12, -1.6, at.z), at, uFloat), (0.14 + 0.28 * one(k, 9.0)) * uFloat * (1.0 - front * step(0.30, one(k, 10.0))));
}
void main() {
  float k = uv.x, next = uv.y - 1.0, age = (uGone - k - 1.0) / uFollow, heat = clamp(uGone - k, 0.0, 1.0), waits = clamp(1.0 - (k - uGone) / ${CRACKED}.0, 0.0, 1.0);
  bool stands = age < 0.0, inner = next >= 0.0 && uGone < next + 1.0;
  vec3 at = position + uStands, looks = normal;
  vHow = vec4(0.0, 1.0, 1.0, one(k, 11.0)); vSide = color.rgb;
  if (stands && inner) {
    // hidden in the ice; only the cracks around a piece that leaves soon are seen, and never in front of the chest
    float chest = smoothstep(1.3, 0.9, abs(aMiddle.x)) * smoothstep(5.0, 5.8, aMiddle.y) * smoothstep(8.4, 7.4, aMiddle.y);
    vHow = vec4(waits * waits * 0.85, 0.0, step(0.05, waits) * (1.0 - chest) * 0.55 * waits, 0.0); vSide.yz = vec2(0.0);
  } else if (stands) { vHow.x = heat * heat * 0.75 + waits * 0.10; vHow.y = 1.0 + 0.4 * heat; }
  else {
    vec4 to = uFloat > 0.0 ? floating(k) : flown(k, min(age, 1.0)); to.w *= uFloat > 0.0 ? 1.0 : uKeep;
    mat3 turn_ = spun(vec3(one(k, 12.0), one(k, 13.0), one(k, 14.0)) - 0.5, uFloat > 0.0 ? one(k, 15.0) * 6.0 + uTime * 0.25 * (one(k, 16.0) - 0.3) : age * uFollow * 0.09 * (0.6 + one(k, 15.0)) * smoothstep(0.0, 0.05, age));
    at = turn_ * (position - aMiddle) * to.w + to.xyz + uStands; looks = turn_ * normal;
    vHow.x = 0.75 * exp(-age * uFollow * 0.9) * (1.0 - uFloat); vHow.y = 1.5; vSide.z = 0.8; if (to.w < 0.002) vHow.z = 0.0;
  }
  vAt = at; vLooks = looks;
  gl_Position = vHow.z <= 0.001 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(at, 1.0);
}
`;
export interface Crystal { /** Height at which it breaks now, over the ice. */ readonly line: number }
export function createCrystal(models: ReadonlyMap<string, Model>, shared: Shared) {
  const model = models.get('crystal')!, geometry = toGeometry(model), places = model.uv!, points = places.length / 2, sums = Array.from({ length: PIECES }, () => [0, 0, 0, 0]);
  for (let i = 0; i < points; i++) { const s = sums[Math.round(places[i * 2]!)]!; for (let c = 0; c < 3; c++) s[c]! += model.position[i * 3 + c]!; s[3]!++; }
  const middles = sums.map(([x, y, z, n]): Vec3 => [x! / n!, y! / n!, z! / n!]), told = new Float32Array(points * 3);
  for (let i = 0; i < points; i++) told.set(middles[Math.round(places[i * 2]!)]!, i * 3);
  geometry.setAttribute('aMiddle', new BufferAttribute(told, 3));
  const u = { uStands: { value: new Vector3(...STANDS) }, uGone: { value: 0 }, uFollow: { value: 1 }, uKeep: { value: 1 }, uFloat: { value: 0 } }, glass = createGlass(shared, geometry, { vertex: VERTEX, uniforms: u });
  /** Mean height of the next pieces: it sinks evenly. */
  const NEXT = 24, line = (gone: number): number => { const k = Math.min(PIECES - 1, Math.max(0, Math.floor(gone))), list = middles.slice(k, k + NEXT); return Math.max(...list.map(m => m[1])); };
  return {
    meshes: glass.meshes,
    update(life: Life, light: Light): Crystal {
      const each = life.durationMs / PIECES, gone = brokenAt(life.progress, life.finaleMs, life.durationMs);
      u.uGone.value = gone + 1e-4; u.uFollow.value = flightMs(life.durationMs) / each; u.uKeep.value = 1 - stormAt(life.finaleMs); u.uFloat.value = life.finaleMs > 0 ? floatAt(life.finaleMs) : 0;
      glass.update(light);
      return { line: life.finaleMs > 0 ? -1 : line(gone) };
    },
  };
}
