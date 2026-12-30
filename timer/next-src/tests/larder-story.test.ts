import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BITE_SPOTS, CHAPTERS, FOODS, IN_BOX, MEALS, bedtimeAt, bedtimeOf, chewAt, eatenAt, hopAt, KIN, leftIn, marksFor, mealAt } from '../src/larder/story.ts';

const clockAt = (elapsedMs: number, durationMs: number) => ({ elapsedMs, durationMs, settleMs: 0, stoodAtMs: 0 });
const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
/** Foods eaten so far, counted with the part of the present one. */
const eaten = (ms: number, d: number) => mealAt(ms, d).index + eatenAt(ms, d);

test('ten chapters, one per tenth, each with a food of its own', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  assert.equal(new Set(FOODS).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
  assert.equal(MEALS, FOODS.length * IN_BOX);
});

test('a box is empty exactly when its chapter ends, and full until it begins', () => {
  for (const d of LENGTHS) for (let box = 0; box < 10; box++) {
    if (box > 0) assert.equal(leftIn(box, box * d / 10 - 1, d, true), 3, `box ${box} is still full`);
    assert.equal(leftIn(box, box * d / 10, d, true), 2, 'the first food is taken at once');
    assert.equal(leftIn(box, (box + 1) * d / 10, d, true), 0, `box ${box} is empty`);
  }
  assert.equal(leftIn(0, 0, 60_000, false), 3, 'nobody eats before the start');
});

test('there is a new bite mark in every ten seconds, at every length', () => {
  for (const d of LENGTHS) for (let ms = 10_000; ms < d; ms += 10_000) {
    assert.ok(eaten(ms, d) > eaten(ms - 10_000, d) + 1e-6, `${d / 60_000} minutes, second ${ms / 1_000}`);
  }
});

test('on short timers there is a new bite mark on every second', () => {
  for (const d of [60_000, 300_000]) for (let ms = 1_000; ms < d; ms += 1_000) assert.ok(eaten(ms, d) > eaten(ms - 1_000, d), `second ${ms / 1_000}`);
});

test('bite marks come on full seconds only, and never before the food is in the paws', () => {
  for (const d of LENGTHS) {
    let before = eatenAt(0, d), meal = 0;
    for (let ms = 0; ms < Math.min(d, 400_000); ms += 50) {
      const now = eatenAt(ms, d), { index } = mealAt(ms, d);
      if (index === meal && now !== before) assert.equal(ms % 1_000, 0, `at ${ms}`);
      if (hopAt(clockAt(ms, d)) < 1) assert.equal(now, 0, `eaten in the air at ${ms}`);
      before = now; meal = index;
    }
  }
});

test('a food is never bitten more often than there are places for a bite', () => {
  for (const d of LENGTHS) { const marks = marksFor(d / MEALS); assert.ok(marks >= 2 && marks <= BITE_SPOTS, `${marks}`); }
});

test('every little one goes to bed once its box is empty, before the next chapter', () => {
  assert.equal(KIN.length, 9);
  for (const d of LENGTHS) KIN.forEach((_, k) => {
    const { from, lasts } = bedtimeOf(k, d);
    assert.equal(from, (k + 1) * d / 10);
    assert.ok(from + lasts <= (k + 2) * d / 10);
    assert.ok(bedtimeAt(k, clockAt(from - 1, d)) < 0 && bedtimeAt(k, clockAt(from + lasts, d)) >= 1);
    assert.ok(lasts <= 12_000, 'it takes seconds, also in an hour');
  });
});

test('chewing: the head is down on the full second and up in between', () => {
  assert.equal(chewAt(5_000), 1);
  assert.equal(chewAt(5_500), 0);
  for (let ms = 0; ms < 3_000; ms += 10) assert.ok(Math.abs(chewAt(ms) - chewAt(ms + 10)) < 0.15);
});
