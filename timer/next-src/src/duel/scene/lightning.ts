// One stroke of lightning: a jagged line with a coloured glow and two branches,
// equally thin near and far.
import type { Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import type { Rgb } from '../../render/color.ts';
import type { createStreaks } from '../../render/glow.ts';
import { cross3, long3, plus, sub3, unit3 } from '../../core/rig.ts';

export interface Stroke {
  readonly from: Vec3; readonly to: Vec3; readonly hue: Rgb;
  /** 0 to 1: how far its life has gone. */
  readonly age: number;
  readonly seed: number;
  /** The place of the camera. */
  readonly eye: Vec3;
  readonly power?: number; readonly wide?: number;
}
/** Half the width for every unit of distance. */
const WIDE = 0.0026, BENDS = 13, SWAY = 0.075;
const flat = (d: Vec3): Vec3 => unit3(cross3(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]));

export function drawLightning(streaks: ReturnType<typeof createStreaks>, { from, to, hue, age, seed, eye, power = 1, wide = 1 }: Stroke): void {
  if (age < 0 || age > 1 || power <= 0.01) return;
  const span = sub3(to, from), long = long3(span), way = unit3(span), x = flat(way), y = cross3(way, x), white: Rgb = [hue[0] * 0.35 + 0.65, hue[1] * 0.35 + 0.65, hue[2] * 0.35 + 0.65], light = (1 - age) ** 0.8 * power;
  const wideAt = (p: Vec3): number => WIDE * wide * long3(sub3(p, eye)) * (1 - 0.6 * age);
  const point = (i: number, off: number): Vec3 => { const u = i / BENDS, sway = Math.sin(u * Math.PI) ** 0.5 * long * SWAY, r = (k: number): number => randomAt(seed + off, i * 2 + k) * 2 - 1; return plus(plus(plus(from, span, u), x, r(0) * sway * (1 + 0.4 * age)), y, r(1) * sway); };
  for (let i = 0; i < BENDS; i++) { const a = point(i, 0), b = point(i + 1, 0), u = wideAt(a), v = wideAt(b); streaks.add(a, u * 3.6, b, v * 3.6, hue, light * 0.34); streaks.add(a, u, b, v, white, light); }
  for (const [start, off] of [[3, 5], [7, 9]] as const) for (let i = 0; i < 4; i++) {
    const go = (j: number): Vec3 => plus(point(start, 0), sub3(point(start + j, off), point(start, off)), 1 + 0.5 * randomAt(seed, off)), a = go(i), b = go(i + 1);
    streaks.add(plus(a, y, long * 0.03 * i), wideAt(a) * (0.8 - 0.18 * i), plus(b, y, long * 0.03 * (i + 1)), wideAt(b) * (0.6 - 0.14 * i), white, light * 0.8);
  }
}
