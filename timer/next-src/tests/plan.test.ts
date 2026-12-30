import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILT_AT, castlePlan, type Stone } from '../src/castle/plan.ts';
import { visibleAreas } from '../src/castle/visible.ts';
import { createSchedule } from '../src/core/schedule.ts';

const plan = castlePlan();
const HOUR_S = 3600;

test('the castle is identical on every call', () => {
  assert.deepEqual(castlePlan(), plan);
});

test('stones come in building order and all land before the build ends', () => {
  assert.ok(plan.stones.length > 3700 && plan.stones.length < 4100, `${plan.stones.length} stones`);
  plan.stones.forEach((s, i) => {
    assert.ok(s.birth > (plan.stones[i - 1]?.birth ?? 0), `stone ${i} is out of order`);
    assert.ok(s.birth < BUILT_AT);
  });
});

test('in a 60-minute timer something new lands at least every five seconds', () => {
  const times = [0, ...plan.stones.map(s => s.birth), ...plan.lamps.map(l => l.birth), 1].map(b => b * HOUR_S);
  const waits = times.slice(1).map((t, i) => t - times[i]!);
  assert.ok(Math.max(...waits) < 5, `longest wait ${Math.max(...waits).toFixed(1)} s`);
});

test('every 10 seconds of a 60-minute timer add about the same amount to the picture', () => {
  const areas = visibleAreas(plan.stones), steps = Array.from({ length: 354 }, () => 0);
  plan.stones.forEach((s, i) => { const k = Math.floor(s.birth * HOUR_S / 10); if (k < steps.length) steps[k]! += areas[i]!; });
  const middle = steps.toSorted((a, b) => a - b)[177]!;
  assert.ok(Math.min(...steps) > middle * 0.4, `least ${Math.min(...steps).toFixed(2)}, middle ${middle.toFixed(2)}`);
});

test('ten named chapters, none longer than a quarter or shorter than 3% of the timer', () => {
  assert.equal(plan.chapters.length, 10);
  assert.equal(new Set(plan.chapters.map(c => c.name)).size, 10);
  plan.chapters.forEach((c, k) => {
    const part = (plan.chapters[k + 1]?.start ?? 1) - c.start;
    assert.ok(part >= 0.03 && part <= 0.25, `${c.name} takes ${(part * 100).toFixed(1)}%`);
  });
  const schedule = createSchedule(300_000, { chapterStarts: plan.chapters.map(c => c.start) });
  assert.equal(plan.chapters[schedule.chapterAt(0.18)]?.name, 'Side walls');       // as in the approved drawing
  assert.equal(plan.chapters[schedule.chapterAt(0.65)]?.name, 'The high keep');
  assert.equal(plan.chapters[schedule.chapterAt(0.915)]?.name, 'Roofs');
});

test('every stone rests on, or is fixed to, something that is already there', () => {
  const cell = (v: number) => Math.floor(v);
  const placed = new Map<string, Stone[]>();
  const reach = (s: Stone) => Math.hypot(s.size[0], s.size[2]) / 2;
  const floating: string[] = [];
  for (const s of plan.stones) {
    const bottom = s.at[1] - s.size[1] / 2;
    const AROUND = [-2, -1, 0, 1, 2];      // the widest piece reaches almost two cells
    const near = AROUND.flatMap(dx => AROUND.flatMap(dz => placed.get(`${cell(s.at[0]) + dx},${cell(s.at[2]) + dz}`) ?? []));
    const held = near.some(o => {
      const side = Math.hypot(o.at[0] - s.at[0], o.at[2] - s.at[2]);
      const low = o.at[1] - o.size[1] / 2, high = o.at[1] + o.size[1] / 2;
      return side < reach(o) + reach(s) + 0.1 && low < s.at[1] + s.size[1] / 2 && high > bottom - 0.2;
    });
    if (bottom > 0.05 && !held) floating.push(`${s.kind} at ${s.at.map(v => v.toFixed(2))}`);
    const key = `${cell(s.at[0])},${cell(s.at[2])}`;
    placed.set(key, [...(placed.get(key) ?? []), s]);
  }
  assert.deepEqual(floating, []);
});

test('the pile of cut stone shrinks steadily and is empty exactly when building ends', () => {
  const gone = plan.pile.map(b => b.gone);
  assert.ok(plan.pile.length >= 150);
  assert.equal(Math.max(...gone), BUILT_AT);
  assert.ok(Math.min(...gone) > 0 && Math.min(...gone) < 0.02);
  const sorted = gone.toSorted((a, b) => a - b);
  for (let i = 1; i < sorted.length; i++) assert.ok((sorted[i] ?? 0) - (sorted[i - 1] ?? 0) < 0.02);
  for (const b of plan.pile) {                          // a block is only taken when nothing lies on it
    const above = plan.pile.filter(o => o.at[1] > b.at[1] + 0.1 && Math.abs(o.at[0] - b.at[0]) < 0.4 && Math.abs(o.at[2] - b.at[2]) < 0.2);
    assert.ok(above.every(o => o.gone < b.gone));
  }
});

test('lamps and flags finish the castle between the last stone and zero', () => {
  assert.ok(plan.lamps.every(l => l.birth > BUILT_AT && l.birth < 1));
  assert.equal(plan.flags.length, 5);
  assert.ok(plan.flags.every(f => f.birth > 0.9 && f.birth < 1));
  assert.equal(plan.torches.length, 6);
});
