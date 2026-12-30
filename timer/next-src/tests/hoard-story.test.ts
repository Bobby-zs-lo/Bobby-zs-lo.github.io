import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GEMS, coinsLeft, heapCoins, heapFor, heapHeight, lootFor, lootHeight } from '../src/hoard/heap.ts';
import { BURST_MS, GOLD_UNTIL_MS, goldAfter, goldBack, shipGone, treasureBack, wakeAt } from '../src/hoard/finale.ts';
import { CHAPTERS, TREASURES, breathAt, eyeAt, goldLeft, heistAt, panesAt } from '../src/hoard/story.ts';

const LENGTHS = [60_000, 300_000, 3_600_000, 5_400_000];
const steps = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);

test('ten chapters, one per tenth, each with a name of its own', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
});

test('the gold only ever gets less, and the dragon only ever sinks', () => {
  let before = heapFor(goldLeft(0));
  for (const p of steps(400).slice(1)) {
    const now = heapFor(goldLeft(p));
    assert.ok(now.height < before.height && now.radius < before.radius, `at ${p}`);
    before = now;
  }
  assert.ok(before.height > 0.2 && before.radius > 2, 'some gold is left for the finale');
});

test('the heap is as in the approved drawing', () => {
  const heap = heapFor(1);
  assert.equal(heapHeight(0, 0, heap), 3.9);
  assert.equal(heapHeight(6.6, 0, heap), 0);
  assert.ok(Math.abs(heapHeight(4.875, 0, heap) - 3.9 * (0.25 / 0.55) ** 0.92) < 1e-9);
});

test('each treasure is stolen within its own chapter, at every length', () => {
  for (const d of LENGTHS) TREASURES.forEach((t, k) => {
    const from = CHAPTERS[k + 1]!.start * d, until = CHAPTERS[k + 2]!.start * d;
    assert.ok(heistAt(k, from, d) <= 0, `${t.kind} waits for its chapter`);
    assert.ok(heistAt(k, until, d) >= 1, `${t.kind} is on board before the next chapter`);
  });
});

test('a theft takes seconds, also in an hour', () => {
  let ms = 0;
  while (heistAt(0, 360_000 + ms, 3_600_000) < 1) ms += 100;
  assert.ok(ms < 15_000);
});

test('the panes burn one after the other, all of them at zero', () => {
  assert.equal(panesAt(0), 0);
  assert.equal(panesAt(1), 10);
  assert.equal(Math.floor(panesAt(0.35)), 3);
});

test('the eye opens in the last chapter only, half before zero and wide after it', () => {
  for (const d of LENGTHS) {
    assert.equal(eyeAt(0.89, 0.89 * d, d, 0), 0);
    assert.ok(eyeAt(0.96, 0.96 * d + 900, d, 0) <= 0.5);
    assert.equal(eyeAt(1, d, d, 2_000), 1);
  }
  assert.ok(steps(50).some(t => eyeAt(0.95, 285_000 + t * 5_000, 300_000, 0) > 0.45));
});

test('breathing is smooth and never leaves 0 to 1', () => {
  for (let t = 0; t < 30_000; t += 40) {
    assert.ok(breathAt(t) >= 0 && breathAt(t) <= 1);
    assert.ok(Math.abs(breathAt(t) - breathAt(t + 40)) < 0.04);
  }
});

test('coins and gems leave one by one', () => {
  const coins = heapCoins(3_000);
  const left = (p: number) => coins.filter(c => c.rank < coinsLeft(goldLeft(p))).length;
  let before = left(0);
  assert.equal(before, 3_000);
  for (let s = 1; s <= 360; s++) { const now = left(s / 360); assert.ok(now < before || s < 3, `10 seconds of an hour, step ${s}`); before = now; }
  assert.ok(coins.every(c => Math.hypot(...c.at) <= 1.31));
  GEMS.forEach((g, i) => assert.ok(g.gone > (GEMS[i - 1]?.gone ?? 0) && g.gone < 1));
});

test('the loot on board grows', () => {
  let before = -1;
  for (const p of steps(50)) { const { high } = lootFor(p); assert.ok(high > before); before = high; }
  assert.ok(lootHeight(0.2, 0, 1) > 1.3 && lootHeight(9, 0, 1) === lootFor(1).foot);
});

test('after zero the dragon wakes behind the burst, rises, and everything comes home', () => {
  assert.ok(wakeAt(BURST_MS - 1).asleep && !wakeAt(BURST_MS).asleep);
  assert.equal(wakeAt(BURST_MS).rise, 0);
  assert.equal(wakeAt(20_000).rise, 1);
  assert.equal(wakeAt(20_000).wings, 1);
  assert.equal(goldBack(0), 0);
  assert.equal(goldBack(GOLD_UNTIL_MS), 1);
  assert.ok(goldAfter(GOLD_UNTIL_MS) > goldAfter(0));
  TREASURES.forEach((_, k) => { assert.equal(treasureBack(k, 0), 0); assert.equal(treasureBack(k, 14_000), 1); });
  assert.equal(shipGone(14_000), 0, 'the ship waits until all is unloaded');
});

test('fire needs an open mouth, and comes far less often than three times a second', () => {
  let starts = 0, burning = false;
  for (let ms = 0; ms < 60_000; ms += 16) {
    const { fire, mouth } = wakeAt(ms);
    assert.ok(fire >= 0 && fire <= 1 && mouth >= 0 && mouth <= 1);
    if (fire > 0.05) assert.ok(mouth > 0.5, `fire through a closed mouth at ${ms}`);
    if (fire > 0.05 !== burning) { burning = !burning; if (burning) starts++; }
  }
  assert.ok(starts >= 6 && starts <= 8, String(starts));
});

test('nothing in the finale jumps', () => {
  let before = wakeAt(BURST_MS);
  for (let ms = BURST_MS + 16; ms < 40_000; ms += 16) {
    const now = wakeAt(ms);
    for (const key of ['rise', 'wings', 'mouth', 'fire'] as const) assert.ok(Math.abs(now[key] - before[key]) < 0.12, `${key} at ${ms}: ${before[key]} to ${now[key]}`);
    before = now;
  }
});
