// The Magpie Guild at work. Every second somebody throws coins; every ten
// seconds a full sack goes on board; two gliders carry the big coins. All of
// it is a function of the time, so any moment can be drawn at once.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { randomAt } from '../core/rng.ts';
import { restAt, sinceStart } from '../core/standstill.ts';
import { crewAt } from './heist.ts';
import { fleeing } from './flee.ts';
import { onGold, THIEF_SIZE, type Cargo, type Flying, type Night, type Rope, type Thief } from './night.ts';
import { add3, arc, flight, place, pointOn, roundTrip, turn, type Place, type Vec3 } from '../core/place.ts';
import { blend, flapping, keyed, looking, POSES, walking, type Pose } from './poses.ts';
import { sackPlace, SACKS } from './ship.ts';
import { BREATH_MS } from './story.ts';

export interface Scene { readonly thieves: readonly Thief[]; readonly cargo: readonly Cargo[]; readonly coins: readonly Flying[]; readonly ropes: readonly Rope[] }

const { cast, stand, reach, wind, haul, crouch, sneak, glide, fling } = POSES;
/** Places counted from the middle of the heap. */
const A_AT = [-4.9, 2.9] as const, B_AT = [5.2, 2.7] as const, FILL_AT = [3.0, 5.2] as const;
const EDGE: Vec3 = [5.0, 0.02, 6.0];
const THROW_MS = 2_000, PASS_MS = 800, TOSS_MS = 1_300, HANDFUL = 5, SHOWER = 9, SHOWER_MS = 420;
const SACK_MS = 10_000, SACK_THROWN = 0.64, SACK_AIR_MS = 1_500;
/** When sack number k (from 0) lands on the ship. */
export const sackLandsAt = (k: number): number => (k + SACK_THROWN) * SACK_MS + SACK_AIR_MS;
const cycle = (ms: number, length: number): number => ((ms / length) % 1 + 1) % 1;
const heading = (from: Vec3, to: Vec3): number => Math.atan2(to[0] - from[0], to[2] - from[2]);

function atWork(night: Night, work: Pose, k: number): Pose {
  const idle = looking(crouch, 0.5 * Math.sin(night.seconds * 0.6 + k * 1.7), 0.06 * Math.sin(night.seconds + k));
  return blend(work, idle, restAt(night));
}

/** Scoops coins from the gold and throws them over to the second one. */
export function firstThrower(night: Night): Thief {
  const t = night.calm ? 0.5 : cycle(night.elapsedMs, THROW_MS);
  const work = keyed([[0, cast], [0.22, stand], [0.42, reach], [0.62, reach], [0.86, wind], [1, cast]], t);
  return { accent: 'amber', pose: atWork(night, work, 0), place: place(onGold(night.heap, ...A_AT, 0.02), 0.85, THIEF_SIZE) };
}
/** Catches them, and sends them on to the ship. */
export function secondThrower(night: Night): Thief {
  const t = night.calm ? 0 : cycle(night.elapsedMs + THROW_MS / 2, THROW_MS), at = onGold(night.heap, ...B_AT, 0.02);
  const work = keyed([[0, cast], [0.24, stand], [0.62, POSES.catch], [0.84, POSES.catch], [0.915, wind], [1, cast]], t);
  const toShip = heading(at, night.ship.at), back = -1.0;
  return { accent: 'violet', pose: atWork(night, work, 1), place: place(at, turn(toShip, back, smoothstep(0.24, 0.55, t) * (1 - smoothstep(0.86, 1, t))), THIEF_SIZE) };
}

const HAND: Vec3 = [0.30, 1.8, 0.5], CATCH: Vec3 = [0, 1.75, 0.45];
/** The coins that are in the air. The last ones still land when the timer stands still. */
export function coinsAt(night: Night): Flying[] {
  if (!night.started || night.calm || night.finaleMs > 0) return [];
  const out: Flying[] = [];
  const from = pointOn(firstThrower(night).place, HAND), hands = pointOn({ ...secondThrower(night).place, yaw: -1 }, CATCH);
  const landing = pointOn(night.ship, [0.2, 0.6, 0]), last = Math.floor(night.elapsedMs / 1_000);
  for (let s = Math.max(1, last - 2); s <= last; s++) {
    const pass = s % 2 === 0, count = pass ? HANDFUL : SHOWER, air = pass ? PASS_MS : TOSS_MS;
    for (let i = 0; i < count; i++) {
      const chance = (k: number) => randomAt(77 + k, s * 16 + i) * 2 - 1, late = i / count * (pass ? 120 : SHOWER_MS);
      const t = sinceStart(night, s * 1_000 + late) / air;
      if (t <= 0 || t >= 1) continue;
      const wide = 0.32 * Math.sin(Math.PI * t), apart: Vec3 = [chance(0) * wide, chance(1) * wide, chance(2) * wide];
      out.push({ at: add3(pass ? arc(from, hands, 2.6, t) : arc(hands, landing, night.tall ? 2.4 : 3.2, t), apart), turn: chance(3) * 3 + t * (9 + 5 * chance(4)), size: 0.24 });
    }
  }
  return out;
}

const filling = (t: number): Pose => blend(reach, crouch, 0.35 + 0.35 * Math.sin(t * 90) * smoothstep(0, 0.03, t));
/** Fills the sack, carries it, swings and throws it, and goes back for the next. */
function haulerPose(t: number, there: number, back: number): Pose {
  if (t < 0.24) return filling(t);
  if (t < 0.55) return blend(filling(t), walking(haul, there), smoothstep(0.24, 0.31, t));
  if (t < 0.605) return blend(walking(haul, there), wind, smoothstep(0.55, 0.605, t));
  if (t < 0.71) return keyed([[0.605, wind], [SACK_THROWN, fling], [0.71, stand]], t);
  return blend(blend(stand, walking(sneak, back), smoothstep(0.71, 0.76, t)), filling(0), smoothstep(0.93, 1, t));
}

/** Fills a sack, carries it to the edge and throws it on board: once in ten seconds. */
export function hauler(night: Night): { readonly thief: Thief; readonly sack: Cargo | null } {
  const t = night.calm ? 0.42 : cycle(night.elapsedMs, SACK_MS), start = onGold(night.heap, ...FILL_AT, 0.02);
  const go = smoothstep(0.30, 0.55, t), back = smoothstep(0.71, 0.95, t), way = go - back, at = arc(start, EDGE, 0, way);
  const far = Math.hypot(EDGE[0] - start[0], EDGE[2] - start[2]) / THIEF_SIZE, out = heading(start, EDGE), fill = -2.0;
  const work = haulerPose(t, go * far, back * far);
  const yaw = t < 0.55 ? turn(fill, out, smoothstep(0.22, 0.32, t)) : t < 0.71 ? turn(out, heading(EDGE, night.ship.at), smoothstep(0.55, 0.61, t)) : turn(heading(EDGE, night.ship.at), fill, smoothstep(0.70, 0.76, t));
  const thief: Thief = { accent: 'crimson', pose: atWork(night, work, 2), place: place(at, yaw, THIEF_SIZE) };
  const held = night.started && t < SACK_THROWN, size = 0.72 * THIEF_SIZE * smoothstep(0, 0.2, t);
  return { thief, sack: held ? { kind: 'sack', place: inHands(thief, size, t < 0.28 ? 0 : smoothstep(0.24, 0.31, t)) } : null };
}
/** On the ground in front of the thief, or over the shoulder. */
function inHands({ place: at, pose }: Thief, scale: number, up: number): Place {
  const [left, right] = pose.hands, over: Vec3 = [(left[0] + right[0]) / 2 - 0.20, (left[1] + right[1]) / 2 - 0.1, (left[2] + right[2]) / 2 - 0.42], ground: Vec3 = [0.1, 0, 0.75];
  return { at: pointOn(at, [lerp(ground[0], over[0], up), lerp(ground[1], over[1], up), lerp(ground[2], over[2], up)]), yaw: at.yaw, pitch: 0, roll: 0, scale };
}

/** Sacks on board, and the one that is in the air. */
export function sacksAt(night: Night): Cargo[] {
  const { load, ship } = night, sacks = Array.from({ length: Math.floor(load * SACKS) }, (_, i): Cargo => ({ kind: 'sack', place: sackPlace(i, ship, load) }));
  if (!night.started || night.calm || night.finaleMs > 0) return sacks;
  const k = Math.floor(night.elapsedMs / SACK_MS - SACK_THROWN);
  const t = k < 0 ? 1 : sinceStart(night, (k + SACK_THROWN) * SACK_MS) / SACK_AIR_MS;
  if (t >= 1) return sacks;
  const from = place([EDGE[0], EDGE[1] + 1.7, EDGE[2] + 0.6], 0, 0.72 * THIEF_SIZE), on = flight(from, sackPlace(sacks.length, ship, load), night.tall ? 1.6 : 2.6, t);
  return [...sacks, { kind: 'sack', place: { ...on, roll: on.roll + 5 * t, scale: on.scale * (1 - 0.9 * smoothstep(0.9, 1, t)) } }];
}

/** Tiptoes to the dragon's nose while it breathes in, and stands still while it breathes out. Takes one coin and tiptoes back. */
export function sneaker(night: Night): { readonly thief: Thief; readonly coin: Cargo | null } {
  const breath = night.ambientMs / BREATH_MS, n = night.calm ? 1 : Math.floor(breath) % 6, step = night.calm ? 1 : smoothstep(0.02, 0.5, breath % 1);
  const u = n < 3 ? (n + step) / 3 : n === 3 ? 1 : 1 - (n - 4 + step) / 2, back = n > 3;
  const a = lerp(-0.72, 0.10, u), at: Vec3 = [Math.sin(a) * 7.0, 0.02, Math.cos(a) * 7.0 - 0.4 * u];
  const bend = n === 3 ? Math.sin(Math.PI * step) : 0, along = Math.PI / 2 + a * 0.6;
  const walk = blend(walking(sneak, u * 5.8 / THIEF_SIZE), reach, bend), yaw = back ? -along : lerp(along, Math.PI, n === 3 ? Math.min(1, step * 3) : 0);
  const turned = n === 4 ? turn(Math.PI, -along, Math.min(1, step * 2)) : n === 0 && breath >= 6 ? turn(-along, along, Math.min(1, step * 2)) : yaw;
  const thief: Thief = { accent: 'teal', pose: looking(walk, back ? 0.5 : -0.35), place: place(at, turned, THIEF_SIZE) }, hands = thief.pose.hands[1];
  return { thief, coin: back ? { kind: 'big-coin', place: { at: pointOn(thief.place, [hands[0] - 0.1, hands[1], hands[2] + 0.1]), yaw: turned, pitch: 0, roll: 0, scale: 0.7 } } : null };
}

const ROUND_MS = 14_000;
/** One glider: full to the ship, empty back. `late` is its place in the round. */
function glider(night: Night, accent: Thief['accent'], late: number, points: readonly Vec3[]): { readonly thief: Thief; readonly coin: Cargo | null } {
  const u = night.calm ? late + 0.22 : night.elapsedMs / ROUND_MS + late, eased = (t: number) => t - Math.sin(4 * Math.PI * t) / (4 * Math.PI) * 0.72;
  const base = roundTrip(points, eased(u)), next = roundTrip(points, eased(u + 0.004)), hover = night.calm ? 0 : 0.10 * Math.sin(night.seconds * 2.1 + late * 9);
  const on = place([base[0], base[1] + hover, base[2]], heading(base, next), THIEF_SIZE, 0, clamp01((base[1] - next[1]) * 3) * 0.35), round = ((u % 1) + 1) % 1;
  const thief: Thief = { accent, place: on, pose: flapping(glide, night.seconds * 1.5 + late * 3, 0.9) };
  const full = Math.min(smoothstep(0.02, 0.05, round), 1 - smoothstep(0.47, 0.5, round));
  return { thief, coin: full > 0 ? { kind: 'big-coin', place: { at: pointOn(on, [0, 0.86, 0.22]), yaw: on.yaw, pitch: 0, roll: night.calm ? 0 : 0.12 * Math.sin(night.seconds * 2), scale: THIEF_SIZE * full } } : null };
}
export function gliders(night: Night) {
  const { heap, ship, tall } = night, top = (x: number, z: number, y: number) => onGold(heap, x, z, y), deck = (x: number, y: number, z: number) => pointOn(ship, [x, y, z]);
  const e = tall ? [top(3.1, 2.7, 0.3), [5.6, -0.2, 8.6], deck(1.7, 1.3, 0.4), [6.4, 0.9, 6.6]] as const : [top(3.1, 2.7, 0.3), [8.2, 6.6, 3.0], deck(1.7, 1.6, 0.3), [7.8, 3.0, 5.0]] as const;
  const f = tall ? [top(-3.2, 3.5, 0.3), [-5.4, -1.4, 9.2], deck(-1.5, 1.7, 0.4), [-3.8, -2.4, 10.2]] as const : [top(-3.2, 3.5, 0.3), [1.8, 8.4, 4.4], deck(-0.9, 2.3, 0.6), [6.4, 10.8, 1.6]] as const;
  return [glider(night, 'crimson', 0.02, e), glider(night, 'ice', 0.52, f)] as const;
}

/** Everybody and everything that moves, at one moment. */
export function sceneAt(night: Night): Scene {
  const crew = crewAt(night), sacks = sacksAt(night);
  if (night.finaleMs > 0) return { thieves: [...fleeing(night, ground(night)), ...crew.thieves], cargo: [...crew.cargo, ...sacks], coins: [], ropes: [] };
  const carrier = hauler(night), tiptoe = sneaker(night), air = gliders(night);
  const extra = [carrier.sack, tiptoe.coin, ...air.map(g => g.coin)].filter(c => c !== null);
  return {
    thieves: [firstThrower(night), secondThrower(night), carrier.thief, tiptoe.thief, ...air.map(g => g.thief), ...crew.thieves],
    cargo: [...crew.cargo, ...sacks, ...extra], coins: coinsAt(night), ropes: crew.ropes,
  };
}
/** The six who are not on board, as they stand when time is up. */
function ground(night: Night): Thief[] {
  const zero: Night = { ...night, finaleMs: 0, elapsedMs: night.durationMs };
  return [firstThrower(zero), secondThrower(zero), hauler(zero).thief, sneaker(zero).thief, ...gliders(zero).map(g => g.thief)];
}
