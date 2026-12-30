// Keeps the picture smooth: measures frame times and gives up detail when a
// device cannot keep up. Resolution goes first, because it is seen least.
export interface Level {
  /** Most screen pixels drawn per layout pixel. */
  readonly pixels: number;
  /** Size of the shadow picture. */
  readonly shadow: number;
  /** Draw the shadows again every so many frames. */
  readonly shadowEvery: number;
}

export const LEVELS: readonly Level[] = [
  { pixels: 2, shadow: 2048, shadowEvery: 1 },
  { pixels: 1.5, shadow: 2048, shadowEvery: 1 },
  { pixels: 1.5, shadow: 1024, shadowEvery: 2 },
  { pixels: 1.2, shadow: 1024, shadowEvery: 3 },
  { pixels: 1, shadow: 1024, shadowEvery: 4 },
  { pixels: 0.75, shadow: 512, shadowEvery: 6 },
];

const SLOW_MS = 24;           // over this the picture stutters
const FAST_MS = 14;           // under this there is room for more
const SLOW_FOR_MS = 1_500;
const FAST_FOR_MS = 30_000;
const PAUSE_MS = 250;         // longer than this was a pause, not a slow frame
const HELPED = 0.9;           // less detail counts as useful when it saves at least a tenth of the time
const REST_MS = 600_000;      // when it was of no use, for example in a phone's battery saver, leave it for a while

export interface Quality {
  readonly level: number;
  /** Best level this device has not failed at. */
  readonly best: number;
  readonly average: number;
  readonly slowMs: number;
  readonly fastMs: number;
  /** Where the present way down began. */
  readonly from: { readonly level: number; readonly best: number; readonly average: number } | null;
  /** Time left before trying to go down again. */
  readonly restMs: number;
}

export function startQuality(level = 0): Quality {
  return { level, best: 0, average: 16, slowMs: 0, fastMs: 0, from: null, restMs: 0 };
}

/** One step down. At the bottom, goes back to where it began when less detail was of no use. */
function lower(q: Quality): Quality {
  const from = q.from ?? { level: q.level, best: q.best, average: q.average };
  if (q.level < LEVELS.length - 1) return { ...q, level: q.level + 1, best: q.level + 1, slowMs: 0, fastMs: 0, from };
  if (from.level < q.level && q.average > from.average * HELPED) return { ...startQuality(from.level), best: from.best, average: q.average, restMs: REST_MS };
  return { ...q, slowMs: 0 };
}

export function stepQuality(q: Quality, frameMs: number): Quality {
  if (frameMs > PAUSE_MS) return { ...q, slowMs: 0, fastMs: 0 };
  const average = q.average + (frameMs - q.average) * 0.1, restMs = Math.max(0, q.restMs - frameMs);
  const slowMs = average > SLOW_MS && restMs === 0 ? q.slowMs + frameMs : 0;
  const fastMs = average < FAST_MS ? q.fastMs + frameMs : 0;
  const next: Quality = { ...q, average, slowMs, fastMs, restMs, from: average > SLOW_MS ? q.from : null };
  if (slowMs > SLOW_FOR_MS) return lower(next);
  if (fastMs > FAST_FOR_MS && q.level > q.best) return { ...startQuality(q.level - 1), best: q.best };
  return next;
}
