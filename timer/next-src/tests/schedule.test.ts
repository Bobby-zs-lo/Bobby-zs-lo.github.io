import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSchedule, BUILD_UP_MS } from '../src/core/schedule.ts';
import { Countdown, clockText } from '../src/core/clock.ts';

const EVERY_LENGTH = Array.from({ length: 60 }, (_, i) => (i + 1) * 60_000);

test('one beat per second, at every length from 1 to 60 minutes', () => {
  for (const ms of EVERY_LENGTH) {
    const s = createSchedule(ms);
    assert.equal(s.beats, ms / 1000);
    for (let second = 0; second <= s.beats; second++) {
      assert.equal(s.beatAt(second * 1000), second);
      if (second < s.beats) assert.equal(s.beatAt(second * 1000 + 999), second);
    }
  }
});

test('a beat falls exactly when the clock face changes', () => {
  let at = 0;
  const c = new Countdown(60_000, { now: () => at });
  const s = createSchedule(60_000);
  c.start();
  for (at = 0; at <= 60_000; at += 1) {
    const [minutes, seconds] = clockText(c.remaining()).split(':').map(Number);
    assert.equal(minutes! * 60 + seconds!, 60 - s.beatAt(c.elapsed()), `at ${at} ms`);
  }
});

test('beats stay inside the timer', () => {
  const s = createSchedule(60_000);
  assert.equal(s.beatAt(-50), 0);
  assert.equal(s.beatAt(70_000), 60);
});

test('ten chapters, one per tenth of the timer, at every length', () => {
  for (const ms of EVERY_LENGTH) {
    const s = createSchedule(ms);
    assert.equal(s.chapterCount, 10);
    for (let k = 0; k < 10; k++) {
      assert.equal(s.chapterAt((ms / 10 * k) / ms), k, `start of chapter ${k + 1} at ${ms} ms`);
      assert.equal(s.chapterAt((ms / 10 * (k + 1) - 1) / ms), k, `end of chapter ${k + 1} at ${ms} ms`);
    }
    assert.equal(s.chapterAt(1), 9);
  }
});

test('a world can bring its own chapter starts', () => {
  const s = createSchedule(60_000, { chapterStarts: [0, 0.25, 0.9] });
  assert.equal(s.chapterCount, 3);
  assert.deepEqual([0, 0.24, 0.25, 0.89, 0.9, 1].map(p => s.chapterAt(p)), [0, 0, 1, 1, 2, 2]);
  assert.equal(s.chapterAt(-1), 0);
});

test('chapter starts that make no sense are refused', () => {
  for (const chapterStarts of [[], [0.1, 0.5], [0, 0.5, 0.5], [0, 0.6, 0.4], [0, 1], [0, NaN]]) {
    assert.throws(() => createSchedule(60_000, { chapterStarts }), RangeError, String(chapterStarts));
  }
});

test('changing the list afterwards does not change the schedule', () => {
  const starts = [0, 0.5];
  const s = createSchedule(60_000, { chapterStarts: starts });
  starts[1] = 0.1;
  assert.equal(s.chapterAt(0.3), 0);
});

test('the build-up is the last 10 seconds, and ends at zero', () => {
  assert.equal(BUILD_UP_MS, 10_000);
  for (const ms of EVERY_LENGTH) {
    const s = createSchedule(ms);
    assert.equal(s.isBuildUp(ms - 10_001), false);
    assert.equal(s.isBuildUp(ms - 10_000), true);
    assert.equal(s.isBuildUp(ms - 1), true);
    assert.equal(s.isBuildUp(ms), false);
  }
});

test('a length that makes no sense is refused, also one that is not in whole seconds', () => {
  for (const bad of [0, -1, NaN, Infinity, 90_500]) assert.throws(() => createSchedule(bad), RangeError);
});
