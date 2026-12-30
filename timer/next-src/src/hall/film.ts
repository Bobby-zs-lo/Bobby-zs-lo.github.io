// The opening, as a function of the time since the doors were touched. One single take:
// push, swing, walk in, look up while the lights catch fire, come down to the first window.
import { lerp, part, smoothstep } from '../core/ease.ts';
import { DOOR } from './place.ts';

export const FILM_MS = 13_500;
/** `unseen`: the camera looks up, and the visitor gets ahead without being seen. */
export const BEATS = { push: 1_250, swing: 3_000, wide: 5_000, through: 3_350, candles: 4_500, lamp: 6_100, unseen: [6_300, 7_300], still: 13_000 } as const;

/** 0 closed, 1 wide open. They resist at first. */
export const doorsAt = (ms: number): number => 0.13 * smoothstep(BEATS.push, BEATS.swing + 500, ms) ** 1.4 + 0.87 * smoothstep(BEATS.swing - 100, BEATS.wide, ms);
/** How far from the doors the candles have caught fire, in metres. */
export const candlesAt = (ms: number): number => ms <= BEATS.candles ? 0 : 46 * part(BEATS.candles, BEATS.candles + 4_600, ms) ** 1.15;
export const lampAt = (ms: number): number => smoothstep(BEATS.lamp, BEATS.lamp + 1_500, ms);

export interface Walker {
  readonly x: number;
  readonly z: number;
  /** Metres walked, for the steps. */
  readonly far: number;
  /** 0 to 1; what is missing to 1 stands. */
  readonly walking: number;
  readonly pushing: number;
}
/** Where the visitor ends: between the menu camera and the window, a little to the side, so that the window can be seen. */
export const VISITOR_X = 1.45, VISITOR_Z = -8.6;
const BEFORE = 19.4, HANDS_ON = DOOR.z + 0.78, INSIDE = 16.1;
const LEGS: readonly (readonly [ms: number, z: number])[] = [[0, BEFORE], [BEATS.push - 150, HANDS_ON], [BEATS.swing, HANDS_ON - 0.45], [BEATS.through, INSIDE + 0.45], [BEATS.unseen[0], 10.4], [BEATS.unseen[1], 4.4], [12_300, VISITOR_Z + 0.55], [BEATS.still, VISITOR_Z]];

export function visitorAt(ms: number): Walker {
  const k = Math.max(0, LEGS.findLastIndex(([from]) => from <= ms)), [t0, z0] = LEGS[k]!, [t1, z1] = LEGS[k + 1] ?? [t0 + 1, z0], t = part(t0, t1, ms);
  const z = lerp(z0, z1, k === 0 ? smoothstep(0, 1, t) : k === LEGS.length - 2 ? 1 - (1 - t) ** 2 : t);
  const pushing = smoothstep(BEATS.push - 520, BEATS.push - 60, ms) * (1 - smoothstep(BEATS.swing + 50, BEATS.swing + 520, ms));
  const walking = (smoothstep(0, 260, ms) * (1 - smoothstep(BEATS.push - 420, BEATS.push - 100, ms)) + smoothstep(BEATS.swing, BEATS.swing + 400, ms) * (1 - smoothstep(BEATS.still - 620, BEATS.still - 60, ms))) * (1 - pushing);
  return { x: VISITOR_X * smoothstep(4, VISITOR_Z + 1, z), z, far: BEFORE - z, walking, pushing };
}
