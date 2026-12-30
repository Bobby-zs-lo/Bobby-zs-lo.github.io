import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bloomAt, FALL, fallShare, greenAt, grownAt, leafOn, LEAVES, petalShare, snowAt } from '../src/star/tree.ts';
import { lifeOf, type LifeState } from '../src/star/life.ts';

const life = (progress: number, more: Partial<LifeState> = {}, durationMs = 300_000) => lifeOf({ started: true, elapsedMs: progress * durationMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, progress, ambientMs: progress * durationMs, tall: true, ...more });

test('the tree grows from a sapling and never shrinks', () => {
  const small = grownAt(life(0)), big = grownAt(life(1));
  assert.ok(small.size < 0.5 * big.size && small.thick < 0.3 * big.thick && small.depth === 3 && big.depth === 6);
  let before = small;
  for (let k = 1; k <= 500; k++) { const now = grownAt(life(k / 500)); assert.ok(now.size >= before.size && now.thick >= before.thick && now.depth >= before.depth); before = now; }
});

test('it blossoms in the fourth chapter, is green in the sixth, and bare before the last', () => {
  assert.ok(bloomAt(life(0.2)) === 0 && bloomAt(life(0.36)) === 1);
  assert.ok(greenAt(life(0.55)) === 1 && bloomAt(life(0.55)) === 1, 'the petals fall one by one, not all at once');
  assert.equal([...Array(LEAVES).keys()].filter(k => leafOn(k, 0.6)).length, LEAVES);
  assert.equal([...Array(LEAVES).keys()].filter(k => leafOn(k, 0.9)).length, 0);
  assert.ok(petalShare(0) > 0.38 && petalShare(LEAVES - 1) < 0.52);
});

test('from the seventh chapter on a leaf falls in every second, on every timer up to 90 minutes', () => {
  for (const minutes of [1, 5, 30, 60, 90]) {
    const d = minutes * 60_000, falls = Array.from({ length: LEAVES }, (_, k) => fallShare(k) * d);
    for (let s = Math.ceil(FALL.from * d / 1_000); s < Math.floor(FALL.to * d / 1_000) - 1; s++) assert.ok(falls.some(ms => ms >= s * 1_000 && ms < (s + 1) * 1_000), `second ${s} of ${minutes} min`);
  }
  assert.equal(FALL.from, 0.6);
});

test('snow comes when the leaves are gone, and melts after zero', () => {
  assert.equal(snowAt(life(FALL.to - 0.04)), 0);
  assert.equal(snowAt(life(0.95)), 1);
  assert.equal(snowAt(life(1, { finaleMs: 12_000 })), 0);
  assert.equal(bloomAt(life(1, { finaleMs: 12_000 })), 1, 'and the tree blossoms again');
  assert.ok(bloomAt(life(1, { finaleMs: 1_500 })) === 0);
});
