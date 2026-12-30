// Floor, pillars and drifting rocks. The floor is laid here, not modelled: every
// stone knows when it is knocked out of its place, and how it lies then.
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, Matrix4, Euler, Quaternion, Vector3, type InstancedMesh } from 'three';
import type { Vec3 } from '../../core/place.ts';
import { hex, mix as mixColor } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import { DRIFTING, driftAt, MIDDLE_Z, pillarNow, PILLARS, RUNE_RINGS, slabs, type Slab } from '../arena.ts';
import { duelMaterial, duelShadow, type Dress, type Shared } from './materials.ts';

const STONE = hex('#8d86b4'), STONE_DARK = hex('#575080'), GAP = 0.035, ACROSS = 4, THICK = 0.6;

interface Lists { readonly position: number[]; readonly normal: number[]; readonly color: number[]; readonly knock: number[]; readonly lean: number[]; readonly pivot: number[]; readonly index: number[] }
function lay(to: Lists, s: Slab): void {
  const da = GAP / Math.max(0.6, (s.inner + s.outer) / 2), [mx, my, mz] = s.middle, tone = mixColor(STONE_DARK, STONE, s.tone), ring: [number, number][] = [];
  for (let k = 0; k <= ACROSS; k++) { const a = s.from + da + (s.to - s.from - 2 * da) * k / ACROSS; ring.push([Math.sin(a) * (s.outer - GAP), Math.cos(a) * (s.outer - GAP) + MIDDLE_Z]); }
  for (let k = ACROSS; k >= 0; k--) { const a = s.from + da + (s.to - s.from - 2 * da) * k / ACROSS; ring.push([Math.sin(a) * (s.inner + GAP), Math.cos(a) * (s.inner + GAP) + MIDDLE_Z]); }
  const n = ring.length, first = to.position.length / 3, add = (x: number, y: number, z: number, nx: number, ny: number, nz: number, c: number): void => {
    to.position.push(x, y, z); to.normal.push(nx, ny, nz); to.color.push(tone[0] * c, tone[1] * c, tone[2] * c, 0); to.knock.push(s.breaksAt, s.drop); to.lean.push(s.pitch, s.roll); to.pivot.push(mx, my, mz);
  };
  for (const [x, z] of ring) add(mx + (x - mx) * 0.965, my, mz + (z - mz) * 0.965, 0, 1, 0, 1);
  for (let k = 1; k < n - 1; k++) to.index.push(first, first + k, first + k + 1);
  ring.forEach(([x, z], k) => {
    const [x2, z2] = ring[(k + 1) % n]!, l = Math.hypot(x2 - x, z2 - z) || 1, nx = -(z2 - z) / l, nz = (x2 - x) / l, at = to.position.length / 3, inset = (v: number, m: number): number => m + (v - m) * 0.965;
    add(inset(x, mx), my, inset(z, mz), nx, 0.5, nz, 0.85); add(inset(x2, mx), my, inset(z2, mz), nx, 0.5, nz, 0.85); add(x, my - 0.06, z, nx, 0.2, nz, 0.7); add(x2, my - 0.06, z2, nx, 0.2, nz, 0.7); add(x, my - THICK, z, nx, 0, nz, 0.25); add(x2, my - THICK, z2, nx, 0, nz, 0.25);
    to.index.push(at, at + 2, at + 1, at + 1, at + 2, at + 3, at + 2, at + 4, at + 3, at + 3, at + 4, at + 5);
  });
}
function floorGeometry(): BufferGeometry {
  const to: Lists = { position: [], normal: [], color: [], knock: [], lean: [], pivot: [], index: [] }, g = new BufferGeometry();
  for (const s of slabs()) lay(to, s);
  g.setAttribute('position', new BufferAttribute(new Float32Array(to.position), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(to.normal), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(to.color), 4));
  g.setAttribute('aKnock', new BufferAttribute(new Float32Array(to.knock), 2)); g.setAttribute('aLean', new BufferAttribute(new Float32Array(to.lean), 2)); g.setAttribute('aPivot', new BufferAttribute(new Float32Array(to.pivot), 3)); g.setIndex(to.index);
  return g;
}
const KNOCKED = /* glsl */`
attribute vec2 aKnock, aLean; attribute vec3 aPivot; uniform float uBroken; varying vec3 vFlat; varying float vLoose;
float loose() { return smoothstep(aKnock.x, aKnock.x + 0.006, uBroken); }
vec3 leaned(vec3 p, float k) { float a = aLean.x * k, b = aLean.y * k; p = vec3(p.x, p.y * cos(a) - p.z * sin(a), p.y * sin(a) + p.z * cos(a)); return vec3(p.x * cos(b) - p.y * sin(b), p.x * sin(b) + p.y * cos(b), p.z); }
`;
const rings = RUNE_RINGS.map(([r, w]) => `signs = max(signs, smoothstep(${(w + 0.02).toFixed(3)}, ${(w * 0.6).toFixed(3)}, abs(r - ${r.toFixed(3)})));`).join(' ');
const FLOOR: Dress = {
  name: 'floor', vertexTop: KNOCKED, normal: 'objectNormal = leaned(objectNormal, loose());', shape: '{ float k = loose(); vFlat = position; vLoose = k; transformed = aPivot + leaned(transformed - aPivot, k) + vec3(0.0, aKnock.y * k, 0.0); }',
  fragmentTop: 'varying vec3 vFlat; varying float vLoose; uniform float uBroken, uSignPower; uniform vec4 uCircle;',
  color: /* glsl */`{
    vec2 p = vFlat.xz; float grain = tile(p * 1.7).b, away = crackAway(p * 0.42 + 2.0);
    diffuseColor.rgb *= 0.62 + 0.75 * grain; diffuseColor.rgb *= mix(1.0, smoothstep(0.0, 0.028, away), 0.75 * step(0.05, uBroken + 0.05));
    float r = length(p - vec2(0.0, ${MIDDLE_Z.toFixed(1)})), a = atan(p.x, p.y - ${MIDDLE_Z.toFixed(1)}) * 40.0 / 6.28318, signs = 0.0, top = step(-0.07, vFlat.y);
    ${rings}
    vec2 q = vec2((fract(a) - 0.5) * 0.95, r - 6.07); float cell = floor(a), one = chance(vec2(cell, 1.0)), two = chance(vec2(cell, 2.0));
    signs = max(signs, step(abs(q.x - (one - 0.5) * 0.3), 0.028) * step(abs(q.y), 0.05 + 0.09 * two)); signs = max(signs, step(abs(q.y - (two - 0.5) * 0.16), 0.018) * step(abs(q.x), 0.08 + 0.14 * one));
    own += uSign * signs * top * uSignPower * (1.0 - 0.75 * vLoose) * (0.8 + 0.2 * sin(uTime * 1.4 + r));
    own += fireAt(away, 0.004 + 0.030 * uCrack) * top * smoothstep(0.35, 1.0, uBroken) * 0.8 * smoothstep(16.0, 5.0, abs(p.y - 2.0));
    if (uCircle.w > 0.001) { float ring = length(vWorld.xz - uCircle.xz) - uCircle.y; own += vec3(0.2, 0.75, 1.0) * uCircle.w * (exp(-abs(ring) * 9.0) + 0.7 * exp(-abs(ring + 0.8) * 14.0) + 0.5 * smoothstep(0.0, -2.5, ring) * grain) * top; }
  }`,
};
const PLAIN: Dress = { name: 'stone', vertexTop: 'varying vec3 vFlat;', shape: 'vFlat = transformed;', fragmentTop: 'varying vec3 vFlat;', color: '{ float grain = tile(vFlat.xy * 1.9 + vFlat.z).b * tile(vFlat.zy * 0.8).a; diffuseColor.rgb *= 0.70 + 0.95 * grain; }' };

export interface Sign { /** How bright the signs in the floor are. */ readonly power: number; /** A ring of ice-blue light around the fighter: middle, radius and strength. */ readonly circle: readonly [x: number, radius: number, z: number, strength: number] }
export function createArena(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), own = { uBroken: { value: 0 }, uSignPower: { value: 1 }, uCircle: { value: [0, 0, 0, 0] } }, dress = { ...FLOOR, uniforms: own }, stone = duelMaterial(shared, PLAIN);
  const floor = place(floorGeometry(), duelMaterial(shared, dress), { casts: true, receives: true, shape: duelShadow(shared, dress) }); floor.frustumCulled = false;
  const shape = (name: string) => toGeometry(models.get(`arena-${name}`)!), role = { casts: true, receives: true };
  const low = placeMany(shape('pillar-low'), stone, PILLARS, role), high = placeMany(shape('pillar-high'), stone, PILLARS, role), rocks = [0, 1, 2].map(i => placeMany(shape(`rock-${i}`), stone, Math.ceil(DRIFTING / 3), role));
  group.add(floor, low, high, ...rocks);
  for (const m of [low, high, ...rocks]) m.instanceMatrix.setUsage(DynamicDrawUsage);
  const turn = new Quaternion(), matrix = new Matrix4(), at = new Vector3(), size = new Vector3(), angles = new Euler();
  const put = (mesh: InstancedMesh, k: number, [x, y, z]: Vec3, yaw: number, pitch: number, roll: number, scale: number): void => { mesh.setMatrixAt(k, matrix.compose(at.set(x, y, z), turn.setFromEuler(angles.set(pitch, yaw, roll)), size.setScalar(scale))); mesh.instanceMatrix.needsUpdate = true; };
  return {
    group,
    update(progress: number, seconds: number, { power, circle }: Sign): void {
      own.uBroken.value = progress; own.uSignPower.value = power; own.uCircle.value = [...circle];
      for (let k = 0; k < PILLARS; k++) {
        const p = pillarNow(k, progress), bob = 0.25 * Math.sin(seconds * 0.4 + k) * p.fallen;
        put(low, k, p.at, p.yaw, 0, 0, p.scale);
        put(high, k, [p.at[0] * (1 + 0.42 * p.fallen), p.at[1] + (2.6 + 2 * p.leans) * p.fallen + bob, p.at[2] - 3 * p.fallen], p.yaw + p.fallen * p.leans, p.leans * 0.55 * p.fallen, -(0.35 + 0.5 * Math.abs(p.leans)) * Math.sign(p.at[0]) * p.fallen, p.scale);
      }
      for (let k = 0; k < DRIFTING; k++) { const d = driftAt(k, progress, seconds); put(rocks[k % 3]!, Math.floor(k / 3), d.at, d.yaw, d.pitch, 0, d.size); }
    },
  };
}
