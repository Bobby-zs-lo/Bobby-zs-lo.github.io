import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, chapterAt, crackAt, LAST_MS, PLATES, plateAt, plateGoneMs, ROUND_MS, SWORDS, swordCome, WOUNDS, woundMs, type Fight } from '../src/duel/story.ts';

const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
const at = (elapsedMs: number, durationMs: number, more: Partial<Fight> = {}): Fight => ({ started: true, elapsedMs, durationMs, progress: elapsedMs / durationMs, ambientMs: elapsedMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, ...more });

test('ten chapters, one per tenth, with the names of the drawing', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
  assert.deepEqual([0, 3, 6, 9].map(k => CHAPTERS[k]!.name), ['The First Strike', 'Blade Against Blade', 'A Thousand Cuts', 'One Last Breath']);
  assert.equal(chapterAt(0), 0); assert.equal(chapterAt(0.35), 3); assert.equal(chapterAt(1), 9);
});

test('armour breaks with every technique, plate after plate, and is gone when the last breath begins', () => {
  for (const d of LENGTHS) {
    const gone = (ms: number): number => PLATES.reduce((sum, _, k) => sum + plateAt(k, at(ms, d)), 0);
    assert.equal(gone(ROUND_MS - 1), 0, 'whole until the first technique lands');
    for (let r = 1; r * ROUND_MS < d; r++) assert.ok(gone(r * ROUND_MS + 600) > gone(r * ROUND_MS - 1) + 0.04, `${d}: nothing breaks at ${r}`);
    assert.ok(Math.abs(gone(d - ROUND_MS + 600) - PLATES.length) < 1e-9);
    for (let k = 1; k < PLATES.length; k++) assert.ok(plateGoneMs(k, d) >= plateGoneMs(k - 1, d) && plateGoneMs(k, d) % ROUND_MS === 0);
  }
});

test('nine wounds, one per chapter from the second on, each on a full second', () => {
  assert.equal(WOUNDS.length, 9);
  for (const d of LENGTHS) WOUNDS.forEach((_, k) => { const ms = woundMs(k, d); assert.equal(ms % 1_000, 0); assert.ok(ms >= (k + 1) / 10 * d && ms < (k + 1) / 10 * d + 1_000); });
});

test('one more sword of light per chapter, all ten in the last one', () => {
  assert.equal(SWORDS, 10);
  for (const d of LENGTHS) for (let k = 0; k < SWORDS; k++) {
    const comes = Math.min(k / 10 * d, d - LAST_MS);
    assert.equal(swordCome(k, at(comes + 1_500, d)), 1, `sword ${k}`);
    if (k) assert.equal(swordCome(k, at(comes - 1, d)), 0);
  }
});

test('the burning cracks only ever widen', () => {
  for (let k = 0; k < 500; k++) assert.ok(crackAt((k + 1) / 500) > crackAt(k / 500));
});

test('with reduced motion plates and swords are changed at once', () => {
  const d = 60_000;
  assert.equal(swordCome(1, at(6_001, d, { calm: true })), 1);
  assert.ok(plateAt(0, at(ROUND_MS + 1, d, { calm: true })) === 1);
});
