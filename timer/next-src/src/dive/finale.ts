// After zero: the eye opens, the stone falls from the head, Barcarole swims up
// around the spire with the bell on its brow, breaks the surface and holds it
// up into the moonlight. All as a function of the time since zero.
import { clamp01, glide, smoothstep } from '../core/ease.ts';
import { LONG, onRoad, ROAD_LONG, TRAVEL } from './road.ts';
import { SURFACE } from './water.ts';

const SWIM_FROM_MS = 700;
/** It swims no faster than this, or the seals that pass by would flicker. */
export const ARRIVED_MS = 9_200;
/** The picture that stands still after zero with reduced motion: the approved drawing. */
const STILL_MS = ARRIVED_MS + 3_000;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

/** Fast in the deep, slow and stately in the air: how much faster it begins, and how much slower it ends. */
const EAGER = 0.36;
/** How far Barcarole has swum along its road. */
export function swamTo(ms: number): number {
  const way = glide(SWIM_FROM_MS, ARRIVED_MS, ms);
  return TRAVEL * (way + EAGER * way * (1 - way));
}
/** 0 stone, 1 alive. */
export const headAlive = (ms: number): number => smoothstep(0, 1_000, ms);
/** 0 the slice of the sea, 1 the sky above it. */
export const cameraRise = (ms: number): number => glide(2_200, ARRIVED_MS, ms);
/** While it swims: the water is cloudy and Barcarole a dark shape, so that nothing which rushes past can flicker. The light falls on it when it has come to rest. */
export const stirredAt = (ms: number): number => smoothstep(800, 2_200, ms) * (1 - smoothstep(ARRIVED_MS - 300, ARRIVED_MS + 1_100, ms));
/** From night to the great moon, whose light only comes when the head is in the air. */
export const moonGrows = (ms: number): number => smoothstep(ARRIVED_MS - 900, ARRIVED_MS + 1_500, ms);
/** The second song: when it rises into the air, and when it closes its mouth again. */
export const RISES_MS = ARRIVED_MS - 1_100;
const RESTS_MS = ARRIVED_MS + 1_900;
/** How far the mouth is open: a song when it wakes, one when it rises, and a rest. */
export const mouthAt = (ms: number): number => 0.10 * smoothstep(200, 900, ms) + 0.30 * smoothstep(300, 900, ms) * (1 - smoothstep(1_500, 2_300, ms)) + 0.32 * smoothstep(RISES_MS, RISES_MS + 900, ms) * (1 - smoothstep(RESTS_MS, RESTS_MS + 1_200, ms)) + 0.12 * smoothstep(RESTS_MS, RESTS_MS + 1_200, ms);
/** The fans behind the cheeks: 0 folded, 1 spread. */
export const fansAt = (ms: number): number => 0.35 * smoothstep(200, 1_000, ms) + 0.65 * smoothstep(RISES_MS - 200, ARRIVED_MS + 300, ms);

interface Splash { readonly fromMs: number; readonly x: number; readonly z: number }
/** Where the road goes through the surface, and when the head gets there. */
export const SPLASHES: readonly Splash[] = ((): readonly Splash[] => {
  const out: Splash[] = [];
  let before = onRoad(LONG).at[1] - SURFACE;
  for (let ms = SWIM_FROM_MS; ms <= ARRIVED_MS; ms += 5) {
    const [x, y, z] = onRoad(Math.min(ROAD_LONG, LONG + swamTo(ms))).at, now = y - SURFACE;
    if (now * before < 0) out.push({ fromMs: ms, x, z });
    before = now;
  }
  return out;
})();
/** Water that runs off the neck and the chin once they are in the air. */
export const runsOff = (ms: number): number => smoothstep(ARRIVED_MS - 600, ARRIVED_MS + 200, ms) * (1 - 0.75 * clamp01((ms - ARRIVED_MS) / 14_000));
