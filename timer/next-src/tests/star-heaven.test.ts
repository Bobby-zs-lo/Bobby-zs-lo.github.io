import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BRIGHT_EVERY_MS, brightAt, brightSpots, createStars, FIRST_STARS, FLIGHT_MS, isFree, lightShare, MOST_SPARKS, sparksAt, STARS } from '../src/star/heaven.ts';
import { lifeOf, type LifeState } from '../src/star/life.ts';
import { RINGS, ringOn } from '../src/star/views.ts';

const life = (elapsedMs: number, durationMs = 300_000, more: Partial<LifeState> = {}) => lifeOf({ started: true, elapsedMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, progress: elapsedMs / durationMs, ambientMs: elapsedMs, tall: true, ...more });
const PHONE = ringOn(390 / 844);

test('every second one spark leaves the star', () => {
  for (const d of [60_000, 300_000, 5_400_000]) for (let s = 12; s < 40; s++) {
    const now = sparksAt(life(s * 1_000 + 40, d), PHONE, 390 / 844), before = sparksAt(life(s * 1_000 - 40, d), PHONE, 390 / 844);
    assert.equal(now.filter(p => p.t < 0.01).length, 1, `second ${s}`);
    assert.ok(now.length <= MOST_SPARKS && Math.abs(now.length - before.length) <= 1);
  }
  assert.equal(sparksAt(life(0, 300_000, { started: false }), PHONE, 0.46).length, 0);
});

test('a spark flies without a jump and ends on a star that lights up just then', () => {
  const d = 300_000, stars = createStars(true);
  for (const s of [20, 111, 250]) {
    let before: readonly [number, number] | null = null;
    for (let ms = s * 1_000 + 10; ms < s * 1_000 + FLIGHT_MS - 10; ms += 16) {
      const spark = sparksAt(life(ms, d), PHONE, 390 / 844).find(p => p.second === s)!;
      if (before) assert.ok(Math.hypot(spark.x - before[0], spark.y - before[1]) < 0.02, `second ${s} at ${ms}`);
      before = [spark.x, spark.y];
    }
    const spark = sparksAt(life(s * 1_000 + FLIGHT_MS - 1, d), PHONE, 390 / 844).find(p => p.second === s)!, { star } = spark;
    assert.ok(Math.abs(spark.x - stars.at[star * 2]!) < 0.01 && Math.abs(spark.y - stars.at[star * 2 + 1]!) < 0.01);
    assert.ok(Math.abs(lightShare(star) * d - (s * 1_000 + FLIGHT_MS)) < 200);
  }
});

test('the sky starts almost empty and ends full', () => {
  assert.ok(FIRST_STARS < STARS / 20);
  assert.equal(lightShare(0), 0); assert.ok(lightShare(STARS - 1) <= 1);
  for (const tall of [true, false]) { const { at } = createStars(tall); assert.equal(at.length, STARS * 2); assert.ok(at.every(v => Math.abs(v) <= 1)); }
});

test('every ten seconds one more bright star opens, stays, and hides behind nothing', () => {
  for (const d of [60_000, 300_000, 5_400_000]) for (const tall of [true, false]) {
    const count = Math.ceil(d / BRIGHT_EVERY_MS), spots = brightSpots(d, tall);
    assert.equal(spots.length, count);
    for (const { x, y, size } of spots) { assert.ok(isFree(tall, x, y), `${x} ${y}`); assert.ok(size > 0); }
    assert.equal(brightAt(3, life(29_990, d, { tall })), 0); assert.equal(brightAt(3, life(32_500, d, { tall })), 1);
  }
  assert.ok(!isFree(true, 0, 0.8) && !isFree(false, -0.7, 0.6), 'not behind the clock');
  assert.ok(!isFree(true, RINGS[0]![1][0]!, RINGS[0]![1][1]!), 'not behind the star');
});

test('with reduced motion nothing flies: the stars are simply there', () => {
  assert.equal(sparksAt(life(100_000, 300_000, { calm: true }), PHONE, 0.46).length, 0);
  assert.equal(brightAt(3, life(30_001, 300_000, { calm: true })), 1);
});
