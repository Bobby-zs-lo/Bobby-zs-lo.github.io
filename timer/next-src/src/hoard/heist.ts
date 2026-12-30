// The great thefts: in the chapters 2 to 8 the crew leaves the ship, lifts one
// treasure off the gold and flies it on board. After zero everything flies back.
import { clamp01, part, smoothstep } from '../core/ease.ts';
import { treasureBack } from './finale.ts';
import { onGold, THIEF_SIZE, type Accent, type Cargo, type Night, type Rope, type Thief } from './night.ts';
import { add3, flight, mix3, place, pointOn, turn, type Place, type Vec3 } from '../core/place.ts';
import { blend, flapping, looking, POSES } from './poses.ts';
import { DECK, stowed } from './ship.ts';
import { heistAt, heistTime, TREASURES } from './story.ts';

/** Parts of a theft: the crew arrives, takes hold, carries, and lands again. */
const ARRIVED = 0.28, LIFTED = 0.38, STOWED = 0.93;
/** When a treasure has reached the ship. */
export function stowedAtMs(index: number, durationMs: number): number {
  const { from, lasts } = heistTime(index, durationMs);
  return from + STOWED * lasts;
}
const ACCENTS: readonly Accent[] = ['crimson', 'amber', 'ice'];
/** Height of each treasure, and where the crew flies above its foot. Two or more hold it by ropes. */
const HEIGHT = { cup: 0.97, crown: 0.95, chest: 1.3, shield: 1.7, harp: 2.1, hourglass: 2.12, sword: 2.66 } as const;
const FORMATION: Readonly<Record<1 | 2 | 3, readonly Vec3[]>> = {
  1: [[0, -1.42, -0.2]], 2: [[-1.1, 1.0, 0.1], [1.1, 1.15, -0.1]], 3: [[-1.55, 0.45, 0.3], [0.10, 1.55, -0.5], [1.75, 0.6, 0.4]],
};
const STORED = 0.16;

/** Place of a treasure on the gold. The heap gets narrower, and the treasures move in with it. */
function resting(index: number, night: Night): Place {
  const [x, z, yaw] = TREASURES[index]!.heap, k = night.heap.radius / 6.5;
  return place(onGold(night.heap, x * k, z * k, -STORED), yaw, 1.05, x > 0 ? -0.10 : 0.10);
}
export function treasurePlace(index: number, night: Night): Place {
  const home = resting(index, night);
  if (!night.started) return home;
  if (night.finaleMs > 0) {
    const t = treasureBack(index, night.finaleMs), back = smoothstep(0, 1, t);
    const from = stowed(index, night.ship, night.load);
    return back <= 0 ? from : { ...flight(from, home, night.tall ? 5 : 3.5, back), pitch: 2 * Math.PI * back };
  }
  const h = heistAt(index, night.elapsedMs, night.durationMs), t = smoothstep(LIFTED, STOWED, h);
  if (h <= LIFTED) return home;
  const on = flight(home, stowed(index, night.ship, night.load), night.tall ? 3.2 : 4.6, t), hang = Math.sin(Math.PI * t);
  return { ...on, roll: on.roll + (night.calm ? 0 : 0.10 * hang * Math.sin(night.seconds * 2.6)) };
}

/** The theft that is going on, if any. */
function present(night: Night): { readonly index: number; readonly h: number } | null {
  if (!night.started || night.finaleMs > 0) return null;
  const index = Math.floor(night.progress * 10) - 1;
  if (index < 0 || index >= TREASURES.length) return null;
  const h = heistAt(index, night.elapsedMs, night.durationMs);
  return h > 0 && h < 1 ? { index, h } : null;
}

/** On deck: they watch, and hold on tight when the dragon pulls. */
function onDeck(k: number, night: Night): Thief {
  const { at, yaw } = DECK[k]!, s = night.seconds, alarmed = clamp01(night.finaleMs / 500);
  const idle = looking(k === 1 ? POSES.stand : POSES.crouch, 0.35 * Math.sin(s * 0.7 + k * 2), 0.05 * Math.sin(s * 1.1 + k));
  return { accent: ACCENTS[k]!, pose: blend(idle, POSES.startle, alarmed), place: { at: pointOn(night.ship, at), yaw: night.ship.yaw + yaw, pitch: 0, roll: night.ship.roll, scale: THIEF_SIZE * (night.tall ? 0.86 : 0.94) } };
}

function flown(k: number, night: Night, index: number, h: number): Thief {
  const { kind, crew } = TREASURES[index]!, deck = onDeck(k, night), load = treasurePlace(index, night);
  const [x, y, z] = FORMATION[crew][k]!, swell = night.calm ? 0 : 0.10 * Math.sin(night.seconds * 3 + k * 2);
  const above: Place = place(add3(load.at, [x, (y + HEIGHT[kind]) + swell, z]), 0, THIEF_SIZE);
  const come = smoothstep(0, ARRIVED, h), leave = smoothstep(STOWED, 1, h), height = night.tall ? 2.5 : 3.5;
  const on = leave > 0 ? flight(above, deck.place, 0.6, leave) : flight(deck.place, above, height, come);
  const target = leave > 0 || h > LIFTED ? night.ship.at : load.at, heading = Math.atan2(target[0] - on.at[0], target[2] - on.at[2]);
  const inAir = Math.min(part(0, 0.05, h), 1 - part(0.96, 1, h));
  return { accent: deck.accent, pose: blend(deck.pose, flapping(POSES.glide, night.seconds * 1.7 + k * 0.3), inAir), place: { ...on, yaw: turn(deck.place.yaw, turn(0, heading, 0.7), inAir) } };
}

export function crewAt(night: Night): { readonly thieves: readonly Thief[]; readonly cargo: readonly Cargo[]; readonly ropes: readonly Rope[] } {
  const now = present(night), cargo = TREASURES.map(({ kind }, k): Cargo => ({ kind, place: treasurePlace(k, night) }));
  const busy = now ? TREASURES[now.index]!.crew : 0;
  const thieves = DECK.map((_, k) => now && k < busy ? flown(k, night, now.index, now.h) : onDeck(k, night));
  const roped = now !== null && busy > 1 && now.h > ARRIVED && now.h < STOWED;
  return { thieves, cargo, ropes: roped ? ropesTo(thieves.slice(0, busy), cargo[now.index]!, HEIGHT[TREASURES[now.index]!.kind]) : [] };
}
function ropesTo(thieves: readonly Thief[], { place: load }: Cargo, height: number): Rope[] {
  return thieves.map(({ place: at, pose }, k) => {
    const side = thieves.length === 2 ? k * 2 - 1 : k - 1;
    return [pointOn(at, mix3(pose.hands[0], pose.hands[1], 0.5)), pointOn(load, [side * 0.52, height * 0.94, 0])];
  });
}
