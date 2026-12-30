// Barley, the harvest mouse who eats the larder empty, holds up the cheese at
// zero and falls asleep on a cushion.
import { clamp01, lerp, part, smoothstep } from '../core/ease.ts';
import { add3, arc, flight, mix3, type Place, type Vec3 } from '../core/place.ts';
import type { Evening } from './evening.ts';
import type { Figure, Morsel } from './family.ts';
import { CUSHION_FROM_MS, NAP_FROM_MS, PARTY_UNTIL_MS, PLOP_MS, WALK_FROM_MS, WALK_MS, pieceAt } from './finale.ts';
import { heldBy, inPaws, onShelf, pawsAt, slotOf } from './food.ts';
import type { House } from './house.ts';
import { blend, bouncing, headOn, hopping, keyed, looking, phased, POSES, walking, type Pose } from './poses.ts';
import { chewAt, eatenAt, hopAt, IN_BOX, mealAt, tummyAt } from './story.ts';

const LAST_CHAPTER = 9, LAST_SECONDS_MS = 10_000, FLY_HIGH = 1.3;
const hop = (e: Evening): number => e.calm ? 1 : hopAt(e);
const chew = (e: Evening): number => e.calm ? 0 : chewAt(e.elapsedMs) * (1 - e.rest);
/** Eyes close for a moment now and then. */
export const blinks = (seconds: number, k: number): boolean => seconds > 0 && (seconds + k * 1.37) % (3.4 + k * 0.29) < 0.13;

function waiting(e: Evening): Pose {
  const s = e.seconds;
  return { ...looking(POSES.stand, 0.28 * Math.sin(s * 0.7), 0.04 * Math.sin(s * 1.1), 0.06 * Math.sin(s * 0.5)), eyes: blinks(s, 0) ? 'shut' : 'open', wag: 0.25 * Math.sin(s * 1.6), tall: 1 + 0.012 * Math.sin(s * 2.4) };
}
/** Looks up to the next food, catches it, and eats it bite by bite. */
function eating(e: Evening): Pose {
  const { index, food } = mealAt(e.elapsedMs, e.durationMs), eaten = eatenAt(e.elapsedMs, e.durationMs), dip = chew(e), h = hop(e), late = Math.floor(index / IN_BOX) === LAST_CHAPTER;
  const longing = late ? 0.42 * (1 - dip) : 0.10 * Math.sin(e.seconds * 0.8), nod = late ? lerp(-0.10, 0.16, dip) : lerp(0.0, 0.20, dip), content = index % 3 === 1 && !late;
  const munch: Pose = {
    ...POSES.eat, hands: pawsAt(food, eaten, dip), head: headOn(longing, nod, 0.03 * Math.sin(e.seconds * 1.7)), eyes: content || (dip > 0.6 && index % 2 === 0) ? 'happy' : blinks(e.seconds, 0) ? 'shut' : 'open',
    mouth: dip > 0.35 ? 'open' : 'smile', cheeks: 1.05 + 0.06 * (1 - dip), wag: 0.22 * Math.sin(e.seconds * 1.6), tall: 1 - 0.015 * dip,
  };
  if (h >= 1) return munch;
  const stretch: Pose = { ...POSES.cheer, hands: [[-0.55, 1.75, 0.80], [0.55, 1.75, 0.80]], head: headOn(0.10, -0.42), eyes: 'open' };
  return keyed([[0, munch], [0.35, stretch], [0.78, stretch], [1, munch]], h);
}

/** Lying on the back on the cushion, as in the approved drawing. */
const ASLEEP = { from: [1.75, 1.22, 0.15] as Vec3, yaw: 0, pitch: -0.605, roll: 1.3136, scale: 1.18 };
function napPlace(house: House): Place {
  return { ...ASLEEP, at: add3(house.cushion, ASLEEP.from) };
}
function hosting(e: Evening): Pose {
  const ms = e.finaleMs, beat = ms / 640;
  const { pose: hurray } = bouncing(POSES.cheer, beat), proud = looking(POSES.lift, 0.10 * Math.sin(beat), 0.03 * Math.sin(beat * 2));
  const bite = chewAt(ms), munch: Pose = { ...POSES.eat, hands: [[-0.42, 1.06, 1.0], [0.42, 1.06, 1.0]], head: headOn(0, 0.18 * bite), mouth: bite > 0.35 ? 'open' : 'smile', eyes: 'happy' };
  const wonder: Pose = { ...looking(POSES.plate, 0.55, -0.12), mouth: 'open' };
  return keyed([[0, wonder], [500, wonder], [800, hurray], [1_900, hurray], [2_300, proud], [10_500, proud], [11_300, munch], [24_000, munch], [24_600, hurray], [28_500, hurray], [29_200, { ...POSES.belly, eyes: 'happy' }], [29_900, POSES.yawn]], ms);
}
function toBed(e: Evening, house: House): { readonly place: Place; readonly pose: Pose } {
  const ms = e.finaleMs, beside: Place = { ...house.host, at: add3(house.cushion, [-0.9, 0, -0.55]), yaw: 1.1 }, nap = napPlace(house);
  const w = part(WALK_FROM_MS, WALK_FROM_MS + WALK_MS, ms), j = part(NAP_FROM_MS - PLOP_MS, NAP_FROM_MS, ms), step = Math.hypot(beside.at[0] - house.host.at[0], beside.at[2] - house.host.at[2]) / house.host.scale;
  const sleepy: Pose = { ...POSES.belly, tall: 1 + 0.012 * Math.sin(e.seconds * 1.5), head: headOn(0, 0.02 * Math.sin(e.seconds * 1.5)) };
  const pose = phased([[0, () => POSES.yawn], [WALK_FROM_MS, () => walking(POSES.stand, w * step)], [WALK_FROM_MS + WALK_MS, () => POSES.yawn], [NAP_FROM_MS - PLOP_MS, () => hopping(POSES.stand, j)], [NAP_FROM_MS - 350, () => sleepy]], ms, 260);
  if (j > 0) return { pose, place: flight(beside, nap, 0.9, smoothstep(0, 1, j)) };
  return { pose, place: { ...house.host, at: mix3(house.host.at, beside.at, w), yaw: lerp(house.host.yaw, beside.yaw, smoothstep(0, 0.4, w)) } };
}

export function barleyAt(e: Evening, house: House): Figure {
  const base = { who: 0, cap: 0, sunk: 0 };
  if (e.finaleMs > 0) {
    const tummy = tummyAt(1) + 0.10 * smoothstep(11_000, 24_000, e.finaleMs);
    if (e.finaleMs > PARTY_UNTIL_MS) return { ...base, ...toBed(e, house), tummy };
    const jumps = e.finaleMs > 800 && e.finaleMs < 1_900 || e.finaleMs > 24_600 && e.finaleMs < 28_500, up = jumps && !e.calm ? bouncing(POSES.cheer, e.finaleMs / 640).up : 0;
    return { ...base, place: { ...house.host, at: add3(house.host.at, [0, up, 0]) }, pose: hosting(e), tummy };
  }
  const soon = e.started ? clamp01(1 - (e.durationMs - e.elapsedMs) / LAST_SECONDS_MS) : 0, shiver = e.calm ? 0 : 0.012 * soon * Math.sin(e.seconds * 34);
  const pose = blend(eating(e), { ...waiting(e), ...(e.started ? { hands: pawsAt(mealAt(e.elapsedMs, e.durationMs).food, eatenAt(e.elapsedMs, e.durationMs), chew(e)) } : {}) }, e.rest);
  return { ...base, place: { ...house.barley, at: add3(house.barley.at, [shiver, 0, 0]) }, pose, tummy: tummyAt(e.progress) };
}

/** The food that flies from the wall, or that Barley eats just now. */
export function mealOf(e: Evening, house: House): Morsel | null {
  if (!e.started || e.finaleMs > 0) return null;
  const { index, box, food } = mealAt(e.elapsedMs, e.durationMs), eaten = eatenAt(e.elapsedMs, e.durationMs), h = hop(e);
  const held = heldBy(house.barley, inPaws(food, eaten, chew(e)));
  if (h >= 1) return { food, place: held, eaten };
  return { food, place: { ...flight(onShelf(house, box, slotOf(index % IN_BOX), food), held, FLY_HIGH, smoothstep(0, 0.9, h)) }, eaten: 0 };
}

const PRIZE = { at: [0, 3.18, 0.42] as Vec3, yaw: 0.55, pitch: 0.16, scale: 1.30 }, SNACK = { at: [0, 1.10, 1.0] as Vec3, yaw: 0, pitch: 0.10, scale: 1.0 };
/** Barley's piece of the great cheese: flies up, is held high, is eaten. */
export function prizeOf(e: Evening, house: House, start: Place): Place | null {
  const ms = e.finaleMs, way = pieceAt(0, ms);
  if (way <= 0 || ms > 24_000) return null;
  const down = smoothstep(10_500, 11_300, ms), left = 1 - 0.85 * Math.floor(part(11_500, 24_000, ms) * 12) / 12, mouse = house.host;
  const held: Place = heldBy(mouse, { at: mix3(PRIZE.at, SNACK.at, down), yaw: lerp(PRIZE.yaw, SNACK.yaw, down), pitch: lerp(PRIZE.pitch, SNACK.pitch, down), roll: 0, scale: lerp(PRIZE.scale, SNACK.scale * left, down) });
  return way < 1 ? { ...held, at: arc(start.at, held.at, 1.6, smoothstep(0, 1, way)), scale: lerp(start.scale, held.scale, way) } : held;
}
export const cushionSize = (ms: number): number => ms < CUSHION_FROM_MS ? 0 : 1 + 1.6 * (part(0, 500, ms - CUSHION_FROM_MS) - 1) ** 3 + 0.6 * (part(0, 500, ms - CUSHION_FROM_MS) - 1) ** 2;
