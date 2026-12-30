import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAMP_SPOTS, lampsAt, MOST_LAMPS, starsAt } from '../src/magpie/heaven.ts';
import { crownAt, eyesShut, handsAt, MEET_MS, petalsFrom, stillOr } from '../src/magpie/finale.ts';
import { nightOf, type NightState } from '../src/magpie/night.ts';

const night = (elapsedMs: number, durationMs = 300_000, more: Partial<NightState> = {}) => nightOf({ started: true, progress: elapsedMs / durationMs, elapsedMs, durationMs, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true, ...more });
const RISEN = 9_900;

test('one more sky lantern rises every ten seconds and stays', () => {
  for (const tall of [true, false]) for (let k = 0; k < 30; k++) {
    const now = lampsAt(night(k * 10_000 + RISEN, 300_000, { tall }));
    assert.equal(now.length, k + 1);
  }
  assert.equal(lampsAt(night(0, 300_000, { started: false })).length, 0);
});

test('on long timers old lanterns drift away when the sky is full, but every ten seconds one still rises', () => {
  for (let ms = 1_000_000; ms < 1_100_000; ms += 10_000) {
    const all = lampsAt(night(ms + 2_000, 3_600_000)), rising = all.filter(l => l.rising);
    assert.ok(all.length <= MOST_LAMPS, `${all.length}`);
    assert.equal(rising.length, 1);
  }
});

test('no lantern hides behind the clock, the buttons or the moon', () => {
  for (const [shape, spots] of Object.entries(LAMP_SPOTS)) {
    assert.ok(spots.length >= 30);
    for (const [x, y] of spots) {
      assert.ok(Math.abs(x) <= 1 && Math.abs(y) <= 1);
      if (shape === 'tall') assert.ok(y < 0.42 && y > -0.68, `${x} ${y}`);
      else { assert.ok(!(x < -0.40 && y > 0.22), `clock: ${x} ${y}`); assert.ok(!(x > 0.80 && y > -0.60 && y < 0.50), `buttons: ${x} ${y}`); }
    }
  }
});

test('their two stars come closer, blue on the left and pink on the right', () => {
  for (const tall of [true, false]) {
    const gap = (ms: number, finaleMs = 0) => { const [a, b] = starsAt(night(ms, 300_000, { tall, finaleMs })); assert.ok(a[0] < 0 && b[0] > 0); return b[0] - a[0]; };
    assert.ok(gap(0) > gap(150_000) && gap(150_000) > gap(300_000) && gap(300_000) > gap(300_000, 8_000));
  }
});

test('the finale: hands meet, she closes her eyes, petals fall; everything in order and once', () => {
  assert.equal(handsAt(0), 0);
  let before = 0;
  for (let ms = 0; ms < 20_000; ms += 20) { const now = handsAt(ms); assert.ok(now >= before && now - before < 0.03); before = now; }
  assert.equal(handsAt(MEET_MS + 600), 1);
  assert.ok(!eyesShut(MEET_MS - 300) && eyesShut(MEET_MS + 1_500));
  assert.ok(petalsFrom > 1_000 && petalsFrom < MEET_MS + 500 && MEET_MS < 4_000);
  assert.ok(crownAt(0) === 0 && crownAt(12_000) === 1);
});

test('with reduced motion the end is one picture: hand in hand', () => {
  assert.equal(stillOr(0, true), 0);
  for (const ms of [1, 5_000, 90_000]) { assert.equal(handsAt(stillOr(ms, true)), 1); assert.ok(eyesShut(stillOr(ms, true))); }
  assert.equal(stillOr(5_000, false), 5_000);
});
