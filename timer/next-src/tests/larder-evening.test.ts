import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goldAt } from '../src/larder/finale.ts';
import { eveningOf, type EveningState } from '../src/larder/evening.ts';
import { FALL_MS, fallenAt, leafClock, leavesOf, TALL_CROWN, WIDE_CROWN } from '../src/larder/leaves.ts';
import { lightAt } from '../src/larder/light.ts';

const values = (p: number, f: number) => Object.values(lightAt(p, f)).flat() as number[];

test('the light changes softly from afternoon to night, and at the party', () => {
  let before = values(0, 0);
  for (let i = 1; i <= 1_000; i++) { const now = values(i / 1_000, 0); now.forEach((v, k) => assert.ok(Math.abs(v - before[k]!) < 0.03, `value ${k} at ${i}`)); before = now; }
  for (let ms = 20; ms <= 45_000; ms += 20) { const now = values(1, ms); now.forEach((v, k) => assert.ok(Math.abs(v - before[k]!) < 0.03, `value ${k} at ${ms} ms`)); before = now; }
});

test('the sun only sinks, the moon only rises, the stars only come out', () => {
  for (let i = 1; i <= 200; i++) {
    const a = lightAt((i - 1) / 200, 0), b = lightAt(i / 200, 0);
    assert.ok(b.sunUp <= a.sunUp && b.moonUp >= a.moonUp && b.stars >= a.stars && b.fireflies >= a.fireflies, `${i}`);
  }
});

test('leaves fall all evening: in an hour one at least every ten seconds', () => {
  for (const crown of [TALL_CROWN, WIDE_CROWN]) {
    const falls = leavesOf(crown, 6).map(l => l.falls).filter(f => f <= 1).toSorted((a, b) => a - b);
    assert.ok(falls.length * 10_000 >= 3_600_000, `${falls.length} leaves fall`);
    let before = 0; for (const f of falls) { assert.ok((f - before) * 3_600_000 <= 10_000 + 1e-6); before = f; }
    assert.ok(leavesOf(crown, 6).length < 2_600);
  }
  assert.ok(FALL_MS < 10_000);
});

test('in every twenty seconds of an hour a leaf lands on the open path', () => {
  for (const crown of [TALL_CROWN, WIDE_CROWN]) {
    const seen = leavesOf(crown, 6).filter(l => l.falls <= 1 && Math.abs(l.ground[0]) < 5.5 && l.ground[2] > 6);
    for (let k = 0; k < 180; k++) assert.ok(seen.some(l => l.falls >= k / 180 && l.falls < (k + 1) / 180), `part ${k} of 180, ${seen.length} leaves`);
  }
});

test('the same tree grows every time, and every leaf lands on the grass', () => {
  assert.deepEqual(leavesOf(TALL_CROWN, 6), leavesOf(TALL_CROWN, 6));
  for (const l of leavesOf(WIDE_CROWN, 9)) { assert.ok(Math.abs(l.ground[0]) <= 9 && l.ground[1] > 0 && l.ground[2] > 3); assert.ok([...l.at, ...l.out, l.turn, l.size].every(Number.isFinite)); }
});

test('the cheese begins to glow ten seconds before zero, ever stronger, and goes over into the party without a jump', () => {
  const at = (ms: number, calm = false): number => goldAt({ started: true, durationMs: 300_000, elapsedMs: Math.min(ms, 300_000), finaleMs: Math.max(0, ms - 300_000), calm });
  assert.equal(at(289_000), 0);
  for (let s = 291; s <= 300; s++) assert.ok(at(s * 1_000) > at((s - 1) * 1_000), `second ${s}`);
  for (let ms = 290_000; ms < 304_000; ms += 20) assert.ok(Math.abs(at(ms + 20) - at(ms)) < 0.03, `${ms}`);
  for (let ms = 290_000; ms < 300_000; ms += 100) assert.ok(at(ms + 100, true) > at(ms, true), 'with reduced motion it only grows');
  assert.equal(goldAt({ started: false, durationMs: 5_000, elapsedMs: 0, finaleMs: 0, calm: false }), 0, 'not before Start, however short the time');
});

const evening = (elapsedMs: number, more: Partial<EveningState> = {}) => eveningOf({ started: true, progress: elapsedMs / 60_000, elapsedMs, durationMs: 60_000, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: 0, calm: false, tall: true, ...more });
test('leaves that stay on the tree stay there, however long the picture is left on after zero', () => {
  const leaves = leavesOf(TALL_CROWN, 6);
  for (const finaleMs of [1_000, 10_000, 60_000, 63_000, 600_000]) for (const l of leaves) {
    const t = fallenAt(l.falls, leafClock(evening(60_000, { finaleMs })));
    assert.ok(l.falls > 1 ? t === 0 : finaleMs < FALL_MS || t === 1, `leaf ${l.falls} at ${finaleMs}`);
  }
});
test('with reduced motion a leaf is on the tree or on the grass, never in between', () => {
  const leaves = leavesOf(TALL_CROWN, 6);
  for (const ms of [0, 10_010, 30_000, 45_500, 60_000]) for (const l of leaves) assert.ok([0, 1].includes(fallenAt(l.falls, leafClock(evening(ms, { calm: true })))), `leaf ${l.falls} at ${ms}`);
});
