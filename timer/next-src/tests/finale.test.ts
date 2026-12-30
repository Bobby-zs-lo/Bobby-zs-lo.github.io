import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BURST_MS, burstsAt } from '../src/castle/finale.ts';

test('at most three bursts start in any second', () => {
  const starts = new Set<number>();
  for (let t = 0; t < 60_000; t += 20) for (const b of burstsAt(t, 0.46)) starts.add(b.startMs);
  const list = [...starts].sort((a, b) => a - b);
  for (const s of list) assert.ok(list.filter(x => x >= s && x < s + 1000).length <= 3);
  assert.ok(list.length > 20);
});

test('a burst grows, fades and ends', () => {
  const [first] = burstsAt(10, 0.46);
  assert.ok(first && first.age < 0.02);
  assert.ok(burstsAt(BURST_MS / 2, 0.46)[0]!.age > 0.45);
  assert.equal(burstsAt(BURST_MS + 5, 0.46).some(b => b.startMs === first.startMs), false);
});

test('the show goes on calmly for as long as the screen stays open', () => {
  assert.ok(burstsAt(600_000, 1.4).length <= 2);
  let seen = 0;
  for (let t = 600_000; t < 610_000; t += 100) seen += burstsAt(t, 1.4).length;
  assert.ok(seen > 20);
});

test('there are never more bursts at once than the picture can draw', () => {
  for (let t = 0; t < 40_000; t += 40) assert.ok(burstsAt(t, 2).length <= 5);
});
