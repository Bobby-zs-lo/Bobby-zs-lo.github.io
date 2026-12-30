import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARM, CRANE, CYCLE_MS, TOWER_TOP, createCrane } from '../src/castle/crane.ts';
import { BUILT_AT, castlePlan } from '../src/castle/plan.ts';

const plan = castlePlan();
const crane = createCrane(plan);
const LENGTHS = [60_000, 300_000, 3_600_000];

test('the crane moves smoothly at any timer length', () => {
  for (const duration of LENGTHS) {
    let last = crane(0, duration, 0);
    const end = Math.min(duration * BUILT_AT, 200_000);
    for (let t = 16; t < end; t += 16) {
      const now = crane(t, duration, 0);
      assert.ok(Math.abs(now.azimuth - last.azimuth) < 0.03, `turns ${now.azimuth - last.azimuth} at ${t}`);
      assert.ok(Math.abs(now.reach - last.reach) < 0.15, `trolley jumps at ${t}`);
      assert.ok(Math.abs(now.hookY - last.hookY) < 0.2, `hook jumps at ${t}`);
      last = now;
    }
  }
});

test('the trolley stays on the arm and the hook below it', () => {
  for (let t = 0; t < 300_000 * BUILT_AT; t += 50) {
    const c = crane(t, 300_000, 0);
    assert.ok(c.reach >= 1.5 && c.reach <= ARM);
    assert.ok(c.hookY > 0.5 && c.hookY < TOWER_TOP);
  }
});

test('every round it puts one real stone in place, at the moment that stone lands', () => {
  let exact = 0, rounds = 0;
  for (let k = 0; (k + 0.5) * CYCLE_MS < 300_000 * BUILT_AT; k++) {
    const at = (k + 0.5) * CYCLE_MS;
    const c = crane(at - 1, 300_000, 0);
    rounds++;
    assert.equal(c.loaded, true);
    assert.equal(crane(at + 1, 300_000, 0).loaded, false);
    const x = CRANE[0] + Math.sin(c.azimuth) * c.reach, z = CRANE[1] + Math.cos(c.azimuth) * c.reach;
    const stone = plan.stones.find(s => Math.hypot(s.at[0] - x, s.at[2] - z) < 0.05 && Math.abs(s.birth * 300_000 - at) < 6_000);
    if (stone) exact++;
  }
  assert.ok(exact / rounds > 0.9, `${exact} of ${rounds}`);
});

test('when the last stone is down, balloons lift the crane out of the picture', () => {
  assert.equal(crane(100_000, 300_000, 0).lift, 0);
  const built = 300_000 * BUILT_AT;
  assert.ok(crane(built + 800, 300_000, 0).balloons > 0.9);
  assert.ok(crane(300_000, 300_000, 5_000).lift > 15);
  assert.equal(crane(300_000, 300_000, 9_000).gone, true);
});
