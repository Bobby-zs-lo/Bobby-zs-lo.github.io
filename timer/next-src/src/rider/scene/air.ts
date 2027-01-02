// What is in the air. Time runs backwards here, so leaves, sand, seeds, embers and
// bubbles all rise. Everything hangs on the ride or on the clock, nothing on chance.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, Matrix4, Mesh, ShaderMaterial } from 'three';
import { clamp01, lerp, smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { plus, turned } from '../../core/rig.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix, WHITE, type Rgb } from '../../render/color.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { placeMany } from '../../render/models.ts';
import { frontRadius, type Change } from '../flow.ts';
import { sinceTouch } from '../finale.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { AHEAD, GROUND } from '../way.ts';
import { riderMaterial, type Shared } from './materials.ts';
import { roadAt, type Standing } from './road.ts';

type Shape = 'spark' | 'puff' | 'bubble' | 'leaf';
/** What rises in an age: shape, how much of it, metres per second, size, how strongly it shines, and its colours. */
interface Drift { readonly shape: Shape; readonly share: number; readonly rise: number; readonly size: number; readonly power: number; readonly hues: readonly Rgb[] }
const drift = (shape: Shape, share: number, rise: number, size: number, power: number, ...hues: readonly string[]): Drift => ({ shape, share, rise, size, power, hues: hues.map(hex) });
const DRIFTS: readonly Drift[] = [
  drift('spark', 0.75, 1.6, 0.050, 0.9, '#7af0ff', '#ff8ad8', '#ffffff'), drift('puff', 0.55, 1.1, 0.070, 0.42, '#3a2430', '#ffc890', '#6a4048'), drift('puff', 0.60, 2.2, 0.045, 0.55, '#ffffff', '#cfeaff'), drift('leaf', 1, 1.2, 0.17, 1, '#ff9a2a', '#e8502a', '#ffcf4a'),
  drift('leaf', 0.75, 0.9, 0.12, 1, '#ffe6ee', '#ffffff', '#ffb8cc'), drift('spark', 0.90, 1.3, 0.030, 0.75, '#ffe09a', '#fff4d0', '#ffc46a'), drift('puff', 1, 1.0, 0.050, 0.85, '#ffffff', '#e4f2ff'), drift('spark', 0.80, 0.7, 0.045, 0.85, '#f4ffb0', '#ffffff', '#c8ff9a'),
  drift('bubble', 0.80, 1.5, 0.10, 0.75, '#c0fff4', '#9af0ff'), drift('spark', 1, 2.4, 0.055, 1, '#ffb04a', '#ff6a2a', '#ffe0a0'), drift('spark', 1, 0.5, 0.045, 0.95, '#dff0ff', '#ffffff', '#ffd8f0'),
];
/** They fill a box around the rider; what leaves it behind us comes in again in front. */
const COUNT = 150, BOX: Vec3 = [30, 17, 46], FROM: Vec3 = [-15, -7.5, -37];
const wrap = (x: number, long: number): number => ((x % long) + long) % long;
const SPIRIT: Rgb = [0.55, 0.84, 1], GOLD: Rgb = [1, 0.66, 0.24], STRAIGHT_MS = 1_000;

// ── leaves ──────────────────────────────────────────────────────────────────
function leaf(): BufferGeometry {
  const at = new Float32Array([0, 0, -1, 0.42, 0.10, -0.1, 0, 0, 0, -0.42, 0.10, -0.1, 0.24, 0.10, 0.6, -0.24, 0.10, 0.6, 0, -0.05, 1.1]), g = new BufferGeometry(), n = at.length / 3;
  g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new BufferAttribute(new Uint8Array(n * 4).map((_, i) => i % 4 === 3 ? 24 : 255), 4, true));
  g.setIndex([0, 2, 1, 0, 3, 2, 1, 2, 4, 2, 3, 5, 2, 6, 4, 2, 5, 6]);
  return g;
}
const M = new Matrix4(), C = new Color();

// ── the two bands of light that the bike leaves ─────────────────────────────
const BAND_VERTEX = 'attribute vec2 aBand; varying vec3 vBand; uniform float uTime; void main() { vec3 p = position; vBand = vec3(uv, aBand.x); p.y += 0.03 * sin(p.z * 0.9 - uTime * 7.0) * uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }';
const BAND = 'uniform float uPower; varying vec3 vBand; void main() { float t = 1.0 - vBand.x, v = (vBand.y - 0.5) / 0.12; vec3 c = vBand.z < 0.5 ? vec3(0.10, 0.86, 1.0) : vec3(1.0, 0.10, 0.52); gl_FragColor = vec4(sRGBTransferOETF(vec4(c, 1.0)).rgb * pow(t, 1.3) * clamp(vBand.x * 9.0, 0.0, 1.0) * (0.22 + 0.85 * exp(-v * v)) * uPower, 1.0); }';
/** Behind the bike the road is straight, so the bands are as well. */
function createBands(shared: Shared) {
  const at: number[] = [], uv: number[] = [], band: number[] = [], index: number[] = [], STEPS = 30, LONG = 15, LANES = [[0, 0.42, 0], [-0.16, 0.26, 1], [0.16, 0.26, 1]] as const;
  for (const [x, high, hue] of LANES) for (let i = 0; i <= STEPS; i++) for (const v of [0, 1]) { const n = at.length / 3, t = i / STEPS; at.push(x, 0.06 + v * high, -0.75 - t * LONG); uv.push(t, v); band.push(hue, 0); if (i && v) index.push(n - 3, n - 1, n - 2, n - 2, n - 1, n); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('aBand', new BufferAttribute(new Float32Array(band), 2)); g.setIndex(index);
  const uPower = { value: 0 }, mesh = new Mesh(g, new ShaderMaterial({ vertexShader: BAND_VERTEX, fragmentShader: BAND, uniforms: { uPower, uTime: shared.uTime }, transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending }));
  mesh.frustumCulled = false; mesh.renderOrder = 17; mesh.rotation.y = Math.atan2(AHEAD[0], AHEAD[2]);
  return { mesh, set(power: number, lift: number): void { uPower.value = power; mesh.visible = power > 0.01; mesh.position.y = lift; } };
}

/** What the air has to know about the rider at this moment. */
export interface Rides {
  readonly change: Change; readonly gates: readonly Standing[]; readonly tip: Vec3; readonly saddle: Vec3;
  /** Room the mount needs, metres above the road, and how much of a leap's starlight is in the air, 0 to 1. */
  readonly size: number; readonly lift: number; readonly spirit: number;
  /** How much of the bike is there. */
  readonly bike: number; readonly eye: Vec3;
}
type Glow = ReturnType<typeof createGlow>;
type Lamps = Readonly<Record<'halo' | 'spark' | 'puff' | 'bubble', Glow>>;

/** What rises in the two ages, each on its own side of the wave. */
function drifting(glow: Lamps, leaves: { add(at: Vec3, size: number, turn: Vec3, c: Rgb): void }, life: Life, { change: { from, to, front }, eye }: Rides): void {
  const radius = from === to ? Infinity : frontRadius(front), moved = life.behind * 0.72;
  for (let i = 0; i < COUNT; i++) {
    const r = (k: number): number => randomAt(5_003 + k, i), base = (rise: number): Vec3 => [FROM[0] + wrap(r(0) * BOX[0] - AHEAD[0] * moved + 0.5 * Math.sin(life.seconds * 0.7 + i), BOX[0]), FROM[1] + wrap(r(1) * BOX[1] + life.seconds * rise * (0.6 + 0.8 * r(3)), BOX[1]), FROM[2] + wrap(r(2) * BOX[2] - AHEAD[2] * moved, BOX[2])];
    for (const age of from === to ? [to] : [from, to]) {
      const d = DRIFTS[age]!; if (r(4) > d.share) continue;
      const at = base(d.rise), side = Math.hypot(at[0], at[2]) - radius, mine = age === to ? smoothstep(1, -3, side) : smoothstep(-1, 3, side), away = Math.hypot(at[0] - eye[0], at[1] - eye[1], at[2] - eye[2]);
      const edge = (k: 0 | 1 | 2): number => { const t = (at[k] - FROM[k]) / BOX[k]; return smoothstep(0, 0.08, t) * smoothstep(1, 0.92, t); }, seen = mine * edge(0) * edge(1) * edge(2) * smoothstep(1.2, 3.4, away), size = d.size * (0.45 + 1.3 * r(5) ** 3) * (1 + away * 0.035), c = d.hues[Math.floor(r(6) * d.hues.length)]!;
      if (seen <= 0.01) continue;
      if (d.shape === 'leaf') leaves.add(at, size * seen, [life.seconds * (1 + 2 * r(7)) + i, life.seconds * 1.3 * (r(8) - 0.5) + i * 2, i], c);
      else glow[d.shape].add(...at, size * (d.shape === 'spark' ? 1.7 : 1), c, d.power * seen * (0.75 + 0.25 * Math.sin(life.seconds * (1 + 2 * r(7)) + i)));
    }
  }
}
/** So many of the places throw up sparks: most on neon, lava and starlight. */
const sparksOf = (age: number): number => age === 0 || age >= 9 ? 0.9 : 0.42;
/** Dust or sparks under the hooves: every place of the road throws up its own when he comes by. */
function underfoot(glow: Lamps, life: Life, light: Light, { size, lift, change: { from, to, front } }: Rides): void {
  const STEP = 0.16, LONG = 7.5, sparks = lerp(sparksOf(from), sparksOf(to), smoothstep(0, 0.3, front)), strength = clamp01(1 - lift * 1.1) * smoothstep(0, 0.4, life.gait);
  for (let n = Math.ceil((life.behind - LONG) / STEP), last = Math.floor((life.behind + 0.4) / STEP); n <= last; n++) {
    const s = n * STEP - life.behind, t = clamp01(-s / LONG), r = (k: number): number => randomAt(6_007 + k, n), { at, way } = roadAt(s), up = (0.05 + 1.5 * r(1) ** 2 * size) * (1 - (1 - t) ** 2.2), p = plus(plus(at, way[0], (r(0) - 0.5) * (1.1 + 1.9 * t) * size), way[1], up + 0.08), fade = smoothstep(0, 0.05, t) * (1 - t) ** 1.6 * strength;
    glow.halo.add(...p, (0.35 + 1.2 * t) * (0.5 + r(2)) * size, light.haze, 0.13 * fade);
    glow.spark.add(...p, (0.018 + 0.05 * r(4) ** 3) * size, mix(light.edge, WHITE, 0.3 * r(5)), fade * clamp01((sparks - r(3)) * 12));
  }
}
/** The edge of the wave throws up golden dust where it runs over the land. */
function alongWave(glow: Lamps, life: Life, { change: { from, to, front } }: Rides): void {
  if (from === to) return;
  const radius = frontRadius(front), power = smoothstep(0, 0.03, front) * smoothstep(0.92, 0.6, front);
  for (let i = 0; i < 150; i++) {
    const r = (k: number): number => randomAt(7_001 + k, i), a = (r(0) - 0.5) * 2.7 + 0.15, far = radius + (r(1) - 0.75) * (2 + radius * 0.10), high = GROUND + 0.5 + (r(2) ** 1.8) * (5 + radius * 0.10) * (0.5 + 0.5 * Math.sin(life.seconds * 3 + i * 1.7)) + 2 * r(3);
    glow.spark.add(Math.sin(a) * far, high, -Math.cos(a) * far, (0.05 + 0.10 * r(4) ** 2) * (1 + radius * 0.045), mix(GOLD, WHITE, 0.5 * r(5)), power * (0.5 + 0.5 * r(6)));
  }
}
/** When he rides through a gate it bursts into sparks; they stay behind and sail outwards. */
function fromGates(glow: Lamps, { gates }: Rides, light: Light): void {
  for (const { s, at, way, radius, age } of gates) {
    glow.halo.add(...at, radius * 1.9, light.edge, (age ? 0.20 : 0.11) * smoothstep(60, 8, s) * smoothstep(-7, 0, s));
    if (s > 0.2) continue;
    const t = clamp01(-s / 9), count = age ? 120 : 54;
    for (let i = 0; i < count; i++) {
      const r = (k: number): number => randomAt(8_009 + k + age * 31, i), a = r(0) * 2 * Math.PI, out = radius * (1 + (0.15 + 0.75 * r(1)) * (1 - (1 - t) ** 2)), p = plus(plus(plus(at, way[0], Math.sin(a) * out), way[1], Math.cos(a) * out + 1.2 * t * t), way[2], (r(2) - 0.2) * 7 * t);
      glow.spark.add(...p, (0.035 + 0.075 * r(3) ** 3) * (age ? 1.3 : 1), mix(GOLD, WHITE, r(4) * 0.7), smoothstep(0, 0.04, t) * (1 - t) ** 1.3);
    }
  }
}
/** Starlight of a leap: it runs up around the mount while the old one goes and the new one comes. */
function aroundMount(glow: Lamps, life: Life, { spirit, size, lift, saddle }: Rides): void {
  if (spirit <= 0.01) return;
  glow.halo.add(saddle[0], saddle[1] * 0.62, saddle[2], 3.2 * size, SPIRIT, 0.34 * spirit);
  for (let i = 0; i < 150; i++) {
    const r = (k: number): number => randomAt(9_001 + k, i), a = r(0) * 2 * Math.PI + life.seconds * (2.4 + 2 * r(1)), far = (0.35 + 0.95 * r(2)) * size * (1.25 - 0.45 * spirit), long = Math.cos(a) * far * 1.5, wide = Math.sin(a) * far, high = lift + ((r(3) + life.seconds * (0.5 + 0.6 * r(4))) % 1) * 2.5 * size;
    glow.spark.add(AHEAD[0] * long - AHEAD[2] * wide, high, AHEAD[2] * long + AHEAD[0] * wide, (0.02 + 0.055 * r(5) ** 2) * size, mix(SPIRIT, WHITE, r(6)), spirit * (0.5 + 0.5 * r(7)));
  }
}
/** The point of the lance always shines a little; at the end it meets the first star. */
function onLance(glow: Lamps, streaks: ReturnType<typeof createStreaks>, life: Life, { tip, eye }: Rides): void {
  const since = life.finaleMs > 0 ? sinceTouch(life.finaleMs) / STRAIGHT_MS : -1, near = plus(tip, [eye[0] - tip[0], eye[1] - tip[1], eye[2] - tip[2]], 0.03);
  glow.halo.add(...near, 0.80, [0.20, 0.72, 1], 0.34 + 0.05 * Math.sin(life.seconds * 3)); glow.halo.add(...near, 0.20, [0.75, 0.96, 1], 0.55);
  if (since < 0) return;
  const flash = Math.exp(-since * 1.1), begun = smoothstep(0, 0.16, since);
  glow.halo.add(...near, 1.2 + 4.5 * (1 - Math.exp(-since * 3)), [1, 0.86, 0.60], (0.50 * flash + 0.16) * begun);
  for (let i = 0; i < 90; i++) {
    const r = (k: number): number => randomAt(9_511 + k, i), a = r(0) * 2 * Math.PI, up = r(1) * 2 - 1, out = (1 - Math.exp(-since * (0.9 + 0.8 * r(2)))) * (1.2 + 5.5 * r(3)), c = Math.sqrt(1 - up * up), d: Vec3 = [Math.sin(a) * c, up, Math.cos(a) * c * 0.5], at = plus(plus(tip, d, out), [0, 1, 0], -0.05 * since ** 1.2), live = Math.exp(-since * (0.22 + 0.5 * r(4)));
    glow.spark.add(...at, 0.02 + 0.06 * r(5) ** 2, mix([1, 0.80, 0.45], WHITE, r(6)), live * smoothstep(0, 0.05, since));
    if (since < 1.1 && i % 3 === 0) streaks.add(plus(tip, d, out * 0.72), 0.002, at, 0.020, [1, 0.88, 0.62], live * (1 - since / 1.1));
  }
}
/** When the last age is over, its land rises into the night as dust of stars. */
function stardust(glow: Lamps, life: Life, earth: number): void {
  if (life.finaleMs <= 0 || earth <= 0.01) return;
  const t = life.finaleMs / STRAIGHT_MS;
  for (let i = 0; i < 160; i++) { const r = (k: number): number => randomAt(9_803 + k, i), far = 12 + 90 * r(0) ** 1.5, a = (r(1) - 0.5) * 2.2; glow.spark.add(Math.sin(a) * far, GROUND + (1.5 + 7 * r(2)) * t * (0.6 + r(3)), -Math.cos(a) * far, (0.06 + 0.10 * r(4)) * (1 + far * 0.03), mix(GOLD, SPIRIT, r(5)), earth * smoothstep(0, 0.35, t)); }
}

export function createAir(shared: Shared) {
  const glow: Lamps = { halo: createGlow(420, 'halo'), spark: createGlow(1_500, 'spark'), puff: createGlow(320, 'puff'), bubble: createGlow(320, 'bubble') }, streaks = createStreaks(60), bands = createBands(shared), group = new Group();
  const leaves = placeMany(leaf(), riderMaterial(shared, { name: 'leaves', color: 'diffuseColor.rgb *= 1.15; own += diffuseColor.rgb * 0.30;' }, { side: DoubleSide }), COUNT * 2); leaves.instanceMatrix.setUsage(DynamicDrawUsage); leaves.instanceColor = new InstancedBufferAttribute(new Float32Array(COUNT * 6), 3).setUsage(DynamicDrawUsage);
  let many = 0;
  const addLeaf = { add(at: Vec3, size: number, [a, b, c]: Vec3, hue: Rgb): void { const [x, y, z] = turned(a, b, c); leaves.setMatrixAt(many, M.set(x[0] * size, y[0] * size, z[0] * size, at[0], x[1] * size, y[1] * size, z[1] * size, at[1], x[2] * size, y[2] * size, z[2] * size, at[2], 0, 0, 0, 1)); leaves.setColorAt(many++, C.setRGB(...hue)); } };
  group.add(leaves, bands.mesh, streaks.mesh, ...Object.values(glow).map(g => g.mesh));
  return {
    group,
    update(life: Life, light: Light, rides: Rides, earth: number): void {
      many = 0; for (const g of Object.values(glow)) g.begin(); streaks.begin();
      drifting(glow, addLeaf, life, rides); underfoot(glow, life, light, rides); alongWave(glow, life, rides); fromGates(glow, rides, light); aroundMount(glow, life, rides); onLance(glow, streaks, life, rides); stardust(glow, life, earth);
      for (const g of Object.values(glow)) g.end(); streaks.end();
      leaves.count = many; leaves.visible = many > 0; leaves.instanceMatrix.needsUpdate = true; if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
      bands.set(rides.bike * smoothstep(0.1, 0.9, life.gait), rides.lift);
    },
  };
}
