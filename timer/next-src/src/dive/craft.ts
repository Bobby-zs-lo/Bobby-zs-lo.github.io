// The Halcyon, its chain and the ship above it.
import { lerp, smoothstep } from '../core/ease.ts';
import { mix3, place, type Place, type Vec3 } from '../core/place.ts';
import { swamTo } from './finale.ts';
import type { Tide } from './tide.ts';
import { headOf } from './wake.ts';
import { SURFACE } from './water.ts';

export const VESSEL_SIZE = 0.92;
const HIGH = 4.05, FALL = 10.6, X = 5.75, Z = 2.7, YAW = -0.16;
/** The ring on top of the tank. */
const EYELET = 5.2 * VESSEL_SIZE;
/** Barcarole's head comes up under the bell between these places of its way. */
const TOUCHES = 6.5, CARRIES = 10.5;
/** From the middle of the head to the seat behind its brow, for the head at its full size. */
const SEAT_UP = 3.45, SEAT_BACK = 1.06, HEAD_SIZE = 2.15;

function hanging({ depth, seconds }: Tide): Place {
  return place([X + 0.05 * Math.sin(seconds * 0.7), HIGH - FALL * depth, Z], YAW + 0.05 * Math.sin(seconds * 0.43), VESSEL_SIZE, 0.022 * Math.sin(seconds * 0.7 + 0.8));
}
/** The Halcyon: middle of its hull. */
export function bellAt(tide: Tide): Place {
  const hangs = hanging(tide);
  if (tide.swam <= 0) return hangs;
  const { place: head } = headOf(tide), [x, y, z] = head.at, k = head.scale / HEAD_SIZE, carried = smoothstep(TOUCHES, CARRIES, tide.swam), seat: Vec3 = [x - Math.sin(head.yaw) * SEAT_BACK * k, y + SEAT_UP * k, z - Math.cos(head.yaw) * SEAT_BACK * k];
  return place(mix3(hangs.at, seat, carried), lerp(hangs.yaw, 0.10, carried), VESSEL_SIZE, lerp(hangs.roll, 0.06, carried));
}

const ANCHOR: Vec3 = [5.55, SURFACE + 0.1, 1.9], LINK = 0.27, SAG = 0.25;
/** The chain lets go once the bell stands on the brow; seven links stay with it. */
const LETS_GO_MS = ((): number => { let ms = 0; while (swamTo(ms) < CARRIES) ms += 10; return ms; })();
const REEL_MS = 1_600, KEEPS = 7;
/** Every second link is turned by a quarter. */
const linkAt = (at: Vec3, k: number): Place => place(at, k % 2 ? 0 : Math.PI / 2);

/** The links, from the bell upwards. */
export function chainAt(tide: Tide): readonly Place[] {
  const { at: [x, y, z] } = bellAt(tide), eyelet: Vec3 = [x, y + EYELET, z], after = tide.finaleMs - LETS_GO_MS;
  const long = Math.hypot(ANCHOR[0] - x, ANCHOR[1] - eyelet[1], ANCHOR[2] - z);
  const from = after <= 0 ? 0 : long * smoothstep(0, REEL_MS, after), links: Place[] = [];
  if (after > 0) for (let k = 0; k < KEEPS; k++) links.push(linkAt([eyelet[0] + 0.05 * k, eyelet[1] + 0.2 * k - 0.02 * k * k, eyelet[2]], k));
  if (after >= REEL_MS) return links;
  for (let k = Math.ceil(from / LINK); k * LINK <= long; k++) {
    const t = k * LINK / long, at = mix3(eyelet, ANCHOR, t);
    links.push(linkAt([at[0] - SAG * tide.depth * Math.sin(Math.PI * t), at[1], at[2]], k));
  }
  return links;
}
const PUSHED_FROM_MS = 1_400, PUSHED_UNTIL_MS = 5_200;
/** The mother ship. Barcarole's first wave pushes it away. */
export function shipAt({ seconds, finaleMs }: Tide): Place {
  const away = smoothstep(PUSHED_FROM_MS, PUSHED_UNTIL_MS, finaleMs), rough = 1 + 2.2 * smoothstep(PUSHED_FROM_MS, PUSHED_UNTIL_MS, finaleMs) * (1 - 0.6 * smoothstep(6_000, 14_000, finaleMs));
  return place(mix3([5.5, SURFACE + 0.02 + 0.05 * rough * Math.sin(seconds * 0.9), 1.0], [6.9, SURFACE + 0.05 + 0.05 * rough * Math.sin(seconds * 0.9), -12], away), 0, 1 - 0.05 * away, 0.025 * rough * Math.sin(seconds * 0.8 + 1));
}
