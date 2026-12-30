import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Note } from '../src/audio/score.ts';
import { BEATS, candlesAt, FILM_MS, visitorAt } from '../src/hall/film.ts';
import { ENTERING, hallMusic, KNOCK, windowNote } from '../src/hall/music.ts';

const score = hallMusic(), film = score.between(0, FILM_MS), HOUR = 3_600_000;
const near = (notes: readonly Note[], voice: string, ms: number, by = 1) => notes.filter(n => n.voice === voice && Math.abs(n.at - ms) <= by);
const inD = new Set([2, 4, 6, 7, 9, 11, 1]);

test('any stretch can be asked for, and its parts make the whole', () => {
  const whole = score.between(8_000, 40_000), parts = [score.between(8_000, 15_123), score.between(15_123, 40_000)].flat();
  const byTime = (all: Note[]) => all.map(n => JSON.stringify(n)).toSorted();
  assert.deepEqual(byTime(parts), byTime(whole));
  assert.ok(whole.every(n => n.at >= 8_000 && n.at < 40_000));
});
test('what is seen is heard: the doors, the candles, the great lamp', () => {
  assert.equal(near(film, 'creak', BEATS.push, 60).length, 1); assert.equal(near(film, 'slam', BEATS.swing).length, 1);
  assert.ok(near(film, 'cymbal', BEATS.wide).length === 1 && near(film, 'timpani', BEATS.wide).length >= 1);
  assert.ok(near(film, 'crystal', BEATS.lamp, 500).length >= 4);
  const flames = film.filter(n => n.part === 'candles');
  assert.ok(flames.length >= 14 && flames.every(n => n.at >= BEATS.candles && n.at <= BEATS.candles + 4_700));
  assert.ok(candlesAt(flames[0]!.at) < candlesAt(flames.at(-1)!.at));
});
test('every step of the visitor is heard, and only while the feet move', () => {
  const steps = film.filter(n => n.part === 'steps' && n.voice === 'block');
  assert.ok(steps.length >= 14 && steps.length <= 40, `${steps.length} steps`);
  for (const { at } of steps) assert.ok(visitorAt(at).walking > 0.05, `a step at ${at}`);
  for (let k = 1; k < steps.length; k++) assert.ok(steps[k]!.at - steps[k - 1]!.at >= 320, 'nobody runs that fast');
});
test('nothing important lies in the first moment, because the sound may still be waking up', () => {
  assert.ok(score.between(0, 250).every(n => n.gain < 0.2));
  assert.ok(KNOCK.length > 0);
});
test('it stays in D major and in a comfortable range', () => {
  for (const n of [...film, ...score.between(FILM_MS, 300_000), ...ENTERING].filter(m => m.pitch > 0 && m.voice !== 'creak')) { assert.ok(inD.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`); assert.ok(n.pitch >= 26 && n.pitch <= 103, `${n.voice} ${n.pitch}`); }
});
test('the hall never falls silent, never repeats and never crowds', () => {
  const minute = (from: number) => score.between(from, from + 32_000).filter(n => n.part === 'harp' || n.part === 'melody').map(n => `${n.at - from}:${n.pitch}`).join();
  for (const from of [FILM_MS, 61_000, HOUR]) {
    const notes = score.between(from, from + 16_000);
    assert.ok(notes.length > 40 && notes.length < 200, `${notes.length} notes`);
  }
  assert.notEqual(minute(77_000), minute(77_000 + 64_000));
});
test('every window has its own note', () => {
  const pitches = Array.from({ length: 8 }, (_, k) => windowNote(k)[0]!.pitch);
  assert.equal(new Set(pitches).size, 8); assert.ok(pitches.every(p => inD.has(p % 12)));
});
