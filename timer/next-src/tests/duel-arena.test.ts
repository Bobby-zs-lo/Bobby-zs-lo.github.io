import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRIFTING, driftAt, pillarNow, PILLARS, slabs } from '../src/duel/arena.ts';

test('the floor is firm where the fighter stands and lands, and breaks elsewhere, a little more all the time', () => {
  const all = slabs();
  assert.ok(all.length > 250 && all.length < 900, `${all.length} stones`);
  assert.ok(all.filter(s => Math.hypot(s.middle[0], s.middle[2] - 11) < 2.6).every(s => s.breaksAt > 1));
  const loose = (p: number): number => all.filter(s => s.breaksAt <= p).length;
  for (let k = 1; k <= 10; k++) assert.ok(loose(k / 10) > loose((k - 1) / 10), `nothing breaks in tenth ${k}`);
});

test('pillars fall one after another and never stand up again', () => {
  const fallen = (p: number): number => Array.from({ length: PILLARS }, (_, k) => pillarNow(k, p).fallen).reduce((a, b) => a + b, 0);
  assert.equal(fallen(0), 0);
  for (let k = 1; k <= 200; k++) assert.ok(fallen(k / 200) >= fallen((k - 1) / 200) - 1e-9);
  assert.ok(fallen(1) >= PILLARS - 2 && fallen(1) < PILLARS);
});

test('more and more pieces hang in the storm', () => {
  const there = (p: number): number => Array.from({ length: DRIFTING }, (_, k) => driftAt(k, p, 0)).filter(d => d.size > 0).length;
  assert.ok(there(0) >= 20 && there(0.5) > there(0) && there(1) === DRIFTING);
});
