// What hangs in the night sky: lanterns that rise, and the stars of the two.
// Places are places in the picture, x and y from -1 to 1, because all of this is far away.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { randomAt } from '../core/rng.ts';
import { sinceStart } from '../core/standstill.ts';
import { LANTERNS_FROM_MS, MEET_MS } from './finale.ts';
import type { Night } from './night.ts';

const SEED = 4_242, SPOTS = 36, CANDIDATES = 24, GOLDEN = 0.618034;
type Spot = readonly [x: number, y: number];
type Shape = 'tall' | 'wide';
/** Free sky: not behind the clock, the buttons, or the moon at its largest. */
const FREE: Readonly<Record<Shape, (x: number, y: number) => boolean>> = {
  tall: (x, y) => y > -0.66 && y < 0.40 && Math.hypot(x / 0.88, (y - 0.17) / 0.43) > 1,
  wide: (x, y) => y > -0.62 && !(x < -0.38 && y > 0.18) && !(x > 0.78 && y < 0.52) && Math.hypot(x / 0.43, (y - 0.10) / 0.68) > 1,
};
/** Spreads the lanterns: of many places the one that is furthest from all others. */
function spots(shape: Shape): readonly Spot[] {
  const out: Spot[] = [], isFree = FREE[shape], squeeze = shape === 'tall' ? 0.55 : 1.6;
  for (let k = 0, n = shape === 'tall' ? 0 : 50_000; k < SPOTS; k++) {
    let best: Spot = [0.9, 0], most = -1;
    for (let c = 0; c < CANDIDATES; n += 2) {
      const x = (randomAt(SEED, n) * 2 - 1) * 0.95, y = (randomAt(SEED, n + 1) * 2 - 1) * 0.95;
      if (!isFree(x, y)) continue;
      c++;
      const near = out.reduce((least, [a, b]) => Math.min(least, Math.hypot((a - x) * squeeze, b - y)), 9);
      if (near > most) { most = near; best = [x, y]; }
    }
    out.push(best);
  }
  return out;
}
export const LAMP_SPOTS: Readonly<Record<Shape, readonly Spot[]>> = { tall: spots('tall'), wide: spots('wide') };

export interface SkyLamp { readonly x: number; readonly y: number; readonly size: number; readonly tone: number; readonly lean: number; readonly rising: boolean }
export const TONES = 4;
export const LAMP_EVERY_MS = 10_000;
const RISES_MS = 8_500, FROM = -1.25, OVER_THE_TOP = 1.4, LEAVES_MS = 9_000, CROWD = 26, CROWD_EVERY_MS = 330, CROWD_MS = 15_000;
export const MOST_LAMPS = SPOTS + 2 + CROWD;

function lamp(k: number, [x, y]: Spot, seconds: number, more: { readonly t: number; readonly from: number; readonly rising: boolean }): SkyLamp {
  const near = randomAt(SEED + 1, k), swing = seconds * (0.22 + 0.12 * near) + k * 2.4;
  return { x: x + 0.012 * Math.sin(swing) + 0.05 * Math.sin(more.t * 5 + k) * (1 - more.t), y: lerp(more.from, y, more.t) + 0.010 * Math.sin(swing * 1.7), size: 0.55 + 0.75 * near ** 1.5, tone: k % TONES, lean: 0.10 * Math.sin(swing * 1.3 + 1), rising: more.rising };
}
/** Every ten seconds one more rises to its place and stays. When the sky is full, the oldest one drifts on. */
export function lampsAt(night: Night): readonly SkyLamp[] {
  if (!night.started) return [];
  const all = LAMP_SPOTS[night.tall ? 'tall' : 'wide'], count = Math.min(Math.ceil(night.durationMs / LAMP_EVERY_MS), Math.floor(night.elapsedMs / LAMP_EVERY_MS) + 1), out: SkyLamp[] = [];
  for (let k = Math.max(0, count - SPOTS - 1); k < count; k++) {
    const spot = all[k % SPOTS]!, since = sinceStart(night, k * LAMP_EVERY_MS), gone = sinceStart(night, (k + SPOTS) * LAMP_EVERY_MS), hasLeft = k + SPOTS < count;
    if (hasLeft && (night.calm || gone > LEAVES_MS)) continue;
    const t = night.calm ? 1 : 1 - (1 - clamp01(since / RISES_MS)) ** 2;
    if (hasLeft) out.push(lamp(k, [spot[0] + 0.1, OVER_THE_TOP], night.seconds, { t: smoothstep(0, LEAVES_MS, gone), from: spot[1], rising: false }));
    else out.push(lamp(k, spot, night.seconds, { t, from: FROM, rising: t < 1 }));
  }
  return [...out, ...crowdAt(night)];
}
/** After they have met, lanterns rise from everywhere, on and on. */
function crowdAt({ finaleMs, seconds, tall, calm }: Night): readonly SkyLamp[] {
  if (finaleMs <= LANTERNS_FROM_MS || calm) return [];
  return Array.from({ length: CROWD }, (_, k): SkyLamp | null => {
    const since = finaleMs - LANTERNS_FROM_MS - k * CROWD_EVERY_MS;
    if (since < 0) return null;
    const round = Math.floor(since / CROWD_MS), t = since % CROWD_MS / CROWD_MS, side = k % 2 ? 1 : -1, off = (k * GOLDEN + round * 0.37) % 1;
    return lamp(100 + k + round * 7, [side * (tall ? 0.55 + 0.42 * off : 0.42 + 0.52 * off), OVER_THE_TOP], seconds, { t, from: FROM, rising: true });
  }).filter(l => l !== null);
}

/** His star, blue, and hers, pink. They come closer as the two do. */
export function starsAt({ walk, tall, finaleMs }: Night): readonly [Spot, Spot] {
  const met = smoothstep(500, MEET_MS + 1_500, finaleMs), [far, near, end, low, high] = tall ? [0.70, 0.50, 0.40, 0.46, 0.50] : [0.33, 0.17, 0.10, 0.84, 0.90];
  const x = lerp(lerp(far, near, walk), end, met), y = lerp(low, high, walk);
  return [[-x, y], [x, y]];
}
