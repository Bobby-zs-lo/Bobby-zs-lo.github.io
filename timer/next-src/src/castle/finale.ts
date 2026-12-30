// Fireworks after zero, as a function of the time since zero. Never more than
// two new bursts per second: well under the limit of three flashes.
import { VIEW_ANGLE } from './ground.ts';
import { hex, type Rgb } from './palette.ts';
import type { Vec3 } from './plan.ts';

export const BURST_MS = 2_400;
export const MOST_BURSTS = 5;
const LIVELY_MS = 24_000, LIVELY_EVERY_MS = 620, CALM_EVERY_MS = 2_400;

export interface Burst {
  readonly startMs: number;
  readonly at: Vec3;
  readonly radius: number;
  readonly color: Rgb;
  /** 0 when it opens, 1 when it is gone. */
  readonly age: number;
  readonly seed: number;
}
interface Place { readonly at: Vec3; readonly radius: number }

/** World position from where things sit in the picture: right, up, and depth behind the castle. */
export function seen(right: number, up: number, back: number): Vec3 {
  const s = Math.sin(VIEW_ANGLE), c = Math.cos(VIEW_ANGLE);
  return [right * c - back * s, up, -right * s - back * c];
}

const place = (right: number, up: number, back: number, radius: number): Place => ({ at: seen(right, up, back), radius: radius * 1.25 });
const TALL: readonly Place[] = [place(-6.3, 13.5, 9, 2.3), place(6.6, 13.8, 9, 2.5), place(-8.6, 9.6, 11, 1.7), place(8.9, 9.9, 11, 1.8)];
const UPRIGHT: readonly Place[] = [place(-9.6, 13, 9, 2.6), place(9.9, 13.4, 10, 2.8), place(12.6, 7.4, 12, 2), place(-12.4, 7.2, 12, 1.9)];
const SIDEWAYS: readonly Place[] = [place(9.2, 13.4, 10, 3.3), place(-13, 4.6, 12, 1.9), place(16.2, 12.2, 12, 2.6), place(-16.5, 8.2, 14, 1.8)];
const WIDE: readonly Place[] = [place(-7.4, 13, 11, 2.3), place(10.4, 11.8, 10, 3.7), place(19.4, 9.4, 12, 3.1), place(14.2, 6.6, 13, 1.9), place(-19, 5.2, 14, 2)];
const COLORS: readonly Rgb[] = ['#ff4f74', '#35cbe6', '#ffb52e', '#a866ff', '#ff8a3d', '#5fe08a'].map(hex);

const placesFor = (shape: number) => shape < 0.58 ? TALL : shape < 1 ? UPRIGHT : shape < 1.75 ? SIDEWAYS : WIDE;
const LIVELY = Math.floor(LIVELY_MS / LIVELY_EVERY_MS);
const startOf = (i: number) => i < LIVELY ? i * LIVELY_EVERY_MS : LIVELY * LIVELY_EVERY_MS + (i - LIVELY) * CALM_EVERY_MS;

export function burstsAt(finaleMs: number, shape: number): Burst[] {
  const places = placesFor(shape);
  const calm = Math.max(0, finaleMs - LIVELY * LIVELY_EVERY_MS);
  const newest = finaleMs < LIVELY * LIVELY_EVERY_MS ? Math.floor(finaleMs / LIVELY_EVERY_MS) : LIVELY + Math.floor(calm / CALM_EVERY_MS);
  const found: Burst[] = [];
  for (let i = Math.max(0, newest - MOST_BURSTS); i <= newest; i++) {
    const startMs = startOf(i), age = (finaleMs - startMs) / BURST_MS;
    if (age < 0 || age >= 1) continue;
    const { at, radius } = places[i % places.length]!;
    found.push({ startMs, at, radius, color: COLORS[i % COLORS.length]!, age, seed: i });
  }
  return found;
}
