// Fireworks, confetti, and the puff of dust under a stone that lands.
import { DoubleSide, Group, InstancedBufferAttribute, PlaneGeometry } from 'three';
import { randomAt } from '../../core/rng.ts';
import { burstsAt, MOST_BURSTS, type Burst } from '../finale.ts';
import { smoothstep } from '../ground.ts';
import { CONFETTI, hex, mix, WHITE } from '../palette.ts';
import { BUILT_AT, type CastlePlan, type Vec3 } from '../plan.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { toyMaterial, type Shared } from './materials.ts';
import { placeMany } from '../../render/models.ts';
import { countUntil } from './stones.ts';

const RAYS = 46, TRAIL = 3, TRAIL_AGE = 0.34;
const DUST_STONES = 4, DUST_PUFFS = 6, DUST_MS = 620;
const DUST = hex('#fff2df'), CHIP = hex('#ffd27a');
/** The stone that the mason in the yard shapes, and the chips that fly off it on every second. */
const SHAPED: Vec3 = [1.95, 0.8, 10.62];
const CHIPS = 7, CHIPS_MS = 460;
const PAPERS = 240, PAPER_SEED = 77;
const GOLDEN_ANGLE = 2.39996;

const PAPER_SHAPE = /* glsl */`
{
  float fall = mod(aFall.x + uFinale * aFall.y, 13.0);
  float y = 12.6 - fall;
  float a = uFinale * aFall.z + aFall.x;
  vec3 p = position * vec3(0.15, 0.10, 1.0);
  p.yz = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.yz;
  p.xz = mat2(cos(a * 0.7), sin(a * 0.7), -sin(a * 0.7), cos(a * 0.7)) * p.xz;
  float shown = smoothstep(0.0, 0.5, uFinale - aFall.x * 0.22) * smoothstep(0.0, 0.5, fall) * smoothstep(12.9, 12.3, fall);
  transformed = p * shown + vec3(aStart.x + sin(a * 0.6) * 0.5, y, aStart.y + cos(a * 0.5) * 0.4);
}
`;

type Glow = ReturnType<typeof createGlow>;
type Streaks = ReturnType<typeof createStreaks>;

/** Where a spark is when the burst has reached this age: fast at first, then hanging in the air and sinking. */
function sparkAt({ at, radius }: Burst, dir: Vec3, age: number): Vec3 {
  const d = radius * (1 - (1 - age) ** 3.4), sink = radius * 0.42 * age * age;
  return [at[0] + dir[0] * d, at[1] + dir[1] * d - sink, at[2] + dir[2] * d];
}

function drawBurst(sparks: Glow, streaks: Streaks, burst: Burst): void {
  const { radius, age, seed, color } = burst;
  const fade = (1 - smoothstep(0.55, 1, age)) * smoothstep(0, 0.07, age), thick = 0.03 + radius * 0.009;
  for (let k = 0; k < RAYS; k++) {
    const y = 1 - 2 * (k + 0.5) / RAYS, flat = Math.sqrt(1 - y * y), turn = k * GOLDEN_ANGLE + seed;
    const dir: Vec3 = [flat * Math.cos(turn), y, flat * Math.sin(turn)];
    const tail = Math.max(0, age - TRAIL_AGE * (1 - age * 0.45));
    let last = sparkAt(burst, dir, tail);
    for (let i = 1; i <= TRAIL; i++) {
      const t = i / TRAIL, next = sparkAt(burst, dir, tail + (age - tail) * t);
      streaks.add(last, thick * (0.35 + 0.65 * (t - 1 / TRAIL)), next, thick * (0.35 + 0.65 * t), mix(color, WHITE, 0.15 * t), fade * (0.3 + 0.7 * t));
      last = next;
    }
    sparks.add(last[0], last[1], last[2], 0.11 + radius * 0.03, mix(color, WHITE, 0.4), fade * (0.85 + 0.15 * Math.sin(age * 12 + k * 2.1)));
  }
}

export function createShow(plan: CastlePlan, shared: Shared) {
  const group = new Group();
  const sparks = createGlow(MOST_BURSTS * RAYS, 'spark'), streaks = createStreaks(MOST_BURSTS * RAYS * TRAIL), dust = createGlow(DUST_STONES * DUST_PUFFS + CHIPS * 2, 'puff');
  const births = plan.stones.map(s => s.birth);
  const uFinale = { value: 0 };

  const sheet = new PlaneGeometry(1, 1);
  const chance = (i: number, k: number) => randomAt(PAPER_SEED + k, i);
  const each = (n: number, read: (i: number) => readonly number[]) => new InstancedBufferAttribute(new Float32Array(Array.from({ length: PAPERS }, (_, i) => read(i)).flat()), n);
  sheet.setAttribute('aStart', each(2, i => [chance(i, 0) * 17 - 8, 5.5 + chance(i, 1) * 6.5]));
  sheet.setAttribute('aFall', each(3, i => [chance(i, 2) * 13, 1.1 + chance(i, 3) * 0.8, 1.5 + chance(i, 4) * 3]));
  sheet.setAttribute('aTint', each(3, i => CONFETTI[i % CONFETTI.length]!));
  const paper = placeMany(sheet, toyMaterial(shared, {
    name: 'paper', uniforms: { uFinale }, vertexTop: 'uniform float uFinale; attribute vec2 aStart; attribute vec3 aFall, aTint; varying vec3 vTint;',
    shape: `vTint = aTint;${PAPER_SHAPE}`, fragmentTop: 'varying vec3 vTint;', color: 'diffuseColor.rgb = vTint;', glow: 'totalEmissiveRadiance += diffuseColor.rgb * 0.35;',
  }, { vertexColors: false, side: DoubleSide }), PAPERS);
  const { array } = paper.instanceMatrix;
  for (let i = 0; i < PAPERS; i++) for (const k of [0, 5, 10, 15]) array[i * 16 + k] = 1;
  group.add(streaks.mesh, sparks.mesh, dust.mesh, paper);

  function drawDust(progress: number, durationMs: number, settleMs: number): void {
    const newest = countUntil(births, progress) - 1;
    for (let k = Math.max(0, newest - DUST_STONES + 1); k <= newest; k++) {
      const stone = plan.stones[k]!;
      const t = ((progress - stone.birth) * durationMs + settleMs) / DUST_MS;
      if (t >= 1 || stone.kind === 'flame') continue;
      const open = 1 - (1 - t) ** 3, y = stone.at[1] - stone.size[1] / 2 + 0.05;
      for (let i = 0; i < DUST_PUFFS; i++) {
        const a = i / DUST_PUFFS * Math.PI * 2 + k, reach = Math.max(stone.size[0], stone.size[2]) * 0.5 + 0.34 * open;
        dust.add(stone.at[0] + Math.sin(a) * reach, y + open * 0.16, stone.at[2] + Math.cos(a) * reach, 0.07 + 0.11 * open, DUST, 0.75 * (1 - t));
      }
    }
  }

  function drawChips(elapsedMs: number): void {
    const second = Math.floor(elapsedMs / 1000), t = (elapsedMs - second * 1000) / CHIPS_MS;
    if (t >= 1) return;
    for (let i = 0; i < CHIPS; i++) {
      const a = (i + chance(second, 5)) / CHIPS * Math.PI * 2, far = (0.3 + 0.35 * chance(second * CHIPS + i, 6)) * (1 - (1 - t) ** 2);
      const x = SHAPED[0] + Math.sin(a) * far, z = SHAPED[2] + Math.cos(a) * far, y = SHAPED[1] + t * 1.5 - t * t * 1.9;
      dust.add(x, y, z, 0.055 * (1 - t * 0.4), CHIP, 1 - t * t);
      dust.add(SHAPED[0] + Math.sin(a) * 0.3 * (0.6 + t), SHAPED[1] + t * 0.12, SHAPED[2] + Math.cos(a) * 0.3 * (0.6 + t), 0.07 + 0.09 * t, DUST, 0.5 * (1 - t));
    }
  }

  return {
    group,
    update(progress: number, durationMs: number, settleMs: number, finaleMs: number, shape: number, calm: boolean): void {
      dust.begin();
      if (finaleMs === 0 && !calm) drawDust(progress, durationMs, settleMs);
      if (!calm && progress > 0 && progress < BUILT_AT) drawChips(progress * durationMs + settleMs);
      dust.end();
      sparks.begin(); streaks.begin();
      if (finaleMs > 0) for (const burst of burstsAt(finaleMs, shape)) drawBurst(sparks, streaks, burst);
      sparks.end(); streaks.end();
      uFinale.value = finaleMs / 1000;
      paper.visible = finaleMs > 0 && !calm;
    },
  };
}
