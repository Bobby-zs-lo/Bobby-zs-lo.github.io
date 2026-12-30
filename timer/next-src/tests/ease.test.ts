import { test } from 'node:test';
import assert from 'node:assert/strict';
import { glide, part, smoothstep } from '../src/core/ease.ts';

test('every curve starts at 0, ends at 1 and never goes back', () => {
  for (const curve of [glide, smoothstep, part]) {
    assert.equal(curve(100, 300, 0), 0); assert.equal(curve(100, 300, 100), 0); assert.equal(curve(100, 300, 300), 1); assert.equal(curve(100, 300, 900), 1);
    let before = 0;
    for (let x = 100; x <= 300; x++) { const now = curve(100, 300, x); assert.ok(now >= before); before = now; }
  }
});

test('a glide keeps an even pace in the middle, slower than the peak of a smooth step', () => {
  const pace = (curve: typeof glide, x: number) => curve(0, 1, x + 0.01) - curve(0, 1, x - 0.01);
  for (let x = 0.25; x < 0.76; x += 0.05) assert.ok(Math.abs(pace(glide, x) - 0.025) < 1e-9);
  assert.ok(pace(glide, 0.5) < 0.85 * pace(smoothstep, 0.5));
});
