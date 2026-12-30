import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { FIRE_EVERY_MS, FIRE_FROM_MS } from '../src/hoard/finale.ts';
import { sackLandsAt } from '../src/hoard/gang.ts';
import { hoardMusic } from '../src/hoard/music.ts';
import { CHAPTERS } from '../src/hoard/story.ts';

const DURATION = 300_000, score = hoardMusic(DURATION);
const A_MINOR = new Set([9, 11, 0, 2, 4, 5, 7, 8]);              // with the raised seventh step
const key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;
const parts = (from: number, to: number) => new Set(score.between(from, to).map(n => n.part));

test('every note is in A minor, and in the range of small speakers and ears', () => {
  for (const n of score.between(0, DURATION + 60_000).filter(m => m.pitch > 0)) {
    assert.ok(A_MINOR.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.pitch}`);
  }
});

test('G and G sharp never sound together', () => {
  for (let bar = 0; bar < 140; bar++) {
    const notes = score.between(bar * BAR_MS, (bar + 1) * BAR_MS).map(n => n.pitch).filter(p => p > 0).map(p => p % 12);
    assert.ok(!(notes.includes(7) && notes.includes(8)), `bar ${bar}`);
  }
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
    now.delete('chime'); now.delete('coins');                    // these belong to single events
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});

test('a coin rings on every full second, and every ten seconds a sack lands', () => {
  const coins = score.between(0, 60_000).filter(n => n.voice === 'coin' && n.part === 'coins' && n.at % 1_000 === 0).map(n => n.at);
  for (let s = 1; s < 60; s++) assert.ok(coins.includes(s * 1_000), `second ${s}`);
  const sacks = score.between(0, 60_000).filter(n => n.part === 'sacks').map(n => n.at);
  assert.deepEqual(sacks, [0, 1, 2, 3, 4, 5].map(sackLandsAt).filter(t => t < 60_000));
});

test('the last ten seconds climb', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});

test('the dragon can be heard whenever it breathes fire, and the alarm follows', () => {
  const after = score.between(DURATION, DURATION + 40_000).map(n => ({ ...n, at: n.at - DURATION }));
  for (let ms = FIRE_FROM_MS; ms < 40_000; ms += FIRE_EVERY_MS) assert.ok(after.some(n => n.voice === 'fire' && n.at === ms), `fire at ${ms}`);
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
  assert.ok(after.some(n => n.part === 'fanfare' && n.at < 1_500));
});

test('one minute has the same story', () => {
  const short = hoardMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
