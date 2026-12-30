// Gold in the air after zero: the burst that throws the coins up, and the
// rivers in which they come back from the ship and rise around the dragon.
// Coins that tumble quickly flicker, so they turn slowly, shine evenly, and
// the rivers glow underneath (measured by tests/e2e/flashes.py).
import { InstancedBufferAttribute, Vector3, type InstancedMesh } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { createGlow } from '../../render/glow.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { GOLD_FROM_MS, GOLD_UNTIL_MS } from '../finale.ts';
import { HEAP_AT } from '../heap.ts';
import type { Night } from '../night.ts';
import { pointOn, type Vec3 } from '../../core/place.ts';
import { nightMaterial, type Shared } from './materials.ts';

const BURST = 96, RIVER = 300, SPIRAL = 260, POINTS = 6, GLOWS = 34, CLOUD = 16;
const RIVER_S = 6.8, SPIRAL_S = 8.5;                   // how long a coin is on its way
const GOLD = hex('#ffc84a'), DUST = hex('#f0b25c'), DUST_MS = 2_300, EVEN = 'own += diffuseColor.rgb * vec3(0.82, 0.86, 1.0); diffuseColor.rgb *= 0.34; glow = 0.0; gloss = 0.0;';
const BURST_FROM_MS = 420, BURST_LASTS_MS = 3_900;

/** Turns a coin around two axes while it flies. */
const TUMBLE = /* glsl */`
mat3 tumble(float a, float b) {
  return mat3(cos(a), sin(a), 0.0, -sin(a), cos(a), 0.0, 0.0, 0.0, 1.0) * mat3(1.0, 0.0, 0.0, 0.0, cos(b), sin(b), 0.0, -sin(b), cos(b));
}
`;
const ALONG = /* glsl */`
uniform vec3 uWay[${POINTS}]; uniform vec3 uRun;      // seconds since it began, seconds until it ends, seconds for the whole way
attribute vec4 aFlow; attribute float aSize;          // place in the round, and distance from the middle of the river
vec3 wayAt(float t) {
  float s = clamp(t, 0.0, 0.9999) * ${POINTS - 1}.0; int k = int(s); float u = s - float(k);
  vec3 b = uWay[k], c = uWay[k + 1], a = k > 0 ? uWay[k - 1] : 2.0 * b - c, d = k < ${POINTS - 2} ? uWay[k + 2] : 2.0 * c - b;
  return 0.5 * (2.0 * b + (c - a) * u + (2.0 * a - 5.0 * b + 4.0 * c - d) * u * u + (3.0 * b - a - 3.0 * c + d) * u * u * u);
}
${TUMBLE}`;
const FLOWING = /* glsl */`
  float rounds = uRun.x / uRun.z + aFlow.x, along = fract(rounds), began = uRun.x - along * uRun.z;
  float there = step(0.0, began) * step(began, uRun.y - uRun.z) * smoothstep(0.0, 0.06, along) * (1.0 - smoothstep(0.94, 1.0, along));
  mat3 rolling = tumble(aFlow.y * 30.0 + uRun.x * 1.3, aFlow.z * 30.0 + uRun.x * 1.7);
  objectNormal = rolling * normal;
`;

/** The same curve as in the shader. */
function wayAt(way: readonly Vec3[], t: number): Vec3 {
  const s = Math.min(0.9999, Math.max(0, t)) * (POINTS - 1), k = Math.floor(s), u = s - k, b = way[k]!, c = way[k + 1]!;
  const a = way[k - 1], d = way[k + 2];
  return [0, 1, 2].map(i => {
    const p = b[i]!, q = c[i]!, before = a?.[i] ?? 2 * p - q, after = d?.[i] ?? 2 * q - p;
    return 0.5 * (2 * p + (q - before) * u + (2 * before - 5 * p + 4 * q - after) * u * u + (3 * p - before - 3 * q + after) * u ** 3);
  }) as unknown as Vec3;
}

function identity(mesh: InstancedMesh): InstancedMesh {
  for (let i = 0; i < mesh.count; i++) for (const k of [0, 5, 10, 15]) mesh.instanceMatrix.array[i * 16 + k] = 1;
  return mesh;
}

function createRiver(models: ReadonlyMap<string, Model>, shared: Shared, count: number, wide: number, seed: number) {
  const uWay = { value: Array.from({ length: POINTS }, () => new Vector3()) }, uRun = { value: new Vector3() }, geometry = toGeometry(models.get('coin')!);
  const chance = (i: number, k: number) => randomAt(seed + k, i), soft = (i: number, k: number) => (chance(i, k) + chance(i, k + 1) + chance(i, k + 2) - 1.5) * 1.3 * wide;
  geometry.setAttribute('aFlow', new InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => [chance(i, 0), soft(i, 1), soft(i, 4), soft(i, 7)]).flat()), 4));
  geometry.setAttribute('aSize', new InstancedBufferAttribute(new Float32Array(Array.from({ length: count }, (_, i) => 0.19 + 0.06 * chance(i, 10))), 1));
  const mesh = identity(placeMany(geometry, nightMaterial(shared, { name: 'river', color: EVEN, uniforms: { uWay, uRun }, vertexTop: ALONG, normal: FLOWING, shape: 'transformed = wayAt(along) + aFlow.yzw + rolling * position * aSize * there;' }), count));
  return {
    mesh,
    set(points: readonly Vec3[], sinceS: number, lastsS: number, wayS: number): void {
      points.forEach((p, i) => uWay.value[i]!.set(...p));
      uRun.value.set(sinceS, lastsS, wayS);
      mesh.visible = sinceS > 0 && sinceS < lastsS;
    },
  };
}

function createBurst(models: ReadonlyMap<string, Model>, shared: Shared) {
  const geometry = toGeometry(models.get('coin')!), uBurst = { value: 0 }, chance = (i: number, k: number) => randomAt(900 + k, i);
  geometry.setAttribute('aThrow', new InstancedBufferAttribute(new Float32Array(Array.from({ length: BURST }, (_, i) => {
    const a = chance(i, 0) * 2 * Math.PI, out = 1.2 + 4.6 * chance(i, 1);
    return [Math.sin(a) * out, 4.4 + 6.6 * chance(i, 2), Math.cos(a) * out, chance(i, 3)];
  }).flat()), 4));
  const mesh = identity(placeMany(geometry, nightMaterial(shared, {
    name: 'burst', color: EVEN, uniforms: { uBurst }, vertexTop: `uniform float uBurst; attribute vec4 aThrow;${TUMBLE}`,
    normal: 'float flown = max(0.0, uBurst - aThrow.w * 0.25); mat3 rolling = tumble(aThrow.w * 40.0 + flown * 2.4, flown * 3.1 + aThrow.x); objectNormal = rolling * normal;',
    shape: `{ vec3 at = aThrow.xyz * flown + vec3(aThrow.x, 0.0, aThrow.z) * 0.22 - vec3(0.0, 4.6 * flown * flown, 0.0);
      float shown = smoothstep(0.0, 0.08, flown) * (1.0 - smoothstep(2.7, 3.3, flown));
      transformed = vec3(at.x, max(0.06, at.y + 0.3), at.z) + rolling * position * 0.27 * shown; }`,
  }), BURST));
  mesh.position.set(...HEAP_AT);
  return { mesh, set(ms: number): void { uBurst.value = Math.max(0, ms - BURST_FROM_MS) / 1_000; mesh.visible = ms > BURST_FROM_MS && ms < BURST_FROM_MS + BURST_LASTS_MS; } };
}

/** Around the dragon from the heap up to its wings. */
function spiral(k: number): Vec3[] {
  return Array.from({ length: POINTS }, (_, i): Vec3 => {
    const t = i / (POINTS - 1), a = k * Math.PI + 4.2 * t, r = 5.6 - 2.0 * t;
    return [HEAP_AT[0] + Math.sin(a) * r, HEAP_AT[1] + 1.4 + 6.2 * t, HEAP_AT[2] + Math.cos(a) * r];
  });
}

export function createStreams(models: ReadonlyMap<string, Model>, shared: Shared) {
  const burst = createBurst(models, shared), river = createRiver(models, shared, RIVER, 0.30, 700), spirals = [0, 1].map(k => createRiver(models, shared, SPIRAL, 0.32, 740 + k * 20));
  const light = createGlow(GLOWS * 3 + CLOUD, 'puff');
  /** Gold dust in front of the rising dragon. It also hides the stripes of its belly, which would flicker on the way up. */
  function dust(ms: number): void {
    const t = (ms - BURST_FROM_MS) / DUST_MS;
    if (t <= 0 || t >= 1) return;
    for (let i = 0; i < CLOUD; i++) {
      const side = randomAt(950, i) * 2 - 1, up = randomAt(951, i), far = 1 - (1 - t) ** 3;
      light.add(HEAP_AT[0] + side * (0.7 + 2.3 * far), HEAP_AT[1] + 0.6 + (0.4 + 3.6 * up) * far, HEAP_AT[2] + 2.2 + 0.6 * randomAt(952, i), 0.7 + 1.5 * far, DUST, 0.55 * smoothstep(0, 0.12, t) * (1 - smoothstep(0.45, 1, t)));
    }
  }
  /** The river itself: soft gold that runs along the way, as far as the first coins have come. */
  function shine(way: readonly Vec3[], sinceS: number, lastsS: number, wayS: number): void {
    for (let i = 0; i < GLOWS; i++) {
      const t = (i + 0.5) / GLOWS, shown = smoothstep(0, 0.5, sinceS - t * wayS) * (1 - smoothstep(-0.6, 0, sinceS - lastsS + wayS - t * wayS));
      if (shown > 0) light.add(...wayAt(way, t), 0.60, GOLD, 0.62 * shown * smoothstep(0, 0.08, t) * (1 - smoothstep(0.92, 1, t)));
    }
  }
  return {
    meshes: [light.mesh, burst.mesh, river.mesh, ...spirals.map(s => s.mesh)],
    update(night: Night): void {
      const ms = night.finaleMs, since = (ms - GOLD_FROM_MS) / 1_000, lasts = (GOLD_UNTIL_MS - GOLD_FROM_MS) / 1_000 + 1.5, deck = pointOn(night.ship, [0.2, 0.9, 0]);
      const over: Vec3 = night.tall ? [6.6, -1.2, 8.8] : [8.4, 8.0, 3.2];
      burst.set(ms);
      const home: Vec3[] = [deck, over, night.tall ? [7.4, 2.6, 6.4] : [7.0, 6.0, 4.6], [5.0, 3.0, 4.9], [2.6, 1.7, 4.3], [0.6, 1.2, 3.4]];
      river.set(home, since, lasts, RIVER_S);
      light.begin();
      dust(ms);
      shine(home, since, lasts, RIVER_S);
      spirals.forEach((s, k) => { s.set(spiral(k), since - 0.6, lasts + 1, SPIRAL_S); shine(spiral(k), since - 0.6, lasts + 1, SPIRAL_S); });
      light.end();
    },
  };
}
