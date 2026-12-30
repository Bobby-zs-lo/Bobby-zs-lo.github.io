// Flames, beams of light and dust: everything in the air of the hall.
import { AdditiveBlending, BufferAttribute, DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial } from 'three';
import { randomAt } from '../../core/rng.ts';
import type { Model } from '../../render/glb.ts';
import { around, BAYS, BOWLS, DOOR_BAY, LAMP, STEP } from '../place.ts';
import { COMMON, PAINT, type Shared } from './shared.ts';

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
function quads(attributes: Readonly<Record<string, readonly (readonly number[])[]>>): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry(), first = Object.values(attributes)[0]!;
  g.setAttribute('position', new BufferAttribute(QUAD, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [name, rows] of Object.entries(attributes)) g.setAttribute(name, new InstancedBufferAttribute(Float32Array.from(rows.flat()), rows[0]!.length));
  g.instanceCount = first.length;
  return g;
}
const inAir = (geometry: InstancedBufferGeometry, vertexShader: string, fragmentShader: string, uniforms: ShaderMaterial['uniforms'], order: number): Mesh => {
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }));
  mesh.frustumCulled = false; mesh.renderOrder = order;
  return mesh;
};

// ── flames ───────────────────────────────────────────────────────────────────
/** kind: 0 a candle in a bay, 1 one of the chandelier, 2 a bowl of fire, 3 the glow of the chandelier's sun. */
const FLAME_VERTEX = /* glsl */`
attribute vec4 aSpot; attribute vec2 aKind;
varying vec2 vCorner; varying float vBurns, vSeed, vKind;
${COMMON}
void main() {
  vCorner = position.xy; vSeed = aKind.y; vKind = aKind.x;
  float flicker = 0.90 + 0.07 * sin(uTime * 7.3 + aKind.y * 60.0) * sin(uTime * 3.1 + aKind.y * 23.0) + 0.05 * sin(uTime * 11.0 + aKind.y * 90.0);
  vBurns = (aKind.x < 0.5 ? caught(aSpot.xz) : aKind.x < 1.5 ? smoothstep(0.15 * aKind.y, 0.4 + 0.5 * aKind.y, uSun) : aKind.x < 2.5 ? 1.0 : uSun) * flicker;
  vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0);
  at.xy += position.xy * aSpot.w * (aKind.x > 1.5 ? vec2(1.0, 1.0) : vec2(1.0));
  at.z += 0.12;
  gl_Position = vBurns < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * at;
}
`;
const FLAME = /* glsl */`
varying vec2 vCorner; varying float vBurns, vSeed, vKind;
${PAINT}
void main() {
  float r = length(vCorner); if (r > 1.0) discard;
  float halo = pow(1.0 - r, 2.6); vec3 c;
  if (vKind > 2.5) {
    float a = atan(vCorner.y, vCorner.x), rays = 0.7 + 0.3 * sin(a * 12.0 + uTime * 0.10) * sin(a * 5.0 - uTime * 0.07);
    c = vec3(1.0, 0.70, 0.34) * (halo * 0.95 * rays + 0.9 * smoothstep(0.30, 0.16, r)) * 0.8;
  } else if (vKind < 1.5) {
    vec2 p = vCorner * 6.4; p.x += 0.10 * sin(uTime * 5.0 + vSeed * 50.0 + p.y * 1.4) * (p.y + 0.6); p.y -= 0.10;
    float wide = 0.44 * sqrt(clamp((p.y + 0.75) / 0.75, 0.0, 1.0)) * clamp((1.55 - p.y) / 1.55, 0.0, 1.0), flame = smoothstep(wide, wide * 0.35, abs(p.x)) * step(-0.75, p.y) * step(p.y, 1.55);
    c = vec3(1.0, 0.50, 0.16) * halo * 0.34 + mix(vec3(1.0, 0.50, 0.12), vec3(1.0, 0.93, 0.70), flame * smoothstep(1.4, -0.3, p.y)) * flame * 1.25;
  } else {
    vec2 p = vCorner * vec2(2.3, 1.75) + vec2(0.0, 0.72); float rise = uTime * 1.25;
    float torn = tile(vec2(p.x * 1.5 + vSeed * 5.0, p.y * 0.9 - rise)).a * 0.6 + tile(vec2(p.x * 3.2 - vSeed * 3.0, p.y * 1.9 - rise * 1.7)).b * 0.4;
    float wide = 0.62 * sqrt(clamp(p.y + 0.22, 0.0, 1.0) * 1.2) * clamp(1.35 - p.y * 0.72, 0.0, 1.0), body = wide - abs(p.x) - (1.0 - torn) * (0.16 + 0.42 * max(p.y, 0.0));
    float hot = smoothstep(0.0, 0.34, body) * smoothstep(-0.20, -0.05, p.y);
    c = vec3(1.0, 0.36, 0.08) * halo * 0.42 + mix(vec3(1.0, 0.26, 0.03), vec3(1.0, 0.86, 0.42), smoothstep(0.35, 1.0, hot)) * smoothstep(0.02, 0.30, hot) * 1.2;
  }
  gl_FragColor = vec4(c * vBurns, 1.0);
}
`;
type Flame = readonly [x: number, y: number, z: number, size: number, kind: number, seed: number];
const CANDLE_SIZE = 0.82, SUN_GLOW = 4.6;
function flamesOf(models: ReadonlyMap<string, Model>): { readonly low: Flame[]; readonly rest: Flame[] } {
  const spots = (name: string): [number, number, number, number][] => { const m = models.get(name)!; return Array.from({ length: m.position.length / 3 }, (_, i) => [m.position[i * 3]!, m.position[i * 3 + 1]!, m.position[i * 3 + 2]!, m.color[i * 4 + 3]! / 127.5]); };
  let k = 0;
  const inBays = (name: string, bays: readonly number[]): Flame[] => bays.flatMap(bay => { const c = Math.cos(bay * STEP), s = Math.sin(bay * STEP); return spots(name).map(([x, y, z, size]): Flame => [x * c - z * s, y + 0.05, x * s + z * c, size * CANDLE_SIZE, 0, randomAt(5, k++)]); });
  const all = Array.from({ length: BAYS }, (_, i) => (DOOR_BAY + 1 + i) % BAYS);     // the bay of the doors comes last
  return {
    low: inBays('low-flames', all),
    rest: [...inBays('high-flames', all), ...spots('lamp-flames').map(([x, y, z, size]): Flame => [x, y + 0.08, z, size * CANDLE_SIZE * 1.15, 1, randomAt(6, k++)]), [...LAMP, SUN_GLOW, 3, 0.5] as const, ...BOWLS.map(([x, y, z], i): Flame => [x, y + 1.15, z, 2.6, 2, 0.2 + i * 0.5])],
  };
}

// ── beams ────────────────────────────────────────────────────────────────────
const BEAM_VERTEX = /* glsl */`
attribute vec4 aFrom, aTo; attribute float aBeam;                                 // place and half width; below 0 moonlight, or the bay of a window
varying vec2 vCorner; varying float vBeam, vWide;
${COMMON}
void main() {
  vCorner = position.xy; vBeam = aBeam;
  vec4 a = viewMatrix * vec4(aFrom.xyz, 1.0), b = viewMatrix * vec4(aTo.xyz, 1.0), at = position.y > 0.0 ? a : b;
  vec2 along = a.xy - b.xy; float l = length(along); along = l > 0.001 ? along / l : vec2(0.0, 1.0);
  vWide = position.y > 0.0 ? aFrom.w : aTo.w; at.xy += vec2(along.y, -along.x) * position.x * vWide;
  gl_Position = projectionMatrix * at;
}
`;
const BEAM = /* glsl */`
varying vec2 vCorner; varying float vBeam, vWide;
${PAINT}
void main() {
  float side = 1.0 - vCorner.x * vCorner.x, down = 0.5 - 0.5 * vCorner.y, dust = tile(vec2(vCorner.x * 1.2 + vBeam, down * 1.6 - uTime * 0.012)).b;
  float a = side * side * smoothstep(0.0, 0.10, down) * pow(1.0 - down, 1.25) * (0.45 + 1.0 * dust);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(uLamps[2] * a * 0.20, 1.0)).rgb * a, 1.0);
}
`;
function beams(): InstancedBufferGeometry {
  const rows = [{ from: [0, 33.5, 0, 2.7], to: [1.5, 20.5, -1.0, 4.4], beam: -1 }, ...Array.from({ length: BAYS }, (_, bay) => { const [x, z] = around(bay, 17.2), [tx, tz] = around(bay + 0.25, 7.0); return { from: [x, 20.6, z, 1.5], to: [tx, 5.0, tz, 2.6], beam: bay }; })];
  return quads({ aFrom: rows.map(r => r.from), aTo: rows.map(r => r.to), aBeam: rows.map(r => [r.beam]) });
}

// ── dust ─────────────────────────────────────────────────────────────────────
const MOTES = 150;
const DUST_VERTEX = /* glsl */`
attribute vec4 aSpot; varying vec2 vCorner; varying float vLit;
${COMMON}
void main() {
  vCorner = position.xy; float s = aSpot.w;
  vec3 at = aSpot.xyz + vec3(sin(uTime * 0.11 + s * 40.0), sin(uTime * 0.07 + s * 70.0) * 1.4, cos(uTime * 0.09 + s * 90.0)) * 0.9;
  at.y = mod(at.y + uTime * 0.05 * (s - 0.3), 15.0);
  vLit = (0.35 + 0.65 * pow(0.5 + 0.5 * sin(uTime * (0.35 + s * 0.5) + s * 200.0), 3.0)) * (0.35 + 0.65 * uSun);
  vec4 seenAt = viewMatrix * vec4(at, 1.0); vLit *= smoothstep(0.8, 2.6, -seenAt.z);
  seenAt.xy += position.xy * (0.030 + 0.045 * s); gl_Position = projectionMatrix * seenAt;
}
`;
const DUST = /* glsl */`varying vec2 vCorner; varying float vLit; void main() { float r = max(0.0, 1.0 - length(vCorner)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.58) * r * r * vLit * 0.85, 1.0); }`;

export function createLights(models: ReadonlyMap<string, Model>, shared: Shared) {
  const { low, rest } = flamesOf(models), batch = (list: readonly Flame[]): Mesh => inAir(quads({ aSpot: list.map(f => f.slice(0, 4)), aKind: list.map(f => f.slice(4)) }), FLAME_VERTEX, FLAME, shared, 12);
  const candles = batch(low), others = batch(rest), rays = inAir(beams(), BEAM_VERTEX, BEAM, shared, 9);
  const dust = inAir(quads({ aSpot: Array.from({ length: MOTES }, (_, i) => { const [x, z] = around(randomAt(8, i) * BAYS, Math.sqrt(randomAt(9, i)) * 14); return [x, randomAt(10, i) * 15, z, randomAt(11, i)]; }) }), DUST_VERTEX, DUST, shared, 14);
  const perBay = low.length / BAYS;
  return {
    meshes: [candles, others, rays, dust], rays, dust,
    /** While the doors stand where a window would be, there are no candles beside it. */
    withDoors(there: boolean): void { (candles.geometry as InstancedBufferGeometry).instanceCount = low.length - (there ? perBay : 0); },
  };
}
