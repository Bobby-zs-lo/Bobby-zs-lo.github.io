import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCrew, type CrewState } from '../src/castle/people.ts';
import { castlePlan } from '../src/castle/plan.ts';
import { groundY } from '../src/castle/ground.ts';

const plan = castlePlan();
const crew = createCrew(plan);
const DURATION = 300_000;
const at = (elapsedMs: number, change: Partial<CrewState> = {}): CrewState =>
  ({ phase: 'working', progress: elapsedMs / DURATION, elapsedMs, durationMs: DURATION, ambientMs: elapsedMs, finaleMs: 0, calm: false, ...change });

test('eight builders work, and ten celebrate', () => {
  assert.equal(crew(at(50_000)).length, 8);
  assert.equal(crew(at(DURATION, { phase: 'finale', progress: 1, finaleMs: 5_000 })).length, 10);
});

test('nobody stands in the air or inside the castle', () => {
  for (let t = 2_000; t < DURATION * 0.98; t += 1_370) {
    for (const m of crew(at(t))) {
      if (m.jumping) continue;
      const [x, y, z] = m.at;
      const below = plan.stones.filter(s => s.birth * DURATION < t - 400 && Math.abs(s.at[0] - x) < 0.4 && Math.abs(s.at[2] - z) < 0.4 && s.kind === 'stone')
        .reduce((top, s) => Math.max(top, s.at[1] + s.size[1] / 2), Math.max(groundY(x, z), 0));
      assert.ok(Math.abs(y - below) < 0.5, `${m.cloth} ${m.role} stands at ${y.toFixed(2)} above ${below.toFixed(2)}, ${x.toFixed(1)},${z.toFixed(1)} at ${t}`);
    }
  }
});

test('builders move smoothly, also when a chapter changes or the castle is finished', () => {
  let last = crew(at(0));
  for (let t = 16; t <= DURATION; t += 16) {
    const now = crew(at(t));
    last.forEach((m, i) => {
      const n = now[i]!;
      assert.equal(n.cloth, m.cloth);
      const d = Math.hypot(n.at[0] - m.at[0], n.at[1] - m.at[1], n.at[2] - m.at[2]);
      assert.ok(d < 0.32, `${m.cloth} ${i} jumps ${d.toFixed(2)} at ${t}`);
    });
    last = now;
  }
});

test('the carriers bring stone in and come back with empty paws', () => {
  const roles = new Set<string>();
  for (let t = 5_000; t < 40_000; t += 100) roles.add(crew(at(t))[2]!.role);
  assert.deepEqual([...roles].sort(), ['carry', 'walk']);
});

test('when the timer is paused the work stops, but everybody stays alive', () => {
  const a = crew(at(60_000, { phase: 'paused' })), b = crew(at(60_000, { phase: 'paused', ambientMs: 63_000 }));
  assert.deepEqual(a.map(m => m.at), b.map(m => m.at));
  assert.ok(a.every(m => m.role !== 'hammer' && m.role !== 'lay'));
});

test('with reduced motion the carriers stand still and nobody jumps', () => {
  for (let t = 1_000; t < DURATION; t += 3_000) {
    const a = crew(at(t, { calm: true })), b = crew(at(t + 200, { calm: true }));
    assert.ok(a.every(m => !m.jumping));
    assert.deepEqual(a[2]!.at, b[2]!.at);
  }
});
