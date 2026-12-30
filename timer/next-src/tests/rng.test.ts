import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, randomAt } from '../src/core/rng.ts';

test('the same seed always gives the same numbers', () => {
  const a = createRng(7), b = createRng(7);
  for (let i = 0; i < 100; i++) assert.equal(a.next(), b.next());
});

test('the numbers never change between versions, or every castle would look different', () => {
  const rng = createRng(1);
  assert.deepEqual([rng.next(), rng.next(), rng.next()], [0.6270739405881613, 0.002735721180215478, 0.5274470399599522]);
});

test('different seeds give different numbers', () => {
  assert.notEqual(createRng(1).next(), createRng(2).next());
});

test('any number in the row can be asked for directly, without the ones before it', () => {
  const rng = createRng(42);
  const row = Array.from({ length: 50 }, () => rng.next());
  assert.equal(randomAt(42, 49), row[49]);
  assert.equal(randomAt(42, 0), row[0]);
});

test('numbers stay in 0..1 and are spread evenly', () => {
  const buckets = new Array<number>(10).fill(0);
  for (let i = 0; i < 20_000; i++) {
    const v = randomAt(3, i);
    assert.ok(v >= 0 && v < 1);
    const k = Math.floor(v * 10);
    buckets[k] = (buckets[k] ?? 0) + 1;
  }
  for (const n of buckets) assert.ok(n > 1800 && n < 2200, `bucket holds ${n}`);
});

test('range and pick stay inside what they were given', () => {
  const rng = createRng(5);
  for (let i = 0; i < 500; i++) {
    const v = rng.range(-2, 3);
    assert.ok(v >= -2 && v < 3);
    assert.ok(['a', 'b', 'c'].includes(rng.pick(['a', 'b', 'c'])));
  }
  assert.throws(() => rng.pick([]), RangeError);
});
