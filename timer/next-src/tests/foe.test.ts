import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foeAt } from '../src/ui/foe.ts';

test('the health bar is the time that is left', () => {
  assert.equal(foeAt(0, 60, false).left, 1);
  assert.equal(foeAt(45, 60, false).left, 0.25);
  assert.equal(foeAt(60, 60, true).left, 0);
  assert.equal(foeAt(61, 60, true).left, 0);
});
test('a tenth counts until all of it is gone, and nothing is left only at zero', () => {
  for (const seconds of [60, 300, 3_600]) for (let s = 0; s <= seconds; s++) {
    const { parts } = foeAt(s, seconds, s === seconds);
    assert.equal(parts, 10 - Math.floor(s * 10 / seconds), `${s} of ${seconds}`);
    assert.equal(parts === 0, s === seconds);
  }
});
test('one hit, two hits, and the last one', () => {
  assert.deepEqual([0, 1, 2, 299].map(s => foeAt(s, 300, false).label), ['hits', 'hit', 'hits', 'hits']);
  assert.equal(foeAt(300, 300, true).label, 'final hit!');
});
