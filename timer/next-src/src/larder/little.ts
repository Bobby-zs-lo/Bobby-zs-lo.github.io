// The nine little ones: how they spend the evening, their way to bed, and the
// party at midnight.
import { clamp01, lerp, part, smoothstep } from '../core/ease.ts';
import { add3, arc, flight, mix3, place, pointOn, turn, type Place, type Vec3 } from '../core/place.ts';
import { sinceStart } from '../core/standstill.ts';
import { blinks } from './barley.ts';
import type { Evening } from './evening.ts';
import type { Bed, Figure, Morsel } from './family.ts';
import { awake, DANCERS, jumpedDown, pieceAt, pieceFrom } from './finale.ts';
import { heldBy, inPaws } from './food.ts';
import { BED, homeOf, LITTLE, type Act, type Home, type House } from './house.ts';
import { basketAt, TRIP } from './lift.ts';
import { blend, bouncing, headOn, hopping, IN_BED, looking, ON_PILLOW, phased, POSES, SLEEPING, walking, type Pose } from './poses.ts';
import { bedtimeAt, chewAt, eatenAt, hopAt, KIN, mealAt } from './story.ts';

const MOVE_MS = 4_000, MOVE_SHARE = 0.5, SNACK = 0.62, NIBBLE_MS = 6_000, HOP_HIGH = 0.7;

// ── before bed ──────────────────────────────────────────────────────────────
const nibbles = (kin: number, ms: number): boolean => (ms + kin * 1_700) % NIBBLE_MS < NIBBLE_MS * 0.7;
function waving(swing: number): Pose {
  const [left, [x, y, z]] = POSES.wave.hands;
  return { ...POSES.wave, hands: [left, [x, y + 0.14 * Math.sin(swing), z]] };
}
function actPose(act: Act, kin: number, e: Evening): { readonly pose: Pose; readonly up: number } {
  const s = e.seconds, own = kin * 2.1, turnHead = 0.22 * Math.sin(s * 0.6 + own), eyes = blinks(s, kin) ? 'shut' as const : 'open' as const, wag = 0.25 * Math.sin(s * 1.9 + own), rest = { eyes, wag, tall: 1 + 0.015 * Math.sin(s * 2.7 + own) };
  if (act === 'ladder') return { pose: { ...looking(POSES.climb, turnHead, -0.12), ...rest }, up: 0 };
  if (act === 'reach') return { pose: { ...looking(POSES.reach, 0.35 + 0.4 * turnHead, -0.10), ...rest }, up: 0 };
  if (act === 'cheer') {
    const since = (s + own) % 5, on = s > 0 ? smoothstep(0, 0.4, since) * (1 - smoothstep(2.3, 2.7, since)) : 0, { pose, up } = bouncing(POSES.cheer, s * 1.5 + own);
    return { pose: blend({ ...looking(POSES.stand, turnHead), ...rest }, pose, on), up: up * on };
  }
  if (act === 'wave') return { pose: { ...looking(waving(s * 7), 0.4 * turnHead), wag }, up: 0 };
  const { food } = mealAt(e.elapsedMs, e.durationMs), eats = act === 'eat' || nibbles(kin, s * 1_000), dip = eats && !e.calm ? chewAt(e.elapsedMs + 180 * (kin % 3)) * (1 - e.rest) : 0;
  const paws: Pose = { ...POSES.eat, hands: [[-0.36, 0.98, 1.0], [0.36, 0.98, 1.0]], cheeks: 1.05 };
  return { pose: { ...looking(paws, (eats ? 0.2 : 1) * turnHead, 0.16 * dip), ...rest, mouth: dip > 0.35 ? 'open' : 'smile', eyes: eats && food.length % 2 ? 'happy' : eyes }, up: 0 };
}
const holds = (act: Act): boolean => act === 'eat' || act === 'plate';
const placeOf = (h: Home, up = 0): Place => place(add3(h.at, [0, up, 0]), h.yaw, LITTLE);

const OFF = 0.18, ON = 0.82;
/** Walks on the ground; on and off a seat it hops. */
function strollTo(from: Home, to: Home, t: number, first: Pose, last: Pose): { readonly place: Place; readonly pose: Pose } {
  const ground = (h: Home): Vec3 => [h.at[0], 0, h.at[2] + (h.at[1] > 0 ? 0.9 : 0)], a = ground(from), b = ground(to), way = Math.hypot(b[0] - a[0], b[2] - a[2]), heading = Math.atan2(b[0] - a[0], b[2] - a[2]);
  const off = part(0, OFF, t), on = part(ON, 1, t), w = part(OFF, ON, t), pose = phased([[-1, () => first], [0, () => hopping(POSES.stand, off)], [OFF, () => walking(POSES.stand, w * way / LITTLE)], [ON, () => hopping(POSES.stand, on)], [0.94, () => last]], t, 0.06);
  if (off < 1) return { pose, place: flight(placeOf(from), place(a, heading, LITTLE), HOP_HIGH, off) };
  return { pose, place: on > 0 ? flight(place(b, heading, LITTLE), placeOf(to), HOP_HIGH, on) : place(mix3(a, b, w), heading, LITTLE) };
}
function upAndAbout(e: Evening, house: House, kin: number): Figure {
  const { box: chapter } = mealAt(e.elapsedMs, e.durationMs), { now, before } = homeOf(house, kin, e.started ? chapter : 0), since = sinceStart(e, now.from * e.durationMs / 10);
  const moved = before && !e.calm ? clamp01(since / Math.min(MOVE_MS, MOVE_SHARE * e.durationMs / 10)) : 1, base = { who: kin + 1, cap: 0, sunk: 0, tummy: 1 + 0.06 * e.progress };
  const { pose, up } = actPose(now.act, kin, e);
  if (moved < 1) return { ...base, ...strollTo(before!, now, moved, actPose(before!.act, kin, e).pose, pose) };
  return { ...base, place: placeOf(now, up), pose };
}
/** The small share of the present food that a little one holds. */
export function snackOf(e: Evening, house: House, kin: number): Morsel | null {
  if (!e.started || e.finaleMs > 0 || bedtimeAt(kin, e) >= 0) return null;
  const meal = mealAt(e.elapsedMs, e.durationMs), { now } = homeOf(house, kin, meal.box), figure = upAndAbout(e, house, kin);
  if (!holds(now.act) || figure.place.at[0] !== now.at[0] || figure.place.at[1] !== now.at[1]) return null;
  const eaten = eatenAt(e.elapsedMs, e.durationMs), come = e.calm ? 1 : smoothstep(0.5, 1, hopAt(e));
  const held = inPaws(meal.food, eaten, 0, SNACK * Math.max(come, 0.001));
  return { food: meal.food, place: heldBy(placeOf(now), { ...held, at: [held.at[0], held.at[1] + 0.12, held.at[2]] }), eaten };
}

// ── the way to bed ──────────────────────────────────────────────────────────
/** Place of a mouse that sits in its bed. */
export function inBed(house: House, kin: number): Place {
  const [x, y, z] = house.boxes[kin]!;
  return { ...IN_BED, at: pointOn(place([x, y, z], 0, BED), IN_BED.at), scale: IN_BED.scale * BED };
}
/** A walk along points: where it is and which way it looks. */
function along(points: readonly Vec3[], t: number): { readonly at: Vec3; readonly heading: number; readonly far: number } {
  const long = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i]![0], p[2] - points[i]![2])), all = long.reduce((s, l) => s + l, 0);
  let left = t * all, k = 0;
  while (k < long.length - 1 && left > long[k]!) left -= long[k++]!;
  const a = points[k]!, b = points[k + 1]!, u = long[k]! > 0 ? Math.min(1, left / long[k]!) : 1;
  return { at: mix3(a, b, u), heading: Math.atan2(b[0] - a[0], b[2] - a[2]), far: t * all };
}
const sleepingPose = (e: Evening, kin: number): Pose => {
  const breath = Math.sin(e.seconds * 1.4 + kin);
  return { ...SLEEPING, head: { ...ON_PILLOW, at: add3(ON_PILLOW.at, [0, 0.03 * breath, 0]), pitch: ON_PILLOW.pitch + 0.03 * breath } };
};

/** Where it is on its way: down from its seat, over the grass, up in the basket, into bed. */
function wayToBed(e: Evening, house: House, kin: number, t: number): { readonly place: Place; readonly far: number } {
  const { now } = homeOf(house, kin, kin), seat = now.at[1] > 0, from: Vec3 = [now.at[0], 0, now.at[2] + (seat ? 0.8 : 0)], lift: Vec3 = [house.lift.x, 0, house.lift.z + 0.75];
  const right = from[0] > house.lift.x + 1.2, { at, heading, far } = along([from, ...(right ? house.way : []), lift], part(TRIP.walk, TRIP.in, t));
  if (t < TRIP.walk) {
    const up = actPose(now.act, kin, e).up * (1 - smoothstep(0, 0.03, t));
    return { far, place: flight(placeOf(now, up), place(from, now.yaw, LITTLE), seat ? HOP_HIGH : 0, part(0.03, TRIP.walk, t)) };
  }
  if (t < TRIP.in) return { far, place: place(at, turn(now.yaw, heading, smoothstep(TRIP.walk, TRIP.walk + 0.03, t)), LITTLE) };
  const [bx, by, bz] = basketAt(e, house), aboard = place([bx, by + 0.12, bz], 0.15, LITTLE);
  if (t < TRIP.ride) return { far, place: flight(place(lift, heading, LITTLE), aboard, 0.75, part(TRIP.in, TRIP.ride, t)) };
  return { far, place: t < TRIP.out ? aboard : flight(aboard, inBed(house, kin), 0.9, part(TRIP.out, TRIP.bed, t)) };
}
function toBed(e: Evening, house: House, kin: number, t: number): Figure {
  const { place: at, far } = wayToBed(e, house, kin, t), { now } = homeOf(house, kin, kin), down = smoothstep(TRIP.bed + 0.03, 1, t);
  const pose = phased([
    [-1, () => actPose(now.act, kin, e).pose], [0, () => POSES.yawn], [TRIP.walk, () => walking(POSES.stand, far / LITTLE)], [TRIP.in, () => hopping(POSES.stand, part(TRIP.in, TRIP.ride, t))],
    [TRIP.ride, () => waving(e.seconds * 7)], [TRIP.out, () => hopping(POSES.cheer, part(TRIP.out, TRIP.bed, t))], [TRIP.bed, () => blend(POSES.yawn, sleepingPose(e, kin), down)],
  ], t, 0.03);
  return { who: kin + 1, cap: smoothstep(0, 0.07, t), tummy: 1 + 0.06 * e.progress, place: at, pose, sunk: down };
}

// ── the party ───────────────────────────────────────────────────────────────
const EATS_MS = 9_000, TIRED_MS = 29_000;
function partying(e: Evening, kin: number): { readonly pose: Pose; readonly up: number } {
  const ms = e.finaleMs, got = pieceFrom(kin + 1) + 900, beat = ms / 560 + kin * 0.37, dip = chewAt(ms + kin * 210), jumps = kin % 2 === 0;
  const cheers = () => jumps ? bouncing(POSES.cheer, beat).pose : { ...waving(ms / 140), wag: 0.3 * Math.sin(beat * 3) };
  const eats = (): Pose => ({ ...POSES.eat, hands: [[-0.36, 1.0, 1.0], [0.36, 1.0, 1.0]], head: headOn(0, 0.18 * dip), eyes: 'happy', mouth: dip > 0.35 ? 'open' : 'smile' });
  const pose = phased([[0, cheers], [got, eats], [got + EATS_MS, cheers], [TIRED_MS, () => POSES.yawn]], ms, 220);
  const calm = Math.max(smoothstep(got - 200, got, ms) * (1 - smoothstep(got + EATS_MS, got + EATS_MS + 200, ms)), smoothstep(TIRED_MS - 200, TIRED_MS, ms));
  return { pose, up: jumps ? bouncing(POSES.cheer, beat).up * (1 - calm) : 0 };
}
function atParty(e: Evening, house: House, kin: number): Figure {
  const ms = e.finaleMs, up = awake(kin, ms), bed = inBed(house, kin), jump = jumpedDown(kin, ms), { pose, up: high } = partying(e, kin), base = { who: kin + 1, cap: 1, tummy: 1.05 };
  if (jump <= 0) return { ...base, place: { ...bed, at: add3(bed.at, [0, high * 0.35 * up, 0]) }, pose: blend(sleepingPose(e, kin), pose, up), sunk: 1 - up };
  const spot = house.dancers[kin]!, lands = { ...spot, at: add3(spot.at, [0, high, 0]) };
  if (jump >= 1) return { ...base, place: lands, pose, sunk: 0 };
  const air = smoothstep(0, 0.15, jump) * (1 - smoothstep(0.85, 1, jump));
  return { ...base, place: flight(bed, lands, 2.0, jump), pose: blend(pose, hopping(POSES.cheer, jump), air), sunk: 0 };
}
/** The piece of cheese for a little one: flies over, is eaten bite by bite. */
export function pieceOf(e: Evening, house: House, kin: number, start: Place): Place | null {
  const ms = e.finaleMs, way = pieceAt(kin + 1, ms), got = pieceFrom(kin + 1) + 1_000;
  if (way <= 0 || ms > got + EATS_MS - 400) return null;
  const mouse = kin < DANCERS ? house.dancers[kin]! : inBed(house, kin), left = 1 - 0.8 * Math.floor(part(got, got + EATS_MS, ms) * 9) / 9;
  const held = heldBy(mouse, { at: [0, 1.06, 1.02], yaw: 0, pitch: 0.1, roll: 0, scale: 0.9 * left });
  return way < 1 ? { ...held, at: arc(start.at, held.at, 1.8, smoothstep(0, 1, way)), scale: lerp(start.scale, held.scale, way), yaw: held.yaw + 6 * (1 - way) } : held;
}

export function littleAt(e: Evening, house: House, kin: number): Figure {
  if (e.finaleMs > 0) return atParty(e, house, kin);
  const t = e.started ? bedtimeAt(kin, e) : -1;
  if (t < 0) return upAndAbout(e, house, kin);
  if (t < 1 && !e.calm) return toBed(e, house, kin, t);
  return { who: kin + 1, place: inBed(house, kin), pose: sleepingPose(e, kin), cap: 1, sunk: 1, tummy: 1.05 };
}
/** The bed of a little one: made as soon as the box is empty. */
export function bedAt(e: Evening, kin: number): Bed {
  if (e.finaleMs > 0) return { made: 1, quilt: 1 };
  const t = e.started ? bedtimeAt(kin, e) : -1;
  if (t < 0) return { made: 0, quilt: 0 };
  return e.calm ? { made: 1, quilt: 1 } : { made: smoothstep(0, 0.10, t), quilt: smoothstep(TRIP.bed, 1, t) };
}
export const KIN_COUNT = KIN.length;
