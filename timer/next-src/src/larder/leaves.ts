// The leaves of the crown. Many of them come down in the course of the evening
// and stay on the grass: a second clock that never stands still.
import { clamp01 } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { createRng } from '../core/rng.ts';
import { sinceStart } from '../core/standstill.ts';
import type { Evening } from './evening.ts';

export interface Leaf {
  readonly at: Vec3;
  /** Outwards from the middle of its bunch. */
  readonly out: Vec3;
  readonly turn: number; readonly size: number; readonly shade: number;
  /** 0 to 4, one of the five autumn colours. */
  readonly tint: number;
  /** Progress at which it lets go; above 1 it stays. */
  readonly falls: number;
  /** Where it comes to rest. */
  readonly ground: Vec3;
}
type Bunch = readonly [x: number, y: number, z: number, size: number];
/** Bunches of leaves as in the drawing; art/larder/oak.py holds the wood behind them. */
export const TALL_CROWN: readonly Bunch[] = [
  [-5.1, 12.9, 0.5, 1.6], [-3.3, 14.1, 0.3, 1.35], [-5.9, 11.3, 0.2, 1.1], [5.2, 12.7, 0.5, 1.65], [3.5, 14.1, 0.3, 1.3], [6.0, 11.0, 0.2, 1.1],
  [0.2, 14.7, 0, 1.05], [-1.6, 14.7, 0.1, 1.05], [1.9, 14.7, 0.1, 1.0], [0, 14.05, 1.0, 0.72], [-1.7, 13.9, 1.0, 0.74], [1.7, 13.9, 1.0, 0.74],
];
export const WIDE_CROWN: readonly Bunch[] = [
  [-8.4, 8.4, 0.4, 1.25], [-6.9, 9.6, 0.4, 1.2], [-9.2, 7.0, 0.2, 0.9], [8.4, 8.6, 0.5, 1.55], [6.9, 10.0, 0.4, 1.35], [9.3, 6.9, 0.2, 1.1],
  [-5.0, 10.4, 0.3, 1.1], [-3.0, 10.9, 0.2, 1.05], [-1.0, 11.2, 0.1, 1.05], [1.0, 11.3, 0.1, 1.1], [3.0, 11.1, 0.2, 1.15], [5.0, 10.7, 0.3, 1.2],
  [-3.9, 9.9, 1.0, 0.70], [-1.3, 10.3, 1.0, 0.72], [1.3, 10.35, 1.0, 0.72], [3.9, 10.0, 1.0, 0.74],
  [-2.6, 10.1, 1.0, 0.70], [0, 10.4, 1.0, 0.70], [2.6, 10.2, 1.0, 0.70], [-5.6, 8.95, 1.0, 0.72], [5.6, 9.1, 1.0, 0.74], [-6.9, 7.7, 1.0, 0.62], [7.0, 7.7, 1.0, 0.70],
];
/** Leaves per bunch of size 1. Those on the far side are left out: nobody sees them. */
const PER_BUNCH = 114, FAR_SIDE = -0.45, FALLING = 0.68, SEED = 23, BEHIND = 3.6;
export const FALL_MS = 5_200;

/** The clock of the leaves. After zero the last ones still come down, and then it stands: what is on the tree by then stays there. */
export interface LeafClock { readonly nowMs: number; readonly leadMs: number; readonly stoodAtMs: number; readonly lastsMs: number; readonly fallMs: number }
export function leafClock({ elapsedMs, durationMs, finaleMs, settleMs, stoodAtMs, calm }: Evening): LeafClock {
  return { nowMs: elapsedMs + Math.min(finaleMs, FALL_MS), leadMs: settleMs, stoodAtMs, lastsMs: durationMs, fallMs: calm ? 1 : FALL_MS };   // with reduced motion a leaf is on the tree or on the grass
}
/** 0 on the tree, 1 on the grass. scene/leaves.ts says the same to the graphics chip. */
export function fallenAt(falls: number, { nowMs, leadMs, stoodAtMs, lastsMs, fallMs }: LeafClock): number {
  return clamp01(sinceStart({ elapsedMs: nowMs, settleMs: leadMs, stoodAtMs }, falls * lastsMs) / fallMs);
}

/** In front of the mice, between the grass on both sides. */
const onPath = ([x, , z]: Vec3): boolean => Math.abs(x) < 5.5 && z > 6;
/** Progress at which this share of the leaves is down. Towards the night more and more of them let go: at the end almost twice as many as at first. */
const EARLY = 0.74, LATE = 1 - EARLY;
const whenFallen = (share: number): number => (Math.sqrt(EARLY * EARLY + 4 * LATE * share) - EARLY) / (2 * LATE);

/** `reach` is half the width of the grass on which leaves come to rest, `front` where the picture ends towards the viewer. */
export function leavesOf(crown: readonly Bunch[], reach: number, front = 10.6): readonly Leaf[] {
  const { next: rng } = createRng(SEED), wide = (d: number): number => (rng() * 2 - 1) * d, out: Leaf[] = [];
  for (const [x, y, z, size] of crown) for (let i = 0; i < Math.round(PER_BUNCH * size * size); i++) {
    const back = FAR_SIDE + (1 - FAR_SIDE) * rng(), around = rng() * 2 * Math.PI, flat = Math.sqrt(1 - back * back), dir: Vec3 = [Math.cos(around) * flat, Math.sin(around) * flat, back], far = size * (0.88 + 0.22 * rng());
    const at: Vec3 = [x + dir[0] * far, y + dir[1] * far * 0.84, z + dir[2] * far * 0.9], faces = dir[2] > -0.2;
    const ground: Vec3 = [Math.max(-reach, Math.min(reach, at[0] * 0.9 + wide(4))), 0.09 + 0.04 * rng(), BEHIND + (front - BEHIND) * rng() ** 1.25];
    out.push({
      at, out: [dir[0] + wide(0.4), dir[1] + 0.2 + wide(0.4), dir[2] + 0.2 + wide(0.4)], turn: rng() * 2 * Math.PI, size: 0.60 + 0.28 * rng(), shade: 0.8 + 0.35 * rng(),
      tint: Math.floor(rng() * 5), falls: faces && rng() < FALLING ? 0 : 2, ground,
    });
  }
  // The falls are spread evenly, so that every moment has its leaf: by themselves those that land on the open path, where they are seen best.
  const order = out.flatMap((leaf, i) => leaf.falls === 0 ? [{ i, open: onPath(leaf.ground), chance: rng() }] : []).toSorted((a, b) => a.chance - b.chance);
  const rank = new Map([true, false].flatMap(open => order.filter(o => o.open === open).map(({ i }, k, all) => [i, whenFallen((k + 0.5) / all.length)] as const)));
  return out.map((leaf, i) => ({ ...leaf, falls: rank.get(i) ?? 2 }));
}
