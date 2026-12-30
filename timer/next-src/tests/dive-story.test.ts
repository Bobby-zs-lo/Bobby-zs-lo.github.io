import { test } from 'node:test';
import assert from 'node:assert/strict';
import { airLeft, awakeTo, CHAPTERS, depthAt, eyeAt, growthAt, opened, sealLight, SEALS, storeyLight, STOREYS_LIT, type Clock } from '../src/dive/story.ts';
import { pausedOnce } from './paused.ts';

const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
const at = (elapsedMs: number, durationMs: number, more: Partial<Clock> = {}): Clock => ({ started: true, elapsedMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, ...more });

test('ten chapters, one per tenth', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
});

test('the bell sinks one notch in every second, never upwards, and stands on the floor at zero', () => {
  for (const d of LENGTHS) {
    assert.equal(depthAt(at(0, d, { started: false })), 0);
    assert.equal(depthAt(at(d, d)), 1);
    for (let s = 0; s < Math.min(400, d / 1_000); s++) {
      assert.ok(Math.abs(depthAt(at(s * 1_000 + 999, d)) - (s + 1) * 1_000 / d) < 1e-9, `second ${s} of ${d}`);
      assert.ok(depthAt(at(s * 1_000 + 200, d)) > depthAt(at(s * 1_000, d)));
      assert.equal(depthAt(at(s * 1_000 + 500, d)), depthAt(at(s * 1_000 + 900, d)), 'it rests between two notches');
    }
  }
});

test('the air is full at the start and gone at zero', () => {
  assert.equal(airLeft(at(0, 60_000, { started: false })), 1);
  assert.equal(airLeft(at(60_000, 60_000)), 0);
  assert.equal(airLeft(at(60_000, 60_000, { finaleMs: 4_000 })), 0);
});

test('every ten seconds more stone becomes alive, at every length', () => {
  for (const d of LENGTHS) {
    let before = growthAt(at(0, d));
    for (let ms = 10_000; ms <= d; ms += 10_000) { const now = growthAt(at(ms, d)); assert.ok(now > before + 0.5 * 10_000 / d, `${ms} of ${d}`); before = now; }
    assert.equal(growthAt(at(d, d)), 1);
  }
});

test('stone wakes in waves, always onwards, also with reduced motion', () => {
  for (const calm of [false, true]) for (const d of [60_000, 300_000]) {
    let before = 0;
    for (let ms = 0; ms <= d; ms += 50) { const now = growthAt(at(ms, d, { calm })); assert.ok(now >= before && now <= 1); if (!calm) assert.ok(now - before < 0.5 * 10_000 / d, `jump at ${ms}`); before = now; }
  }
  assert.ok(awakeTo(at(0, 60_000, { started: false })) < 0, 'all stone before the start');
});

test('a seal lights up at the end of every tenth; its part of the body is awake by then', () => {
  assert.equal(SEALS, 10);
  for (const d of LENGTHS) for (let k = 0; k < SEALS; k++) {
    const due = (k + 1) * d / 10;
    assert.equal(sealLight(k, at(due - 1, d)), 0);
    if (k < 9) assert.equal(sealLight(k, at(Math.min(d, due + 3_000), d)), 1, `seal ${k}`);
    if (k < 9) assert.ok(growthAt(at(due + 400, d)) >= (k + 1) / 10 - 0.02 * 10_000 / d, `body at seal ${k} of ${d}`);
  }
  assert.equal(sealLight(9, at(60_000, 60_000, { finaleMs: 3_000 })), 1);
});

test('the storeys of the spire light up when the bell passes them', () => {
  STOREYS_LIT.forEach((p, k) => { assert.equal(storeyLight(k, at(p * 300_000 - 1, 300_000)), 0); assert.equal(storeyLight(k, at(p * 300_000 + 3_000, 300_000)), 1); });
});

test('the eye opens a crack in the last chapter, and wide at zero', () => {
  assert.equal(eyeAt(at(269_000, 300_000)), 0);
  const crack = eyeAt(at(280_000, 300_000));
  assert.ok(crack > 0.3 && crack < 0.8);
  assert.equal(eyeAt(at(300_000, 300_000, { finaleMs: 2_000 })), 1);
});

test('things open one after another, and all of them by zero', () => {
  for (const count of [102, 262]) {
    assert.equal(opened(0, 0, count), 0);
    for (let i = 0; i < count; i++) assert.equal(opened(i, 1, count), 1);
    for (let i = 1; i < count; i++) assert.ok(opened(i, 0.4, count) <= opened(i - 1, 0.4, count));
  }
});

test('nothing jumps and nothing goes backwards around a pause', () => {
  for (const stop of [20_150, 24_030, 30_010, 33_700]) {
    let before = { depth: 0, growth: 0 };
    pausedOnce(300_000, stop, 1_500).forEach((v, i) => {
      const clock: Clock = { started: true, elapsedMs: v.elapsedMs, durationMs: v.durationMs, settleMs: v.settleMs, stoodAtMs: v.stoodAtMs, finaleMs: 0, calm: false }, now = { depth: depthAt(clock), growth: growthAt(clock) };
      if (i > 0) { assert.ok(now.depth >= before.depth - 1e-9 && now.depth - before.depth < 0.0012, `depth at ${i} after ${stop}`); assert.ok(now.growth >= before.growth - 1e-9 && now.growth - before.growth < 0.0015, `growth at ${i} after ${stop}`); }
      before = now;
    });
  }
});
