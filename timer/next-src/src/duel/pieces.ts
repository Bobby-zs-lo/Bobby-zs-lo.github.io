// What breaks off the giant flies: outwards, turning, and down into the abyss.
import { clamp01, smoothstep } from '../core/ease.ts';
import { add3, type Vec3 } from '../core/place.ts';
import { randomAt } from '../core/rng.ts';
import { along, plus, pointOf, scale3, sub3, turned, unit3, within, type Joint } from '../core/rig.ts';
import { PLATES, plateAt, plateGoneMs, woundSince, type Fight, type Wound } from './story.ts';

/** So long a broken piece can be seen. */
export const FLIES_MS = 2_600;
const SPEED = 17, UP = 13, FALLS = -27;

/** Where a piece is so long after it broke off. `centre` is its middle, in the directions of its joint. */
export function flown(joint: Joint, centre: Vec3, from: Vec3, sinceMs: number, seed: number): Joint {
  if (sinceMs <= 0) return joint;
  const t = sinceMs / 1_000, r = (k: number): number => randomAt(seed, k) - 0.5, middle = pointOf(joint, centre);
  const out = unit3(add3(unit3(sub3(middle, from)), [r(0) * 0.8, r(1) * 0.6 + 0.2, 0.55 + r(2) * 0.4]));
  const now = plus(plus(middle, out, SPEED * t), [0, 1, 0], UP * t + FALLS / 2 * t * t), way = within(turned(r(3) * 5 * t, r(4) * 4 * t, r(5) * 5 * t), joint.way);
  return { at: sub3(now, along(way, scale3(centre, joint.scale))), way, scale: joint.scale };
}

export interface Broken { /** Share that has crumbled away: 1 is gone. */ readonly gone: number; /** Milliseconds since it flew off; 0 as long as it is still there. */ readonly sinceMs: number }
/** While it still hangs on, no more than this crumbles; the rest flies off in one piece. */
const HANGS_ON = 0.62;
export function plateNow(k: number, fight: Fight): Broken {
  const sinceMs = fight.elapsedMs + fight.finaleMs - plateGoneMs(k, fight.durationMs), lost = plateAt(k, fight);
  if (fight.calm) return { gone: lost >= 1 ? 1 : lost * HANGS_ON, sinceMs: 0 };
  return sinceMs <= 0 ? { gone: lost * HANGS_ON, sinceMs: 0 } : { gone: sinceMs >= FLIES_MS ? 1 : HANGS_ON * 0.5 + 0.5 * clamp01(sinceMs / FLIES_MS) ** 2, sinceMs };
}
export const platesNow = (fight: Fight): readonly Broken[] => PLATES.map((_, k) => plateNow(k, fight));

/** A horn or the end of the blade flies off whole. */
export function woundNow(name: Wound, fight: Fight): Broken {
  const sinceMs = woundSince(name, fight);
  if (sinceMs < 0) return { gone: 0, sinceMs: 0 };
  return fight.calm || sinceMs >= FLIES_MS ? { gone: 1, sinceMs: 0 } : { gone: 0.12 + 0.5 * (sinceMs / FLIES_MS) ** 2, sinceMs };
}
const ASH_MS = 1_800;
/** The lower arms and half of each wing burn to ash where they are. */
export const ashAt = (name: Wound, fight: Fight): number => fight.calm ? (woundSince(name, fight) >= 0 ? 1 : 0) : smoothstep(0, ASH_MS, woundSince(name, fight));
