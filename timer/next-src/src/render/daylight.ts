// Light that changes with the time: a few moments are written down, the rest lies between them.
import { smoothstep } from '../core/ease.ts';
import type { Rgb } from './color.ts';

type Values<L> = { readonly [K in keyof L]: number | Rgb };

export function unit(v: Rgb): Rgb {
  const length = Math.hypot(...v);
  return [v[0] / length, v[1] / length, v[2] / length];
}
const step = (p: number | Rgb, q: number | Rgb, t: number): number | Rgb =>
  typeof p === 'number' ? p + ((q as number) - p) * t : [p[0] + ((q as Rgb)[0] - p[0]) * t, p[1] + ((q as Rgb)[1] - p[1]) * t, p[2] + ((q as Rgb)[2] - p[2]) * t];

/** Part of the way from one light to another. `keyFrom` stays a direction. */
export function between<L extends Values<L> & { readonly keyFrom: Rgb }>(a: L, b: L, t: number): L {
  const mixed = Object.fromEntries((Object.keys(a) as (keyof L)[]).map(k => [k, step(a[k], b[k], t)])) as unknown as L;
  return { ...mixed, keyFrom: unit(mixed.keyFrom) };
}
/** The light at `at` in a list of moments that is ordered by time. */
export function lightIn<L extends Values<L> & { readonly keyFrom: Rgb }>(keys: readonly (readonly [at: number, light: L])[], at: number, soft = false): L {
  const k = Math.min(keys.length - 2, Math.max(0, keys.findLastIndex(([from]) => from <= at))), [from, a] = keys[k]!, [to, b] = keys[k + 1]!;
  return between(a, b, soft ? smoothstep(from, to, at) : Math.min(1, Math.max(0, (at - from) / (to - from))));
}
