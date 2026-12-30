import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_SHOTS, pictureAt, takeAt, techniqueOf } from '../src/duel/director.ts';
import { camAt, heroAt, type Shot } from '../src/duel/film.ts';
import { TECHNIQUES } from '../src/duel/shots/techniques.ts';
import { FINALE, LAST_BREATH } from '../src/duel/shots/last.ts';
import { CHAPTERS } from '../src/duel/story.ts';
import { swordsNow } from '../src/duel/swords.ts';
import { chestOf, placeAt, seenAt, SHAPES } from './help/duel-seen.ts';

const MINUTE = 60_000, DURATIONS = [1, 5, 7, 30, 60].map(m => m * MINUTE);
const at = (elapsedMs: number, durationMs: number, finaleMs = 0) => ({ elapsedMs, durationMs, finaleMs, started: true });

test('every full second a blow lands in the shot that is shown', () => {
  for (const durationMs of DURATIONS) for (let s = 1; s < durationMs / 1_000; s++) {
    const { shot, ms } = takeAt(at(s * 1_000, durationMs));
    assert.ok(shot.hits.some(h => Math.abs(h.ms - ms) < 1), `${shot.name} at ${ms} ms, second ${s} of ${durationMs / 1_000}`);
  }
});
test('no shot runs out before the next one begins, and none follows itself', () => {
  for (const durationMs of DURATIONS) {
    let last: Shot | undefined, lastMs = 0;
    for (let t = 0; t < durationMs; t += 50) {
      const { shot, ms } = takeAt(at(t, durationMs));
      assert.ok(ms >= 0 && ms <= shot.ms, `${shot.name} at ${ms}`);
      if (shot === last) assert.ok(ms > lastMs, `${shot.name} starts again at ${t} of ${durationMs}`);
      last = shot; lastMs = ms;
    }
  }
});
test('every chapter begins with its own technique, and later rounds use what is known', () => {
  for (const durationMs of [10, 30, 60].map(m => m * MINUTE)) {
    const seen = Array.from({ length: durationMs / 10_000 - 1 }, (_, r) => techniqueOf(r, durationMs));
    CHAPTERS.forEach((_, c) => { if (c < TECHNIQUES.length) assert.equal(seen[Math.round(c / CHAPTERS.length * durationMs / 10_000)], c); });
    for (let r = 1; r < seen.length; r++) assert.notEqual(seen[r], seen[r - 1], `round ${r} of ${durationMs / MINUTE} minutes`);
    assert.equal(new Set(seen).size, TECHNIQUES.length);
  }
});
test('in the last ten seconds as many swords of light are left as seconds, on every timer', () => {
  for (const durationMs of DURATIONS) for (let left = 9; left >= 1; left--) {
    const elapsedMs = durationMs - left * 1_000 + 300, fight = { ...at(elapsedMs, durationMs), progress: elapsedMs / durationMs, ambientMs: 0, calm: false, settleMs: 0, stoodAtMs: 0 }, { shot, ms } = takeAt(fight);
    assert.equal(shot, LAST_BREATH);
    const there = swordsNow(shot, ms, fight, 0, ago => heroAt(shot, ms - ago), to => placeAt(shot, ms, to)).filter(s => s.power > 0).length;
    assert.equal(there, left, `${left} seconds left of ${durationMs / MINUTE} minutes`);
  }
});
test('after zero comes the last cut', () => { assert.equal(takeAt(at(MINUTE, MINUTE, 500)).shot, FINALE); });
test('with reduced motion a new picture stands every ten seconds', () => {
  const durationMs = 5 * MINUTE, shots = Array.from({ length: 29 }, (_, r) => pictureAt(at(r * 10_000 + 5_000, durationMs)));
  for (let r = 1; r < shots.length; r++) assert.notEqual(shots[r]!.shot, shots[r - 1]!.shot);
  for (let r = 1; r < 29; r++) assert.deepEqual(pictureAt(at(r * 10_000 + 200, durationMs)), pictureAt(at(r * 10_000 + 9_000, durationMs)));
});
test('with reduced motion no picture lies beyond the end of its shot, up to zero and after it', () => {
  for (const durationMs of DURATIONS) for (let left = 12_000; left >= 0; left -= 50) { const { shot, ms } = pictureAt(at(durationMs - left, durationMs)); assert.ok(ms >= 0 && ms <= shot.ms, `${shot.name} at ${ms}, ${left} ms before zero`); }
  const { shot, ms } = pictureAt(at(MINUTE, MINUTE, 60_000));
  assert.ok(shot === FINALE && ms <= shot.ms);
});

/** So much of a shot the fighter may be outside: when they are faster than the camera. */
const MAY_MISS = 0.12;
test('the fighter is in the picture on every screen, and so are the blows', () => {
  for (const shot of ALL_SHOTS) for (const [name, shape] of Object.entries(SHAPES)) {
    let missed = 0, all = 0;
    for (let ms = 0; ms < shot.ms; ms += 25, all++) { const [x, y, deep] = seenAt(shot, ms, chestOf(shot, ms), shape); if (deep < 0.5 || Math.abs(x) > 0.95 || y < -0.97 || y > 0.97) missed++; }
    assert.ok(missed / all <= MAY_MISS, `${shot.name} on ${name}: the fighter is out of the picture for ${Math.round(100 * missed / all)} %`);
    const seen = shot.hits.filter(h => { const [x, y, deep] = seenAt(shot, h.ms, placeAt(shot, h.ms, h.on), shape); return deep > 0.3 && Math.abs(x) < 1.15 && Math.abs(y) < 1.3; });
    assert.ok(seen.length >= shot.hits.length - 1, `${shot.name} on ${name}: only ${seen.length} of ${shot.hits.length} blows can be seen`);
  }
});
test('the camera never sinks into the floor', () => {
  for (const shot of ALL_SHOTS) for (let ms = 0; ms <= shot.ms; ms += 20) { const [x, y, z] = camAt(shot, ms).eye; if (z > -14 && Math.hypot(x, z) < 30) assert.ok(y >= 0.49, `${shot.name} at ${ms}: ${y.toFixed(2)}`); }
});
