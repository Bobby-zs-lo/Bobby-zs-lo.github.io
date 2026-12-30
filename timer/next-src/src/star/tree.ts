// The tree beside the keeper: a sapling that grows, blossoms, stands green,
// turns gold, loses leaf after leaf, and waits in the snow.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { blossomAgainAt, meltAt } from './finale.ts';
import type { Life } from './life.ts';

/** At a part of the timer: size of the tree, thickness of its wood, and how often its branches have divided. */
const GROWTH: readonly (readonly [at: number, size: number, thick: number, depth: number])[] = [[0, 0.40, 0.20, 3], [0.09, 0.42, 0.22, 3], [0.36, 0.70, 0.58, 5], [0.62, 0.84, 0.84, 6], [0.94, 0.86, 0.90, 6], [1, 0.86, 0.90, 6]];
export interface Grown { readonly size: number; readonly thick: number; readonly depth: number }
export function grownAt({ progress }: Pick<Life, 'progress'>): Grown {
  const k = Math.min(GROWTH.length - 2, Math.max(0, GROWTH.findLastIndex(([at]) => at <= progress))), a = GROWTH[k]!, b = GROWTH[k + 1]!, t = clamp01((progress - a[0]) / (b[0] - a[0]));
  return { size: lerp(a[1], b[1], t), thick: lerp(a[2], b[2], t), depth: lerp(a[3], b[3], t) };
}

// ── leaves and petals ───────────────────────────────────────────────────────
/** Places in the tree. Each carries a blossom in spring and a leaf in summer. */
export const LEAVES = 3_600;
export const FALL = { from: 0.6, to: 0.875 } as const, PETALS = { from: 0.40, to: 0.50 } as const;
const share = (place: number, { from, to }: { readonly from: number; readonly to: number }): number => lerp(from, to, (place + 0.5) / LEAVES);
/** When the leaf of a place lets go, as a part of the timer. */
export const fallShare = (place: number): number => share(place, FALL);
export const petalShare = (place: number): number => share(place, PETALS);
export const leafOn = (place: number, progress: number): boolean => progress < fallShare(place);

/** How far the buds have opened; the petals fall later, one by one. */
export const bloomAt = ({ progress, finaleMs }: Life): number => finaleMs > 0 ? blossomAgainAt(finaleMs) : smoothstep(0.275, 0.345, progress);
/** Leaves of summer, after the first small ones of spring. */
export const greenAt = ({ progress, finaleMs }: Life): number => finaleMs > 0 ? 0 : smoothstep(0.42, 0.53, progress);
/** The young leaves of the sapling, which make room for the blossoms. */
export const youngAt = ({ progress, finaleMs }: Life): number => finaleMs > 0 ? 0 : 1 - smoothstep(0.27, 0.34, progress);
/** How far the leaves have turned from green to gold and red. */
export const turnedAt = ({ progress }: Life): number => smoothstep(0.55, 0.70, progress);

export const snowAt = ({ progress, finaleMs }: Life): number => finaleMs > 0 ? 1 - meltAt(finaleMs) : smoothstep(0.845, 0.935, progress);
