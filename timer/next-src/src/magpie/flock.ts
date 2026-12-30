// The magpies. Each second one more arrives: it takes a new place under the
// growing path, or relieves one that has carried long enough. All of them flap
// their wings all the time, also while they carry.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { place, type Place, type Vec3 } from '../core/place.ts';
import { randomAt } from '../core/rng.ts';
import { deck, FIRST, LAST, swayAt } from './bridge.ts';
import { nowMs, sinceMs, type Night } from './night.ts';
import { come, SECOND_MS, sincePart } from './story.ts';

export const COATS = ['blue', 'violet', 'teal', 'rose'] as const;
export type Coat = typeof COATS[number];
const SEED = 7_071, TAU = 2 * Math.PI;
const chance = (n: number): number => randomAt(SEED, n), spread = (n: number, reach: number): number => (chance(n) * 2 - 1) * reach;

// ── wings ───────────────────────────────────────────────────────────────────
/** Beats per second. A white wing on the night passes a place twice per beat, and no place may flash more than three times per second. */
export const BEATS = { slowest: 0.70, fastest: 0.82 } as const;
/** Where in its beat a wing is; the angle grows with the time. */
const beatOf = (n: number, seconds: number): number => (seconds * lerp(BEATS.slowest, BEATS.fastest, chance(n + 1)) + chance(n)) * TAU;

export interface Bird {
  readonly id: string;
  readonly place: Place;
  /** 1 flies to the right, -1 to the left. */
  readonly facing: 1 | -1;
  readonly coat: Coat;
  readonly beat: number;
  readonly carries: boolean;
}

// ── the places under the path ───────────────────────────────────────────────
interface Slot { readonly side: 1 | -1; readonly at: Vec3; readonly tilt: number; readonly size: number; /** Distance of the lovers from the middle at which somebody must be here. */ readonly needed: number }
const ROWS = [{ drop: 1.20, gap: 1.62, z: 1.9, size: 0.84 }, { drop: 2.55, gap: 1.85, z: 1.2, size: 0.82 }, { drop: 3.95, gap: 2.35, z: 0.4, size: 0.70 }] as const;
const OUTERMOST = 13.6, INNERMOST = 0.3, FRONT = 1.0, ROW_BEHIND = 1.2;
export const SLOTS: readonly Slot[] = ROWS.flatMap(({ drop, gap, z, size }, row) => ([-1, 1] as const).flatMap((side, k) => {
  const first = OUTERMOST - (row % 2) * gap / 2, count = Math.floor((first - INNERMOST) / gap) + 1;
  return Array.from({ length: count }, (_, i): Slot => {
    const n = 5_000 + row * 400 + k * 200 + i * 4, x = first - i * gap, at = side * x + spread(n, 0.22);
    return { side, at: [at, deck(at) - drop + spread(n + 1, 0.2), z + 0.12 * (i % 3)], tilt: spread(n + 2, 0.13) + 0.05, size, needed: x + FRONT - ROW_BEHIND * row };
  });
}));

interface Arrival { /** Milliseconds since the start. */ readonly at: number; readonly slot: number; readonly relieves: boolean }
export interface FlockPlan { readonly here: readonly number[]; readonly arrivals: readonly Arrival[]; /** When somebody arrived at each place, in order. */ readonly visits: readonly (readonly number[])[] }
const FLIGHT_MS = 5_600, LEAD_S = Math.ceil(FLIGHT_MS / SECOND_MS) + 1, HERE = -1e9;
/** Those who close the bridge set out this long before zero. */
export const LAST_ONES_MS = 3_000;
const LAST_ONES_EVERY_MS = 230, REST_S = 12, TRIES = 12;
/** Half of what an upright phone shows, so that a relief can be seen. */
const inSight = (share: number): number => 11.5 - 4.6 * share;

function relieved(second: number, seconds: number, visits: readonly (readonly number[])[]): number {
  const long = inSight(second / seconds), free = SLOTS.flatMap((slot, i) => visits[i]!.length && Math.abs(slot.at[0]) < long ? [i] : []);
  let best = free[0]!, longest = -Infinity;
  for (let k = 0; k < TRIES; k++) {
    const i = free[Math.floor(chance(second * 31 + k) * free.length)]!, stood = second * SECOND_MS - visits[i]!.at(-1)!;
    if (stood > REST_S * SECOND_MS) return i;
    if (stood > longest) { best = i; longest = stood; }
  }
  return best;
}
function drawPlan(durationMs: number): FlockPlan {
  const seconds = Math.round(durationMs / SECOND_MS), due = (i: number) => (FIRST - SLOTS[i]!.needed) / (FIRST - LAST) * seconds - LEAD_S;
  const order = SLOTS.map((_, i) => i).toSorted((a, b) => SLOTS[b]!.needed - SLOTS[a]!.needed), here = order.filter(i => due(i) < 1);
  const visits: number[][] = SLOTS.map((_, i) => here.includes(i) ? [HERE] : []), arrivals: Arrival[] = [];
  const coming = order.filter(i => due(i) >= 1 && SLOTS[i]!.needed > LAST), late = order.filter(i => SLOTS[i]!.needed <= LAST && due(i) >= 1);
  const arrive = (at: number, slot: number, relieves: boolean): void => { arrivals.push({ at, slot, relieves }); visits[slot]!.push(at); };
  for (let s = 1; s <= seconds; s++) {
    const isDue = coming.length > 0 && due(coming[0]!) <= s;
    if (isDue) arrive(s * SECOND_MS, coming.shift()!, false); else arrive(s * SECOND_MS, relieved(s, seconds, visits), true);
  }
  [...coming, ...late].forEach((slot, k) => arrive(durationMs - LAST_ONES_MS + (k + 0.5) * LAST_ONES_EVERY_MS, slot, false));
  return { here, arrivals, visits };
}
const plans = new Map<number, FlockPlan>();
/** Who arrives when. The same for every timer of the same length. */
export function planFlock(durationMs: number): FlockPlan {
  const known = plans.get(durationMs);
  if (known) return known;
  const plan = drawPlan(durationMs);
  plans.set(durationMs, plan);
  return plan;
}

// ── flying ──────────────────────────────────────────────────────────────────
const bend = (a: Vec3, b: Vec3, c: Vec3, t: number): Vec3 => { const u = 1 - t, on = (i: 0 | 1 | 2) => u * u * a[i] + 2 * u * t * b[i] + t * t * c[i]; return [on(0), on(1), on(2)]; };
/** The nose points along the way. */
function along(a: Vec3, b: Vec3, c: Vec3, t: number): number {
  const vx = (1 - t) * (b[0] - a[0]) + t * (c[0] - b[0]), vy = (1 - t) * (b[1] - a[1]) + t * (c[1] - b[1]);
  return Math.min(0.95, Math.max(-0.7, Math.atan2(vy, Math.abs(vx) + 0.4)));
}
/** Slows down at the end. */
const landing = (u: number): number => 1 - (1 - u) ** 1.7;
const LEAVES = 0.80, LEAVING_MS = 4_200;

function carrying({ side, at: [x, y, z], tilt, size }: Slot, seconds: number, beat: number): Place {
  const rise = seconds === 0 ? 0 : 0.055 * Math.sin(beat - 1.1);
  return place([x, y + swayAt(x, seconds) + rise, z], 0, size, -side * (Math.atan(0.080 * Math.abs(x)) + tilt));
}
function arriving(slot: Slot, n: number, u: number, seconds: number, beat: number): Place {
  const { side, at: [x, y, z], size } = slot, rest = carrying(slot, seconds, beat), wide = 3 + 3.5 * chance(n + 2);
  const from: Vec3 = [x + side * (wide - 1), y - 15 - 4 * chance(n + 3), z + 3], over: Vec3 = [x + side * (wide * 0.8), y - 3.6 - 3 * chance(n + 4), z + 2.4], t = landing(u), on = smoothstep(0.72, 1, t);
  const now = bend(from, over, rest.at, t), nose = along(from, over, [x, y, z], t);
  return place(now, 0, size * lerp(0.62, 1, t), lerp(-side * nose, rest.roll, on));
}
function leaving(slot: Slot, n: number, v: number, seconds: number, beat: number): Place {
  const { side, size } = slot, rest = carrying(slot, seconds, beat), [x, y, z] = rest.at, t = v * v * (1.6 - 0.6 * v);
  const over: Vec3 = [x - side * 0.5, y - 5.5 - 2 * chance(n + 5), z - 1], to: Vec3 = [x - side * (5 + 4 * chance(n + 6)), y - 1 + 3 * chance(n + 7), -11];
  return place(bend(rest.at, over, to, t), 0, size * lerp(1, 0.22, t) * smoothstep(1, 0.86, v), lerp(rest.roll, -side * along(rest.at, over, to, t), smoothstep(0, 0.2, t)));
}
export const MOST_BIRDS = SLOTS.length + 12;
/** Everybody at the bridge: those who carry, those who come, and those who have been relieved. */
export function birdsAt(night: Night): readonly Bird[] {
  const { visits } = planFlock(night.durationMs), now = nowMs(night), birds: Bird[] = [];
  SLOTS.forEach((slot, i) => {
    const mine = visits[i]!, last = mine.findLastIndex(at => night.started ? at <= now : at === HERE);
    const facing = -slot.side as 1 | -1;
    const one = (visit: number, seat: (n: number, beat: number) => Place, carries: boolean): void => {
      const n = 20_000 + i * 6_000 + visit * 9, beat = beatOf(n, night.seconds);
      birds.push({ id: `${i}-${visit}`, place: seat(n, beat), facing, coat: COATS[Math.floor(chance(n + 8) * COATS.length)]!, beat, carries });
    };
    const rests = (_: number, beat: number): Place => carrying(slot, night.seconds, beat);
    if (last < 0) return;
    const since = mine[last] === HERE || night.calm ? Infinity : sinceMs(night, mine[last]!), u = clamp01(since / FLIGHT_MS), over = since - LEAVES * FLIGHT_MS;
    one(last, u >= 1 ? rests : (n, beat) => arriving(slot, n, u, night.seconds, beat), u >= LEAVES);
    if (last === 0) return;
    if (over < 0) one(last - 1, rests, true);
    else if (over < LEAVING_MS) one(last - 1, (n, beat) => leaving(slot, n, over / LEAVING_MS, night.seconds, beat), false);
  });
  return birds;
}

// ── around the moon ─────────────────────────────────────────────────────────
/** Birds in the distance. They fly in all directions, so they turn for real. */
export interface Circling { readonly place: Place; readonly coat: Coat; readonly beat: number }
const FIRST_ONES = 4, ONE_BY_ONE = 20, THOUSAND_FROM = 0.6, THOUSAND = 16, THOUSAND_EVERY_MS = 350, /** They glide more than they flap. */ GLIDES = 0.8, JOINS_MS = 6_000, FROM_AFAR = 11;
export const MOST_CIRCLING = FIRST_ONES + ONE_BY_ONE + THOUSAND;
export function circlingAt(night: Night): readonly Circling[] {
  return Array.from({ length: MOST_CIRCLING }, (_, i): Circling | null => {
    const n = 900_000 + i * 11, isLate = i >= FIRST_ONES + ONE_BY_ONE;
    const share = i < FIRST_ONES ? -1 : isLate ? THOUSAND_FROM : (i - FIRST_ONES + 0.5) / ONE_BY_ONE, since = sincePart(night, share) - (isLate ? (i - FIRST_ONES - ONE_BY_ONE) * THOUSAND_EVERY_MS : 0);
    if (share >= 0 && since < 0) return null;
    const near = share < 0 ? 1 : come(night, since, JOINS_MS), reach = 8.2 + 4.4 * chance(n) + FROM_AFAR * (1 - near), deep = 3.6 + 1.6 * chance(n + 1), pace = 0.10 + 0.06 * chance(n + 2), lean = spread(n + 3, 0.42), high = i % 4 === 3 ? -4.2 : 8.9 + spread(n + 4, 2.7);         // above or below, not past the faces
    const a = chance(n + 5) * TAU + night.seconds * pace, x = reach * Math.cos(a), vx = -reach * Math.sin(a), vz = deep * Math.cos(a);
    const yaw = Math.atan2(-vz, vx), climb = Math.atan2(lean * vx, Math.hypot(vx, vz));
    return { place: { at: [x, high + lean * x, -7.6 + deep * Math.sin(a)], yaw, pitch: 0, roll: climb, scale: 0.30 + 0.14 * chance(n + 6) }, coat: COATS[i % COATS.length]!, beat: beatOf(n + 7, night.seconds * GLIDES) };
  }).filter(b => b !== null);
}
