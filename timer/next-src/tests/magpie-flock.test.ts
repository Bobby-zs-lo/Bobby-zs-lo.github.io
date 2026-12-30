import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pathEnd } from '../src/magpie/bridge.ts';
import { BEATS, birdsAt, circlingAt, LAST_ONES_MS, MOST_BIRDS, MOST_CIRCLING, planFlock, SLOTS } from '../src/magpie/flock.ts';
import { nightOf, type NightState } from '../src/magpie/night.ts';

const LENGTHS = [60_000, 120_000, 300_000, 3_600_000, 5_400_000];
const night = (elapsedMs: number, durationMs = 300_000, more: Partial<NightState> = {}) => nightOf({ started: true, progress: elapsedMs / durationMs, elapsedMs, durationMs, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true, ...more });

test('in every second exactly one magpie sets out for the bridge; at the end a handful more, to close it', () => {
  for (const d of LENGTHS) {
    const { arrivals } = planFlock(d), isWhole = (at: number) => at % 1_000 === 0, seconds = arrivals.filter(a => isWhole(a.at)).map(a => a.at / 1_000), last = arrivals.filter(a => !isWhole(a.at));
    assert.equal(seconds.length, d / 1_000, `${d}`);
    seconds.forEach((s, k) => assert.equal(s, k + 1));
    assert.ok(last.length >= 4 && last.every(a => a.at > d - LAST_ONES_MS && a.at < d));
  }
});

test('every place is taken before the path gets there, and taken only once', () => {
  for (const d of LENGTHS) {
    const { arrivals, here } = planFlock(d), taken = new Set(here);
    for (const { slot, relieves } of arrivals) { assert.equal(taken.has(slot), relieves, `slot ${slot} of ${d}`); taken.add(slot); }
    assert.equal(taken.size, SLOTS.length);
  }
});

test('the open end of the path is always carried', () => {
  for (const d of [60_000, 300_000]) for (let ms = 5_000; ms <= d; ms += 5_000) {
    const now = night(ms, d), end = pathEnd(now), birds = birdsAt(now);
    for (const side of [-1, 1]) assert.ok(birds.some(b => b.carries && Math.abs(b.place.at[0] - side * end) < 2.2), `side ${side} at ${ms} of ${d}: end ${end}`);
  }
});

test('the flock grows, and birds fly without jumps', () => {
  const first = birdsAt(night(0)).length, last = birdsAt(night(300_000, 300_000, { finaleMs: 9_000, ambientMs: 309_000 })).length;
  assert.ok(first >= 8 && last >= SLOTS.length && last <= MOST_BIRDS, `${first} ${last}`);
  let before = new Map<string, readonly number[]>();
  for (let ms = 40_000; ms < 52_000; ms += 20) {
    const now = new Map(birdsAt(night(ms)).map(b => [b.id, b.place.at]));
    for (const [id, p] of now) { const q = before.get(id); if (q) assert.ok(Math.hypot(p[0]! - q[0]!, p[1]! - q[1]!, p[2]! - q[2]!) < 0.6, `${id} at ${ms}`); }
    before = now;
  }
});

test('all of them flap, each in its own rhythm, and slowly enough for sensitive eyes', () => {
  const birds = birdsAt(night(200_000)), later = birdsAt(night(200_250));
  assert.ok(new Set(birds.map(b => b.beat.toFixed(3))).size > birds.length * 0.9);
  for (const b of birds) { const l = later.find(x => x.id === b.id); if (l) assert.notEqual(l.beat, b.beat); }
  assert.ok(BEATS.fastest <= 0.9, 'near and far wing both pass a place twice per beat');
});

test('more and more circle the moon', () => {
  const count = (ms: number, more: Partial<NightState> = {}) => circlingAt(night(ms, 300_000, more)).length;
  assert.ok(count(0) >= 3 && count(150_000) > count(0) && count(299_000) > count(150_000) + 8 && count(299_000) <= MOST_CIRCLING);
});

test('with reduced motion nobody is under way: every bird is in its place', () => {
  for (const b of birdsAt(night(100_000, 300_000, { calm: true }))) assert.ok(b.carries);
});
