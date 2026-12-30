/** 0 up to `from`, 1 after `to`, and a soft rise in between. */
export function smoothstep(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

/** Like `smoothstep`, but with an even pace in between: a fifth of the way to get going and a fifth to slow down. */
export function glide(from: number, to: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from))), ramp = 0.2, all = 2 * ramp * (1 - ramp);
  if (t < ramp) return t * t / all;
  return t > 1 - ramp ? 1 - (1 - t) ** 2 / all : (t - ramp / 2) / (1 - ramp);
}

export const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
/** How far `x` is on the way from `from` to `to`, from 0 to 1. */
export const part = (from: number, to: number, x: number): number => clamp01((x - from) / (to - from));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
