// What stands on the land of every age, and where. Things come out of the haze,
// pass, and come round again somewhere else and in another size.
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { randomAt } from '../core/rng.ts';
import { EYE, FAR, GROUND, landAt, risen, roundAt, STAR } from './way.ts';

/** From the road so far to the right (below 0: to the left), in metres. */
type Side = readonly [from: number, to: number];
export interface Kind {
  readonly model: string; readonly count: number; readonly sides: readonly Side[]; readonly size: Side;
  /** Height and radius of the model at size 1. */
  readonly high: number; readonly wide: number;
  /** Floats so high above the ground, and rises and falls. */
  readonly float?: Side;
  /** Turned towards the road instead of anywhere: fronts, ships, beasts. Radians from the direction of the ride. */
  readonly facing?: number;
  /** Moves along by itself: metres per second. */
  readonly walks?: number;
}
const LEFT: Side = [-88, -9], NEAR_LEFT: Side = [-34, -8], RIGHT: Side = [37, 92], ALL: Side = [-60, 46], LANE: Side = [-7, 30];
const kind = (model: string, count: number, sides: readonly Side[], high: number, wide: number, size: Side = [0.75, 1.3], more: Partial<Kind> = {}): Kind => ({ model, count, sides, high, wide, size, ...more });
/** One list per age. The First Light has no land. */
export const LAND: readonly (readonly Kind[])[] = [
  /* The Last City */ [kind('tower_a', 62, [LEFT, RIGHT], 26, 3.2, [0.6, 1.35]), kind('tower_b', 54, [LEFT, RIGHT], 18, 4.2, [0.6, 1.4]), kind('tower_c', 20, [[-80, -14], RIGHT], 33, 3.4, [0.7, 1.2]), kind('block', 62, [LANE], 4, 4.4, [0.7, 1]), kind('sign', 12, [[-15, -7.5]], 9, 1.6, [0.9, 1.3], { facing: 0.5 })],
  /* The Age of Steam */ [kind('chimney', 30, [LEFT, RIGHT], 20, 2, [0.7, 1.3]), kind('mill', 44, [LEFT, RIGHT], 10, 5.4, [0.7, 1.25], { facing: 0.3 }), kind('house', 66, [[-50, -8], RIGHT], 9, 3.2, [0.7, 1.2], { facing: 0.3 }), kind('shed', 46, [LANE], 3.8, 4, [0.7, 1.05], { facing: 0.3 }), kind('gasholder', 9, [[-60, -13], RIGHT], 10, 4.8, [0.8, 1.3]), kind('airship', 5, [[-62, -20], [34, 70]], 5, 7, [0.9, 1.6], { float: [20, 34], facing: 0.4, walks: 1.2 })],
  /* The Tall Ships */ [kind('ship', 13, [[-84, -15], RIGHT], 17, 6.5, [0.7, 1.25], { facing: 0.25, walks: 1.6 }), kind('reef', 26, [[-70, -7], [33, 80]], 5, 3.2, [0.6, 1.5]), kind('skerry', 18, [LANE], 1.8, 2.4, [0.6, 1.2])],
  /* The Knights' Road */ [kind('tree', 104, [LEFT, RIGHT], 9, 3.4, [0.75, 1.4]), kind('bush', 150, [ALL, LANE], 2.5, 2.6, [0.8, 1.45]), kind('turret', 8, [[-60, -13], RIGHT], 18, 2.6, [0.8, 1.25]), kind('crag', 8, [[-86, -22], [42, 92]], 22, 7, [0.7, 1.3]), kind('banner', 10, [[-12, -7]], 7.5, 0.9, [0.9, 1.15], { facing: 0.4 })],
  /* The Marble Empire */ [kind('cypress', 92, [LEFT, RIGHT], 10, 1.1, [0.7, 1.35]), kind('column', 26, [NEAR_LEFT], 9, 0.9, [0.8, 1.15]), kind('aqueduct', 9, [[-64, -16], [42, 92]], 13, 6, [0.9, 1.25], { facing: 1.2 }), kind('shrine', 9, [[-70, -14], RIGHT], 9, 5.4, [0.8, 1.3], { facing: 0.6 }), kind('olive', 96, [ALL, LANE], 2.5, 1.9, [0.8, 1.5])],
  /* The Pyramid Kings */ [kind('palm', 60, [[-62, -8], RIGHT], 9.5, 2.6, [0.75, 1.3]), kind('obelisk', 12, [[-40, -9], RIGHT], 15, 1.3, [0.8, 1.2], { facing: 0.3 }), kind('pyramid', 9, [[-90, -24], [52, 92]], 15, 11, [0.6, 1.3], { facing: 0.5 }), kind('colossus', 7, [[-34, -13]], 9, 3.4, [0.9, 1.25], { facing: 1.1 }), kind('ruin', 40, [ALL, LANE], 1.9, 1.7, [0.7, 1.5])],
  /* The Long Winter */ [kind('fir', 128, [LEFT, RIGHT], 10, 2.5, [0.65, 1.4]), kind('ice', 40, [[-60, -8], RIGHT], 8.5, 2.2, [0.6, 1.5]), kind('drift', 84, [ALL, LANE], 1.8, 3, [0.7, 1.6])],
  /* The Realm of Giants */ [kind('giant', 34, [LEFT, RIGHT], 21, 6.5, [0.75, 1.25]), kind('treefern', 62, [[-60, -8], RIGHT], 8.5, 3, [0.75, 1.3]), kind('fern', 170, [ALL, LANE], 2.5, 2.3, [0.8, 1.5]), kind('longneck', 5, [[-66, -24], [40, 70]], 15, 5.5, [0.85, 1.25], { facing: 0.9, walks: 0.7 }), kind('flyer', 8, [[-60, -12], [42, 66]], 1.6, 4.5, [0.8, 1.5], { float: [20, 36], facing: 0.5, walks: 4 })],
  /* The Drowned World */ [kind('lily', 54, [[-60, -8], RIGHT], 11, 1.8, [0.65, 1.35]), kind('coral', 120, [ALL, LANE], 3, 2, [0.7, 1.45]), kind('kelp', 56, [LEFT, RIGHT], 16, 1.5, [0.7, 1.35]), kind('shell', 9, [[-46, -12], [42, 74]], 4, 2.6, [0.7, 1.5], { float: [8, 24], facing: 0.9, walks: 1.1 }), kind('jelly', 26, [[-52, -9], [42, 74]], 4.5, 1.4, [0.6, 1.5], { float: [7, 30] })],
  /* The Burning Earth */ [kind('spire', 46, [LEFT, RIGHT], 18, 4, [0.6, 1.35]), kind('slab', 90, [ALL, LANE], 2.4, 3, [0.7, 1.5]), kind('boulder', 30, [[-60, -8], [42, 80]], 2.4, 1.3, [0.5, 1.5], { float: [5, 30] })],
];
/** Things are gone this far behind the rider. */
export const LEFT_BEHIND = -32;
/** After so many metres a thing comes round again. */
export const ROUND = FAR - LEFT_BEHIND;

// ── the clock in the sky stays free ─────────────────────────────────────────
/** As tangents from the eye: star, room around it for the hour arc, and how steeply things may rise beside it. */
const STAR_X = STAR[0] / -STAR[2], STAR_Y = STAR[1] / -STAR[2], ARC = 0.13, BELOW = 0.10, STEEP = 1.1, ASIDE = 0.5, EYES: readonly Vec3[] = [EYE, [3.5, EYE[1], EYE[2]], [EYE[0] * 1.8, EYE[1] * 1.15, EYE[2] * 1.8], [6.4, EYE[1] * 1.15, EYE[2] * 1.8]];
const TO_SIDE = 96, EVERY = 2, known = new Map<Kind, readonly number[]>();
/** So high may a thing be that comes along `x` metres beside the road: never in front of the arc while it can be seen. */
function roomAt(x: number, wide: number): number {
  let room = Infinity;
  for (let s = LEFT_BEHIND; s < FAR; s += 3) {
    const [cx, , cz] = landAt(s, 0);
    for (const [ex, ey, ez] of EYES) {
      const deep = ez - cz; if (deep < 2) continue;
      const aside = Math.abs((cx + x - ex) / deep - STAR_X) - wide / deep; if (aside > ASIDE) continue;
      room = Math.min(room, ey - GROUND + deep * (STAR_Y - BELOW + STEEP * Math.max(0, aside - ARC)));
    }
  }
  return room;
}
function roomFor(k: Kind, x: number): number {
  const table = known.get(k) ?? Array.from({ length: 2 * TO_SIDE / EVERY + 1 }, (_, i) => roomAt(i * EVERY - TO_SIDE, k.wide)); known.set(k, table);
  const at = Math.floor((x + TO_SIDE) / EVERY); return Math.min(table[at] ?? Infinity, table[at + 1] ?? Infinity);
}

export interface Stands { readonly at: Vec3; readonly turn: number; readonly size: number; /** 0 to 1, always the same for the same thing. */ readonly chance: number; readonly s: number; readonly x: number }
const LAPS = 97;
/** Where the thing with number `i` of a kind is now; `age` and `slot` keep the kinds apart. */
export function stands(k: Kind, slot: number, i: number, behind: number, seconds: number): Stands {
  const seed = 7_919 * (slot + 1) + i, own = ((k.walks ?? 0) * seconds) % (ROUND * LAPS), { s, lap } = roundAt((i + 0.8 * randomAt(seed, 0)) * ROUND / k.count + own, behind, ROUND);
  const q = ((lap % LAPS) + LAPS) % LAPS * 6, r = (n: number): number => randomAt(seed, 1 + q + n), side = k.sides[Math.floor(r(0) * k.sides.length)]!, x = lerp(side[0], side[1], r(2) ** (side === LEFT || side === RIGHT ? 0.85 : 1)), room = roomFor(k, x), wish = lerp(k.size[0], k.size[1], r(1)), size = k.float ? wish : Math.min(wish, room / k.high * (0.82 + 0.18 * r(1)));
  const [px, py, pz] = landAt(s, x), high = k.float ? lerp(k.float[0], k.float[1], r(3)) + 0.5 * Math.sin(seconds * (0.5 + 0.4 * r(4)) + 6 * r(5)) : 0;
  return { at: [px, py + high, pz], turn: k.facing === undefined ? r(4) * 2 * Math.PI : k.facing * (x < 0 ? 1 : -1) + 0.5 * (r(4) - 0.5), size: size * risen(s), chance: r(5), s, x };
}

// ── under the star ──────────────────────────────────────────────────────────
export const LANDMARKS = ['needle', 'clocktower', 'lighthouse', 'castle', 'temple', 'pyramids', 'icecap', 'falls', 'spiral', 'volcano'] as const;
const FROM = 250, TO = 150, LEVEL = Math.hypot(STAR[0], STAR[2]);
/** It comes nearer all through its age, always straight below the star. `share`: how much of the age is over. */
export function landmarkAt(share: number): Vec3 { const away = lerp(FROM, TO, smoothstep(0, 1, 0.1 + 0.8 * share)); return [STAR[0] / LEVEL * away, GROUND, STAR[2] / LEVEL * away]; }
