import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, startQuality, stepQuality } from '../src/render/quality.ts';

const run = (frameMs: number, seconds: number, from = startQuality()) => {
  let q = from;
  for (let t = 0; t < seconds * 1000; t += frameMs) q = stepQuality(q, frameMs);
  return q;
};

test('each level asks for less than the one before', () => {
  for (let i = 1; i < LEVELS.length; i++) {
    const a = LEVELS[i - 1]!, b = LEVELS[i]!;
    assert.ok(b.pixels <= a.pixels && b.shadow <= a.shadow && b.shadowEvery >= a.shadowEvery);
    assert.notDeepEqual(a, b);
  }
});

test('a fast device keeps the best picture', () => assert.equal(run(16.7, 60).level, 0));

test('a slow device steps down until it is smooth, first in resolution and then in shadows', () => {
  assert.equal(run(40, 2.5).level, 1);
  let q = startQuality();
  for (let t = 0; t < 120_000;) { const ms = 60 - q.level * 7; q = stepQuality(q, ms); t += ms; }      // less detail helps this one, but never enough
  assert.equal(q.level, LEVELS.length - 1);
  assert.ok(LEVELS[1]!.pixels < LEVELS[0]!.pixels);
  assert.equal(LEVELS[1]!.shadow, LEVELS[0]!.shadow);
});

test('a phone that only allows 30 pictures per second keeps its good picture', () => {
  let q = startQuality(), low = 0, frames = 0;
  for (let t = 0; t < 1_800_000; t += 33.3) { q = stepQuality(q, 33.3); frames++; if (q.level > 0) low++; }
  assert.ok(low / frames < 0.02, `${(low / frames * 100).toFixed(1)}% of the time with less detail`);
  assert.equal(run(16.7, 60, run(33.3, 60)).level, 0, 'and still has it when the battery saver ends');
});

test('one long pause does not lower the quality', () => {
  let q = run(16.7, 10);
  q = stepQuality(q, 4_000);
  q = run(16.7, 5, q);
  assert.equal(q.level, 0);
});

test('it steps back up after a long smooth spell, but not to a level that failed before', () => {
  const failedAtTheTop = run(40, 2.5);
  assert.equal(failedAtTheTop.level, 1);
  const up = run(8, 200, { ...failedAtTheTop, level: 3 });
  assert.equal(up.level, 1);
});
