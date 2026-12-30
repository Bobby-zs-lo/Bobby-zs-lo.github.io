import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Place, Vec3 } from '../src/core/place.ts';
import { partyAt } from '../src/larder/cast.ts';
import { eveningOf, type Evening, type EveningState } from '../src/larder/evening.ts';
import type { Figure } from '../src/larder/family.ts';
import { NAP_FROM_MS, PARTY_UNTIL_MS, pieceAt, PIECES } from '../src/larder/finale.ts';
import { houseFor, TALL, WIDE } from '../src/larder/house.ts';
import { inBed } from '../src/larder/little.ts';
import { bedtimeAt, bedtimeOf, hopAt, mealAt } from '../src/larder/story.ts';
import { pausedOnce } from './paused.ts';

const LENGTHS = [60_000, 300_000, 3_600_000], STEP = 20;
const moment = (ms: number, durationMs: number, more: Partial<EveningState> = {}) => {
  const elapsedMs = Math.min(ms, durationMs), finaleMs = Math.max(0, ms - durationMs);
  return eveningOf({ started: true, progress: elapsedMs / durationMs, elapsedMs, durationMs, ambientMs: ms, finaleMs, settleMs: 0, stoodAtMs: 0, calm: false, tall: true, ...more });
};
const apart = (a: Vec3, b: Vec3): number => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const numbers = (f: Figure): number[] => [...f.place.at, f.place.yaw, f.place.pitch, f.place.roll, f.place.scale, ...f.pose.hands.flat(), ...f.pose.feet.flat(), ...f.pose.head.at, f.pose.lean, f.pose.tall, f.cap, f.sunk, f.tummy];
/** Fastest anybody moves, in their own size per second. */
const FASTEST = 28;

const smooth = (durationMs: number, from: number, to: number, tall: boolean): void =>
  steady(Array.from({ length: (to - from) / STEP + 1 }, (_, i) => moment(from + i * STEP, durationMs, { tall })));
/** Compares every picture with the one before it. */
function steady(evenings: readonly Evening[]): void {
  const [first] = evenings, { durationMs, tall } = first!, house = houseFor(tall); let before = partyAt(first!, house).figures;
  for (const e of evenings.slice(1)) {
    const now = partyAt(e, house).figures, ms = e.elapsedMs + e.finaleMs;
    now.forEach((f, i) => {
      const was = before[i]!, moved = apart(f.place.at, was.place.at) / f.place.scale / STEP * 1_000;
      assert.ok(moved < FASTEST, `${i} jumps ${moved.toFixed(1)}/s at ${ms} of ${durationMs}, ${tall ? 'tall' : 'wide'}`);
      f.pose.hands.forEach((h, k) => { const v = apart(h, was.pose.hands[k]!) / STEP * 1_000; assert.ok(v < 40, `hand of ${i} jumps ${v.toFixed(1)}/s at ${ms} of ${durationMs}`); });
      const nod = apart(f.pose.head.at, was.pose.head.at) / STEP * 1_000;
      assert.ok(nod < 14, `head of ${i} jumps ${nod.toFixed(1)}/s at ${ms} of ${durationMs}`);
    });
    before = now;
  }
}

test('nobody jumps from one place to another: a whole minute and the finale', () => { for (const tall of [true, false]) smooth(60_000, 0, 60_000 + 42_000, tall); });
test('nobody jumps while the chapters change on longer timers', () => {
  for (const d of [300_000, 3_600_000]) for (let k = 1; k < 10; k++) smooth(d, k * d / 10 - 1_000, k * d / 10 + 11_500, k % 2 === 0);
});

test('every number is a number, and nobody sinks into the ground', () => {
  for (const tall of [true, false]) for (const d of LENGTHS) for (let i = 0; i <= 400; i++) {
    const party = partyAt(moment(i / 400 * (d + 45_000), d, { tall }), houseFor(tall));
    for (const f of party.figures) { assert.ok(numbers(f).every(Number.isFinite)); assert.ok(f.place.at[1] > -0.01, `${f.who} at ${f.place.at[1]}`); assert.ok(f.place.scale > 0.4); }
    for (const p of [...party.wedges, ...party.morsels.map(m => m.place)]) assert.ok([...p.at, p.yaw, p.pitch, p.roll, p.scale].every(Number.isFinite) && p.scale > 0);
  }
});

test('a little one lies in its bed as soon as its way to bed is over', () => {
  for (const tall of [true, false]) for (const d of LENGTHS) for (let k = 0; k < 9; k++) {
    const { from, lasts } = bedtimeOf(k, d), house = houseFor(tall), party = partyAt(moment(from + lasts, d, { tall }), house), f = party.figures[k + 1]!;
    assert.deepEqual(f.place, inBed(house, k)); assert.equal(f.sunk, 1); assert.equal(f.pose.eyes, 'shut');
    assert.equal(party.beds[k]!.quilt, 1);
    assert.equal(partyAt(moment(from - 1, d, { tall }), house).beds[k]!.made, 0);
  }
});

test('in the last chapter only Barley is up', () => {
  for (const d of LENGTHS) assert.equal(partyAt(moment(0.985 * d, d), TALL).asleep.length, 9);
});

test('thirty foods are on the wall before the start, and none at the end', () => {
  assert.equal(partyAt(moment(0, 60_000, { started: false }), TALL).morsels.length, 30);
  assert.equal(partyAt(moment(60_001, 60_000), TALL).morsels.length, 0);
});

test('while the timer stands still the food in the air still lands', () => {
  const d = 300_000, at = 2 * d / 10 + 200, still = partyAt(moment(at, d, { settleMs: 5_000, stoodAtMs: at }), TALL), later = partyAt(moment(at, d, { settleMs: 60_000, stoodAtMs: at }), TALL);
  const held = (p: { morsels: readonly { place: Place }[] }) => p.morsels.map(m => m.place.at);
  assert.deepEqual(held(still), held(later));
});

test('with reduced motion nothing moves between two seconds', () => {
  for (const ms of [30_200, 90_400, 151_600]) {
    const a = partyAt(moment(ms, 300_000, { calm: true }), WIDE), b = partyAt(moment(ms + 300, 300_000, { calm: true, ambientMs: ms + 9_000 }), WIDE);
    const still = (p: typeof a) => p.figures.map(({ tummy: _, ...rest }) => rest);   // the tummy grows with the time
    assert.deepEqual(still(a), still(b)); assert.deepEqual(a.basket, b.basket);
  }
});

test('everyone gets a piece of the cheese, and later everyone sleeps', () => {
  const d = 60_000, seen = new Set<number>();
  for (let ms = 0; ms < PARTY_UNTIL_MS; ms += 100) seen.add(partyAt(moment(d + ms, d), TALL).wedges.length);
  assert.ok(Math.max(...seen) >= 7);
  const night = partyAt(moment(d + NAP_FROM_MS + 3_000, d), TALL);
  assert.equal(night.asleep.length, 9); assert.equal(night.figures[0]!.pose.eyes, 'shut'); assert.equal(night.wedges.length, 0);
});

test('nobody and no food jumps when the timer stops and goes on, wherever that happens', () => {
  for (const d of [60_000, 300_000]) for (const tall of [true, false]) for (const chapter of [1, 3, 6]) for (const later of [-1_900, -700, 300, 1_100, 3_000, 4_300]) for (const stands of [200, 2_000]) {
    const evenings = pausedOnce(d, chapter * d / 10 + later, stands).map(view => eveningOf({ ...view, started: true, calm: false, tall }));
    steady(evenings);
    let before = evenings[0]!;
    for (const e of evenings.slice(1)) {
      const { index } = mealAt(e.elapsedMs, d), way = hopAt(e) - (mealAt(before.elapsedMs, d).index === index ? hopAt(before) : 0), where = `at ${e.elapsedMs} of ${d}, stopped ${later} from chapter ${chapter} for ${stands}`;
      assert.ok(way >= 0 && way < 0.09, `the food moves ${way.toFixed(3)} of its way ${where}`);
      for (let k = 0; k < 9; k++) { const step = bedtimeAt(k, e) - bedtimeAt(k, before); assert.ok(step >= 0 && step < 0.02, `little one ${k} moves ${step.toFixed(3)} of its way ${where}`); }
      before = e;
    }
  }
});

test('the still picture of the party: every piece of cheese is with its mouse', () => {
  const e = moment(300_000 + 9_000, 300_000, { calm: true }), party = partyAt(e, TALL);
  for (let k = 0; k < PIECES; k++) assert.equal(pieceAt(k, e.finaleMs), 1, `piece ${k}`);
  assert.equal(party.wedges.length, PIECES);
});
