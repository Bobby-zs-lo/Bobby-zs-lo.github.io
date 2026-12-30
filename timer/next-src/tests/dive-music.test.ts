import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { ARRIVED_MS, mouthAt, SPLASHES } from '../src/dive/finale.ts';
import { diveMusic } from '../src/dive/music.ts';
import { CHAPTERS, SEALS, WAVE_EVERY_MS } from '../src/dive/story.ts';

const DURATION = 300_000, score = diveMusic(DURATION);
const D_MINOR = new Set([2, 4, 5, 7, 9, 10, 0, 1]);              // with the raised seventh step
const key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;
const parts = (from: number, to: number) => new Set(score.between(from, to).map(n => n.part));

test('every note is in D minor, and in the range of small speakers and ears', () => {
  for (const n of score.between(0, DURATION + 60_000).filter(m => m.pitch > 0)) {
    assert.ok(D_MINOR.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.pitch}`);
  }
});

test('C and C sharp never sound together', () => {
  for (let bar = 0; bar < 144; bar++) {
    const notes = score.between(bar * BAR_MS, (bar + 1) * BAR_MS).filter(n => n.pitch > 0 && n.part !== 'bubbles').map(n => n.pitch % 12);
    assert.ok(!(notes.includes(0) && notes.includes(1)), `bar ${bar}`);
  }
});

test('the band rocks in six: every note falls on a sixth of the bar', () => {
  const sixth = BAR_MS / 6, single = new Set<Note['part']>(['bubbles', 'chime', 'seals', 'waves', 'song', 'climb']);
  for (const n of score.between(0, DURATION).filter(m => !single.has(m.part))) assert.ok(Math.abs(n.at / sixth - Math.round(n.at / sixth)) < 1e-6, `${n.part} at ${n.at}`);
});

test('asking in small pieces gives exactly the same music as asking once', () => {
  const pieces: string[] = [];
  for (let t = 250_000; t < 320_000; t += 137) pieces.push(...score.between(t, Math.min(320_000, t + 137)).map(key));
  assert.deepEqual(pieces.toSorted(), score.between(250_000, 320_000).map(key).toSorted());
});

test('each chapter adds an instrument and none falls silent', () => {
  let before = new Set<Note['part']>();
  CHAPTERS.slice(0, 9).forEach(({ start }, k) => {
    const from = Math.ceil(start * DURATION / BAR_MS) * BAR_MS, now = parts(from, from + 16_000);
    for (const part of ['chime', 'bubbles', 'seals', 'waves', 'song'] as const) now.delete(part);          // these belong to single events
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});

test('a bubble rises on every full second, and every ten seconds a wave goes through the garden', () => {
  const notes = score.between(0, 60_000), bubbles = notes.filter(n => n.part === 'bubbles').map(n => n.at);
  for (let s = 1; s < 60; s++) assert.ok(bubbles.includes(s * 1_000), `second ${s}`);
  assert.deepEqual(notes.filter(n => n.part === 'waves').map(n => n.at), [0, 1, 2, 3, 4, 5].map(k => k * WAVE_EVERY_MS));
});

test('a deep bell for every seal that lights up while the timer runs', () => {
  const tolls = score.between(0, DURATION).filter(n => n.part === 'seals').map(n => n.at);
  assert.deepEqual(tolls, CHAPTERS.slice(1).map(c => c.start * DURATION));
  assert.equal(tolls.length + 1, SEALS);                         // the last one lights up at zero
});

test('the last ten seconds climb', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});

test('Barcarole sings when its mouth is open, every splash can be heard, and the alarm follows', () => {
  const after = score.between(DURATION, DURATION + 40_000).map(n => ({ ...n, at: n.at - DURATION })), songs = after.filter(n => n.voice === 'song');
  assert.ok(songs.length >= 2);
  for (const { at, ms } of songs) assert.ok(mouthAt(at + ms * 0.4) > 0.2, `the mouth is shut at ${at}`);
  for (const { fromMs } of SPLASHES) assert.ok(after.some(n => n.voice === 'splash' && n.at === fromMs), `splash at ${fromMs}`);
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
  assert.ok(after.some(n => n.part === 'fanfare' && n.at < 1_500));
});

test('it ends in C, the key of the alarm', () => {
  const last = score.between(DURATION + ARRIVED_MS, DURATION + ARRIVED_MS + 1).filter(n => n.part === 'fanfare' && n.pitch > 0);
  assert.ok(last.length > 6 && last.every(n => [0, 4, 7].includes(n.pitch % 12)));
});

test('one minute has the same story', () => {
  const short = diveMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
