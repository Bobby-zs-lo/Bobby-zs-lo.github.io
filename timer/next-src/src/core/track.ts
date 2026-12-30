// Movements that are written down as keys: a moment, what is true then, and how it is reached.
import { smoothstep } from './ease.ts';

/** How a key is reached: softly, evenly, ever faster, ever slower, or not at all until its moment. */
export type Pace = 'soft' | 'even' | 'in' | 'out' | 'cut';
const PACES: Readonly<Record<Pace, (t: number) => number>> = { soft: t => smoothstep(0, 1, t), even: t => t, in: t => t ** 2.6, out: t => 1 - (1 - t) ** 2.6, cut: t => t < 1 ? 0 : 1 };
export interface Key<V> { readonly ms: number; readonly to: V; readonly pace: Pace }
export type Track<V> = readonly Key<V>[];

/** What a track says at a moment. `mix` blends two keys; it also gets how even the way is, for jumps. */
export function read<V>(track: Track<V>, ms: number, mix: (a: V, b: V, t: number, even: number) => V): V {
  const k = track.findLastIndex(key => key.ms <= ms), a = track[Math.max(0, k)]!, b = track[k + 1];
  if (k < 0 || !b) return a.to;
  const even = (ms - a.ms) / (b.ms - a.ms);
  return mix(a.to, b.to, PACES[b.pace](even), even);
}

/** From one moment to another. */
export type Window = readonly [from: number, to: number];
export const within = (windows: readonly Window[], ms: number): boolean => windows.some(([from, to]) => ms >= from && ms <= to);
/** Softly in and out of windows, 0 to 1. */
export const strengthIn = (windows: readonly Window[], ms: number, softMs: number): number => windows.reduce((most, [from, to]) => Math.max(most, smoothstep(from, from + softMs, ms) * (1 - smoothstep(to - softMs, to, ms))), 0);
