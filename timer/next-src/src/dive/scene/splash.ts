// White water: foam around what stands in the sea, and at the end the crowns,
// drops and threads of water when Barcarole breaks the surface.
import { Group } from 'three';
import { clamp01, smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix, WHITE, type Rgb } from '../../render/color.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { shipAt } from '../craft.ts';
import { ARRIVED_MS, runsOff, SPLASHES, stirredAt } from '../finale.ts';
import { rocked } from '../road.ts';
import type { Tide } from '../tide.ts';
import { FLOOR, MID, SURFACE } from '../water.ts';
import type { FoamRing } from './sea.ts';

const SPRAY: Rgb = hex('#c4f0ff'), THREAD = hex('#dcf8ff'), SAND = hex('#7f96cc');
const TONGUES = 64, BENDS = 3, DROPS = 52, DROP_S = 1.35, GRAVITY = 11, PUFFS = 30;
/** Where water runs off the neck and the chin: root and length. */
const RUNS: readonly (readonly [at: Vec3, long: number])[] = [[[-6.6, 13.4, 2.2], 4.0], [[-5.0, 15.2, 2.1], 5.4], [[-3.0, 15.5, 2.2], 5.0], [[1.0, 13.7, 4.2], 3.6], [[2.4, 14.0, 5.0], 2.8], [[5.6, 9.9, -0.4], 1.2]];
const THREADS = 24;
const chance = (seed: number, i: number): number => randomAt(seed, i);

/** Sand is thrown up when the sleeper lifts itself off the ground. */
function stirSand(dust: ReturnType<typeof createGlow>, { finaleMs }: Tide): void {
  for (let i = 0; i < PUFFS; i++) {
    const t = (finaleMs - 500 - 1_300 * chance(121, i)) / 3_600;
    if (t <= 0 || t >= 1) continue;
    const a = chance(122, i) * 6.283, r = 3.2 + 3.4 * chance(123, i) + 1.4 * t;
    dust.add(MID + Math.sin(a) * r, FLOOR + 0.5 + 2.4 * t * chance(124, i), Math.cos(a) * r + 1, 0.7 + 2.0 * t ** 0.6, SAND, 0.34 * Math.min(1, t * 8) * (1 - t));
  }
}
/** The foam on the surface: around the spire, the ship and every place where the body goes through. */
function foamAt(tide: Tide): readonly FoamRing[] {
  const ship = shipAt(tide).at, rough = SPLASHES.map(({ fromMs, x, z }): FoamRing => [x, z, 1.9 + 0.8 * smoothstep(0, 900, tide.finaleMs - fromMs), smoothstep(0, 250, tide.finaleMs - fromMs)]);
  return [[MID, 0, 1.75, 1], [ship[0] - 0.1, ship[2] + 0.2, 1.9, 0.9], ...rough];
}

export function createSplash() {
  const group = new Group(), lines = createStreaks(SPLASHES.length * TONGUES * BENDS + RUNS.length * THREADS), drops = createGlow(SPLASHES.length * DROPS, 'spark'), dust = createGlow(PUFFS, 'puff');
  lines.mesh.renderOrder = 19; drops.mesh.renderOrder = 20; dust.mesh.renderOrder = 11;
  group.add(lines.mesh, drops.mesh, dust.mesh);

  /** Tongues of water around the place where the body goes through; high at first, then a restless edge. */
  function crown(k: number, tide: Tide): void {
    const white = 0.92 * (1 - 0.6 * stirredAt(tide.finaleMs));
    const { fromMs, x, z } = SPLASHES[k]!, t = (tide.finaleMs - fromMs) / 1_000;
    if (t <= 0) return;
    const burst = Math.min(1, t / 0.28) * Math.exp(-Math.max(0, t - 0.28) * 1.1), rest = (0.35 + 0.75 * Math.exp(-Math.max(0, tide.finaleMs - ARRIVED_MS - 2_700) / 5_000)) * smoothstep(0.2, 1.4, t);
    for (let i = 0; i < TONGUES; i++) {
      const n = k * 100 + i, a = (i + chance(91, n)) / TONGUES * 6.283, r = 1.65 * (0.92 + 0.45 * chance(92, n)), high = (2.6 * burst + rest * (0.65 + 0.35 * Math.sin(tide.seconds * (2.2 + chance(95, n)) + n))) * (0.45 + 0.75 * chance(93, n)), lean = (0.25 + 0.55 * chance(94, n)) * Math.min(1, high);
      const sx = Math.sin(a) * r, sz = Math.cos(a) * r * 0.85, wide = 0.10 + 0.10 * chance(102, n), color = mix(SPRAY, WHITE, chance(96, n)), strength = white * clamp01(high * 4);
      const bend = (b: number): Vec3 => { const up = b / BENDS, out = 1 + lean * up ** 2.4; return [x + sx * out, SURFACE - 0.12 + (high + 0.12) * Math.sin(up * Math.PI / 2), z + sz * out]; };
      for (let b = 0; b < BENDS; b++) lines.add(bend(b), wide * (1 - b / BENDS) ** 0.8, bend(b + 1), Math.max(0.010, wide * (1 - (b + 1) / BENDS) ** 0.8), color, strength);
    }
  }
  function spray(k: number, tide: Tide): void {
    const { fromMs, x, z } = SPLASHES[k]!, since = (tide.finaleMs - fromMs) / 1_000, calmer = 1 - 0.85 * smoothstep(ARRIVED_MS + 2_500, ARRIVED_MS + 9_000, tide.finaleMs);
    for (let i = 0; i < DROPS && since > 0; i++) {
      const n = k * 100 + i, own = since - chance(97, n) * DROP_S;
      if (own < 0) continue;
      const round = Math.floor(own / DROP_S), t = own % DROP_S, m = n + round * 331, a = chance(98, m) * 6.283, up = (4.5 + 5.5 * chance(99, m)) * (0.35 + 0.65 * calmer), out = 0.5 + 1.8 * chance(100, m), y = up * t - 0.5 * GRAVITY * t * t;
      if (y > -0.1) drops.add(x + Math.sin(a) * (1.4 + out * t), SURFACE + y, z + Math.cos(a) * (1.2 + out * t), 0.05 + 0.08 * chance(101, m), mix(SPRAY, WHITE, 0.6), 0.9 * (0.25 + 0.75 * calmer) * (1 - 0.6 * stirredAt(tide.finaleMs)));
    }
  }
  function threads(tide: Tide): void {
    const strength = runsOff(tide.finaleMs);
    if (strength <= 0) return;
    RUNS.forEach(([root, long], k) => {
      const [x, y, z] = rocked(root, tide.seconds, 1);
      for (let i = 0; i < THREADS; i++) {
        const n = k * 50 + i, h = long * (0.35 + 0.65 * chance(111, n)), t = (tide.seconds * (0.8 + 0.5 * chance(112, n)) + chance(113, n)) % 1, px = x + 0.9 * (chance(114, n) + chance(115, n) - 1), top = y - h * Math.max(0, t * 1.5 - 0.5), low = y - h * Math.min(1, t * 1.5);
        lines.add([px, top, z], 0.045, [px, low, z], 0.012, THREAD, 0.95 * strength * (1 - t * t));
      }
    });
  }
  return {
    group,
    /** Returns the foam on the surface. */
    update(tide: Tide): readonly FoamRing[] {
      lines.begin(); drops.begin(); dust.begin();
      if (tide.finaleMs > 0) { SPLASHES.forEach((_, k) => { crown(k, tide); spray(k, tide); }); threads(tide); stirSand(dust, tide); }
      lines.end(); drops.end(); dust.end();
      return foamAt(tide);
    },
  };
}
