// The basket on its rope: the way to bed. It waits on the floor, carries a
// little one up to its box, and comes down again.
import { part, smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { sinceStart } from '../core/standstill.ts';
import type { Evening } from './evening.ts';
import { stopFor, type House } from './house.ts';
import { bedtimeAt, bedtimeOf, KIN } from './story.ts';

/** Parts of the way to bed: yawn, walk, climb in, ride, jump into bed, lie down. */
export const TRIP = { walk: 0.08, in: 0.42, ride: 0.48, out: 0.78, bed: 0.87 } as const;
const FLOOR_Y = 0.06, ABOVE_TABLE = 3.45, BACK_MS = 2_200, BACK_SHARE = 0.16, SWING = 0.10;

/** Straight up past the table first, then over to the gap beside the box. */
function rideAt(house: House, kin: number, t: number): Vec3 {
  const { x, z } = house.lift, stop: Vec3 = [stopFor(house, kin), house.boxes[kin]![1] + 0.32, z], start: Vec3 = [x, FLOOR_Y, z], over: Vec3 = [x, Math.min(ABOVE_TABLE, stop[1]), z];
  const long = over[1] - start[1], all = long + Math.hypot(stop[0] - over[0], stop[1] - over[1]), way = smoothstep(0, 1, t) * all;
  return way <= long ? mix3(start, over, way / long) : mix3(over, stop, (way - long) / (all - long));
}
/** Who is on the way to bed or was the last one, or -1. */
function lastToBed(e: Evening): number {
  return Math.min(KIN.length, Math.floor(e.elapsedMs / e.durationMs * 10 + 1e-9)) - 1;
}
export function basketAt(e: Evening, house: House): Vec3 {
  const rest: Vec3 = [house.lift.x, FLOOR_Y, house.lift.z], kin = e.started ? lastToBed(e) : -1;
  if (kin < 0 || e.calm) return rest;
  const t = bedtimeAt(kin, e), { from, lasts } = bedtimeOf(kin, e.durationMs), up = part(TRIP.ride, TRIP.out, t);
  const freeMs = sinceStart(e, from) - lasts * TRIP.bed, back = part(0, Math.min(BACK_MS, BACK_SHARE * e.durationMs / 10), freeMs);
  const at = rideAt(house, kin, up * (1 - back)), sway = SWING * Math.sin(e.seconds * 2.6) * Math.min(1, up * 4) * (1 - back);
  return [at[0] + sway, at[1], at[2]];
}
