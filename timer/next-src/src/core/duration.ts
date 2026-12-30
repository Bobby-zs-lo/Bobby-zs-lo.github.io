/** A timer length is a whole number of seconds, so that beats and the clock face change together. */
export function isDuration(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value / 1000) && value > 0;
}

/** Refuses a timer length that cannot be counted down. */
export function requireDuration(durationMs: number): number {
  if (!isDuration(durationMs)) throw new RangeError(`Not a timer length: ${durationMs} ms`);
  return durationMs;
}
