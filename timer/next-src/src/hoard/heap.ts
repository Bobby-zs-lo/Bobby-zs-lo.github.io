// The shape of the gold under the dragon. The scene's shaders use the same
// formula (HEAP_SHAPE), so that everything on the gold really lies on it.
import { randomAt } from '../core/rng.ts';

export interface Heap { readonly radius: number; readonly height: number }
/** The middle of the heap, a little behind the middle of the hall. */
export const HEAP_AT = [0, 0.02, -0.6] as const;
const FLAT = 0.45, POWER = 0.92;

/** The heap loses height first, so the dragon sinks all the time. */
export function heapFor(left: number): Heap {
  return { radius: 6.5 * left ** 0.2, height: 3.9 * left ** 0.62 };
}
/** Height of the gold at a place, counted from the middle of the heap. */
export function heapHeight(x: number, z: number, { radius, height }: Heap): number {
  const r = Math.hypot(x, z) / radius;
  return height * Math.min(1, Math.max(0, (1 - r) / (1 - FLAT))) ** POWER;
}
export const HEAP_SHAPE = /* glsl */`
uniform vec2 uHeap;    // radius, height
float heapHeight(vec2 at) {
  float r = length(at) / uHeap.x;
  return uHeap.y * pow(clamp((1.0 - r) / ${(1 - FLAT).toFixed(3)}, 0.0, 1.0), ${POWER.toFixed(3)});
}
`;

export interface Coin {
  /** Place as a part of the heap's radius; above 1 it has rolled onto the floor. */
  readonly at: readonly [number, number];
  readonly size: number;
  /** Coins with a high rank go first. */
  readonly rank: number;
  readonly lean: readonly [number, number];
  readonly spin: number;
  readonly tone: number;
}
/** Spreads the ranks evenly, so that coins leave at a steady pace. */
const GOLDEN = 0.6180339887;
const SEED = 21, SPILL = 0.055, BEHIND = 0.72;

/** The loose coins on top. The far side of the heap, which nobody can see, stays empty. */
export function heapCoins(count: number): Coin[] {
  const chance = (i: number, k: number) => randomAt(SEED + k, i);
  return Array.from({ length: count }, (_, i): Coin => {
    const spilled = chance(i, 0) < SPILL, r = spilled ? 1 + 0.3 * chance(i, 1) ** 1.6 : 1.02 * Math.sqrt(chance(i, 1));
    const a = (chance(i, 2) * 2 - 1) * Math.PI * BEHIND, wild = spilled ? 0.1 : 0.36;
    return {
      at: [Math.sin(a) * r, Math.cos(a) * r], size: 0.27 * (0.85 + 0.27 * chance(i, 3)), rank: (i * GOLDEN) % 1,
      lean: [(chance(i, 5) + chance(i, 6) - 1) * wild * 1.7, (chance(i, 7) + chance(i, 8) - 1) * wild * 1.7], spin: chance(i, 9) * Math.PI * 2, tone: 0.84 + 0.3 * chance(i, 10),
    };
  });
}
/** The part of the loose coins that is still there. */
export const coinsLeft = (left: number): number => 0.2 + 0.8 * Math.sqrt(left);

export interface Gem { readonly at: readonly [number, number]; readonly size: number; readonly kind: 0 | 1 | 2; readonly turn: number; /** Part of the timer at which it is taken. */ readonly gone: number }
export const GEM_COUNT = 40;
export const GEMS: readonly Gem[] = Array.from({ length: GEM_COUNT }, (_, i): Gem => {
  const chance = (k: number) => randomAt(SEED + 40 + k, i), a = (chance(0) * 2 - 1) * 1.9, r = 0.6 + 0.4 * chance(1);
  return { at: [Math.sin(a) * r, Math.cos(a) * r], size: 0.16 + 0.12 * chance(2), kind: (i % 3) as 0 | 1 | 2, turn: chance(3) * 6, gone: (i + 1) / (GEM_COUNT + 1) };
});

/** The heap of loot on deck, for a load from 0 to 1: half length, half width, height and foot. */
export function lootFor(load: number): { readonly long: number; readonly wide: number; readonly high: number; readonly foot: number } {
  const k = Math.sqrt(load);
  return { long: 0.85 + 1.35 * k, wide: 0.44 + 0.52 * k, high: 0.15 + 1.25 * load ** 0.8, foot: -0.42 + 0.45 * k };
}
export function lootHeight(x: number, z: number, load: number): number {
  const { long, wide, high, foot } = lootFor(load);
  return foot + high * Math.sqrt(Math.max(0, 1 - ((x - 0.2) / long) ** 2 - (z / wide) ** 2));
}
