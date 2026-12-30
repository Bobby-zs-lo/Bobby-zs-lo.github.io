// Repeatable "random" numbers. The same seed always builds the same castle.
// Method: mulberry32, whose n-th number can be calculated without the ones before it.

const STEP = 0x6d2b79f5;

/** The number at position `index` in the row that belongs to `seed`, from 0 up to but not including 1. */
export function randomAt(seed: number, index: number): number {
  let t = (seed + Math.imul(index + 1, STEP)) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
}

export interface Rng {
  next(): number;
  range(min: number, max: number): number;
  pick<T>(list: readonly T[]): T;
}

/** Reads the row from the start, one number at a time. */
export function createRng(seed: number): Rng {
  let index = 0;
  const next = () => randomAt(seed, index++);
  return {
    next,
    range: (min, max) => min + (max - min) * next(),
    pick: <T>(list: readonly T[]): T => {
      if (list.length === 0) throw new RangeError('Cannot pick from an empty list');
      return list[Math.floor(next() * list.length)] as T;
    },
  };
}
