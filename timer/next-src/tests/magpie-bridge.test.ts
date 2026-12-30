import { test } from 'node:test';
import assert from 'node:assert/strict';
import { apart, deck, FIRST, LAST, loverAt, pathEnd, rollSize, SHORE, stepsAt, TOGETHER } from '../src/magpie/bridge.ts';
import { MEET_MS } from '../src/magpie/finale.ts';
import { nightOf, type NightState } from '../src/magpie/night.ts';

const night = (elapsedMs: number, more: Partial<NightState> = {}, durationMs = 300_000) => nightOf({ started: true, progress: elapsedMs / durationMs, elapsedMs, durationMs, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true, ...more });

test('the distance between them is the time that is left', () => {
  assert.equal(apart(night(0, { started: false })), FIRST);
  assert.ok(Math.abs(apart(night(150_000)) - (FIRST + (LAST - FIRST) * 0.5)) < 0.03);
  assert.equal(apart(night(300_000)), LAST);
  assert.equal(apart(night(300_000, { finaleMs: MEET_MS })), TOGETHER);
});

test('they stand on the path, he left and she right, and lean as it slopes', () => {
  for (const ms of [0, 90_000, 240_000]) {
    const now = night(ms), he = loverAt('he', now), she = loverAt('she', now);
    assert.ok(he.at[0] < 0 && she.at[0] > 0);
    assert.ok(Math.abs(he.at[1] - deck(he.at[0])) < 0.5);
    assert.ok(he.roll > 0 && she.roll < 0, 'uphill to the middle');
  }
  assert.ok(Math.abs(loverAt('he', night(300_000, { finaleMs: 20_000 })).roll) < 0.02, 'upright when they meet');
});

test('no foot slides: whichever is on the ground stays where it is', () => {
  const durationMs = 60_000;
  let last: { front: number; back: number; frontUp: boolean; backUp: boolean } | null = null;
  for (let ms = 0; ms < 20_000; ms += 20) {
    const now = night(ms, {}, durationMs), x = -apart(now), { front, back } = stepsAt(now), spot = { front: x + front.ahead, back: x + back.ahead, frontUp: front.lift > 0, backUp: back.lift > 0 };
    assert.ok(front.lift === 0 || back.lift === 0, 'one foot is always on the ground');
    if (last) {
      if (!spot.frontUp && !last.frontUp) assert.ok(Math.abs(spot.front - last.front) < 1e-6, `front at ${ms}`);
      if (!spot.backUp && !last.backUp) assert.ok(Math.abs(spot.back - last.back) < 1e-6, `back at ${ms}`);
    }
    last = spot;
  }
});

test('the path grows with them and closes at the end', () => {
  let before = Infinity;
  for (let ms = 0; ms <= 300_000; ms += 1_000) { const end = pathEnd(night(ms)); assert.ok(end < before && end < apart(night(ms)) && end < SHORE); before = end; }
  assert.equal(pathEnd(night(300_000, { finaleMs: MEET_MS })), 0);
  assert.equal(rollSize(night(300_000, { finaleMs: MEET_MS })), 0);
  assert.equal(rollSize(night(100_000)), 1);
});

test('at zero nothing jumps', () => {
  let x = apart(night(299_980)), end = pathEnd(night(299_980));
  for (let ms = 0; ms < 8_000; ms += 20) {
    const now = night(300_000, { finaleMs: ms, ambientMs: 300_000 + ms });
    assert.ok(Math.abs(apart(now) - x) < 0.03 && Math.abs(pathEnd(now) - end) < 0.04, `${ms}`);
    x = apart(now); end = pathEnd(now);
  }
});
