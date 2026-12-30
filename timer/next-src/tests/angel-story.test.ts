import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clock } from '../src/core/pace.ts';
import { bodyAt } from '../src/angel/finale.ts';
import { lifeOf, type LifeState } from '../src/angel/life.ts';
import { brokenAt, CHAPTERS, flightMs, JEWELS, jewelLit, marksLit, noteCome, NOTES, notesAt, PIECES, sungAt } from '../src/angel/story.ts';
import { feathersAt, FEATHERS, stringsAt } from '../src/angel/wings.ts';
import { pausedOnce } from './paused.ts';

const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
const at = (elapsedMs: number, durationMs: number, more: Partial<Clock> = {}): Clock => ({ started: true, elapsedMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, ...more });
const life = (progress: number, more: Partial<LifeState> = {}, durationMs = 300_000) => lifeOf({ ...at(progress * durationMs, durationMs), progress, ambientMs: progress * durationMs, ...more });

test('ten chapters, one per tenth, with the names of the approved drawing', () => {
  assert.equal(CHAPTERS.length, 10); assert.equal(JEWELS, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
  assert.deepEqual([0, 3, 6, 9].map(k => CHAPTERS[k]!.name), ['The First Note', 'The Eyes Open', 'The Wings Stir', 'Before the Dawn']);
});

test('in five minutes one piece leaves every second and one mark is lit; none is left at zero', () => {
  assert.equal(PIECES, 300);
  for (let s = 0; s <= 300; s++) { assert.ok(Math.abs(brokenAt(s / 300, 0, 300_000) - s) < 1e-9); assert.ok(Math.abs(marksLit(s / 300) - s) < 1e-9); }
  for (const d of LENGTHS) { assert.equal(brokenAt(1, 0, d), PIECES); assert.ok(Math.abs(brokenAt(1, d / PIECES, d) - PIECES - 1) < 1e-9, 'the last one still falls after zero'); }
});

test('a piece stays in the air for a while, never only for a blink', () => {
  assert.ok(flightMs(60_000) >= 5_000);
  assert.ok(flightMs(3_600_000) > flightMs(300_000));
});

test('every ten seconds of five minutes a note stays on the ribbon, every tenth a jewel is lit', () => {
  assert.equal(NOTES, 30); assert.equal(sungAt(0.5), 0.5);
  for (const d of LENGTHS) {
    for (let k = 0; k < NOTES; k++) { const due = (k + 1) * d / NOTES; assert.equal(noteCome(k, at(due - 1, d)), 0); assert.equal(noteCome(k, at(due + 1_000, d)), 1); assert.equal(notesAt(due / d), k + 1); }
    for (let k = 1; k < JEWELS; k++) { const due = k * d / JEWELS; assert.equal(jewelLit(k, at(due - 1, d)), 0); assert.equal(jewelLit(k, at(due + 2_000, d)), 1); }
  }
  assert.equal(noteCome(NOTES - 1, at(300_000, 300_000, { finaleMs: 1 })), 1, 'the last note is there at zero');
});

test('the mech only ever wakes further: its head rises, its eyes open once, its wings spread', () => {
  const first = bodyAt(life(0)).pose, last = bodyAt(life(0.96)).pose;
  assert.equal(first.eyes, 0); assert.equal(bodyAt(life(0.29)).pose.eyes, 0); assert.ok(bodyAt(life(0.32)).pose.eyes > 0.9);
  assert.ok(last.head[0] < first.head[0] - 0.4);
  let before = first;
  for (let k = 1; k <= 480; k++) { const now = bodyAt(life(k / 500, { calm: true })).pose; now.open.forEach((o, i) => assert.ok(o >= before.open[i]! - 1e-9)); assert.ok(now.head[0] <= before.head[0] + 1e-9); before = now; }
  for (let k = 0; k < 10; k++) assert.ok(k === 0 || bodyAt(life(k / 10 + 0.05, { calm: true })).pose.head[0] < bodyAt(life(k / 10 - 0.05, { calm: true })).pose.head[0], `chapter ${k + 1} shows something new`);
});

test('a pause never moves the mech backwards', () => {
  let nod = 1;
  for (const v of pausedOnce(60_000, 18_400, 3_000)) { const now = bodyAt(lifeOf({ ...at(v.elapsedMs, 60_000, { settleMs: v.settleMs, stoodAtMs: v.stoodAtMs }), progress: v.progress, ambientMs: 0, calm: false })).pose.head[0]; assert.ok(now <= nod + 1e-6); nod = now; }
  assert.ok(nod < 0.2, 'the head has risen after the pause');
});

test('with reduced motion the picture after zero is the last pose, at once and still', () => {
  const [a, b] = [bodyAt(life(1, { finaleMs: 20, calm: true })), bodyAt(life(1, { finaleMs: 9_000, calm: true, ambientMs: 999 }))];
  assert.deepEqual(a, b); assert.equal(a.pose.apart, 1); assert.ok(a.pose.open.every(o => o > 0.85));
});

test('six wings: every feather is a real one, and a spread wing reaches much further', () => {
  const folded = feathersAt([0, 0, 0], 0), wide = feathersAt([1, 1, 1], 0), reach = (all: typeof folded) => Math.max(...all.map(f => f.root[0] + f.way[0] * f.long)), top = (all: typeof folded) => Math.max(...all.map(f => f.root[1] + f.way[1] * f.long));
  assert.equal(folded.length, FEATHERS); assert.equal(wide.length, FEATHERS); assert.ok(FEATHERS > 150 && FEATHERS < 200, `${FEATHERS}`);
  for (const f of [...folded, ...wide]) { assert.ok([...f.root, ...f.way, ...f.face, f.long, f.wide, f.bow].every(Number.isFinite)); assert.ok(f.long > 0.4 && f.wide > 0.1); assert.ok(Math.abs(Math.hypot(...f.way) - 1) < 1e-9); }
  assert.ok(reach(wide) > 2 * reach(folded) && top(wide) > 14, `${reach(folded)} to ${reach(wide)}, ${top(wide)} high`);
  const half = FEATHERS / 2; wide.slice(0, half).forEach((f, i) => assert.equal(wide[half + i]!.root[0], -f.root[0]));
  assert.equal(stringsAt(0.5).length, 0); assert.equal(stringsAt(1).length, 8);
});
