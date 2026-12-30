import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, heartAt, LOTUS_COUNT, lotusOpen, walkAt, type Clock } from '../src/magpie/story.ts';
import { pausedOnce } from './paused.ts';

const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
const at = (elapsedMs: number, durationMs: number, more: Partial<Clock> = {}): Clock => ({ started: true, elapsedMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, ...more });

test('ten chapters, one per tenth', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
  assert.equal(CHAPTERS[0]!.name, 'Two Shores');
  assert.equal(CHAPTERS[9]!.name, 'One Step Apart');
});

test('they take one step in every second, never backwards, and have only the last one left at zero', () => {
  for (const d of LENGTHS) {
    assert.equal(walkAt(at(0, d, { started: false })), 0);
    assert.equal(walkAt(at(d, d)), 1);
    for (let s = 0; s < Math.min(400, d / 1_000); s++) {
      assert.ok(Math.abs(walkAt(at(s * 1_000 + 999, d)) - (s + 1) * 1_000 / d) < 1e-9, `second ${s} of ${d}`);
      assert.ok(walkAt(at(s * 1_000 + 300, d)) > walkAt(at(s * 1_000, d)));
      assert.equal(walkAt(at(s * 1_000 + 700, d)), walkAt(at(s * 1_000 + 900, d)), 'they stand still between two steps');
    }
  }
});

test('one lotus lamp opens at the beginning of every chapter', () => {
  assert.equal(LOTUS_COUNT, 10);
  for (const d of LENGTHS) for (let k = 0; k < LOTUS_COUNT; k++) {
    const due = k * d / 10;
    assert.equal(lotusOpen(k, at(Math.max(0, due - 1), d, { started: k > 0 })), 0);
    assert.equal(lotusOpen(k, at(Math.min(d, due + 3_000), d)), 1, `lamp ${k} of ${d}`);
  }
});

test('in the last ten seconds the stars beat once per second, ever stronger', () => {
  assert.equal(heartAt(at(200_000, 300_000)), 0);
  assert.equal(heartAt(at(300_000, 300_000, { finaleMs: 10 })), 0);
  assert.ok(heartAt(at(299_500, 300_000)) > heartAt(at(292_500, 300_000)));
  assert.ok(heartAt(at(299_000, 300_000)) < 0.05);
});

test('nothing jumps and nothing goes backwards around a pause', () => {
  for (const stop of [20_150, 24_030, 30_010, 33_700]) {
    let before = -1;
    for (const view of pausedOnce(60_000, stop, 3_000)) {
      const now = walkAt({ ...view, started: true, calm: false });
      assert.ok(now >= before - 1e-9 && (before < 0 || now - before < 0.3 / 60), `at ${view.elapsedMs} after a stop at ${stop}`);
      before = now;
    }
  }
});

test('with reduced motion every step is taken at once', () => {
  assert.equal(walkAt(at(5_000, 60_000, { calm: true })), 6 / 60);
  assert.equal(lotusOpen(1, at(6_001, 60_000, { calm: true })), 1);
});
