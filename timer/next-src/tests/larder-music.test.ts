import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { larderMusic } from '../src/larder/music.ts';
import { CHAPTERS } from '../src/larder/story.ts';

const DURATION = 300_000, score = larderMusic(DURATION), F_MAJOR = new Set([5, 7, 9, 10, 0, 2, 4]);
const key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;

test('every note is in F major, and in the range of small speakers and ears', () => {
  for (const n of score.between(0, DURATION + 60_000).filter(m => m.pitch > 0 && m.voice !== 'snore')) {
    assert.ok(F_MAJOR.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.pitch}`);
  }
});

test('asking in small pieces gives exactly the same music as asking once', () => {
  const pieces: string[] = [];
  for (let t = 250_000; t < 345_000; t += 137) pieces.push(...score.between(t, Math.min(345_000, t + 137)).map(key));
  assert.deepEqual(pieces.toSorted(), score.between(250_000, 345_000).map(key).toSorted());
});

test('each chapter adds an instrument and none falls silent', () => {
  const single = new Set<Note['part']>(['chime', 'bites', 'foods', 'mice']); let before = new Set<Note['part']>();
  CHAPTERS.slice(0, 9).forEach(({ start }, k) => {
    const from = Math.ceil(start * DURATION / BAR_MS) * BAR_MS, now = new Set(score.between(from, from + 16_000).map(n => n.part).filter(p => !single.has(p)));
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});

test('a bite can be heard on every full second, and a hop for each of the thirty foods', () => {
  for (const d of [60_000, DURATION]) {
    const notes = larderMusic(d).between(0, d), bites = new Set(notes.filter(n => n.voice === 'munch').map(n => n.at));
    for (let s = 1; s < d / 1_000; s++) assert.ok(bites.has(s * 1_000), `second ${s}`);
    assert.equal(notes.filter(n => n.voice === 'pop').length, 30);
  }
});

test('the last ten seconds climb, then the alarm rings, and later somebody snores', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
  const after = score.between(DURATION, DURATION + 60_000).map(n => ({ ...n, at: n.at - DURATION }));
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
  assert.ok(after.some(n => n.part === 'fanfare' && n.at < 1_500));
  assert.ok(after.some(n => n.voice === 'snore' && n.at > 34_000));
});

test('one minute has the same story', () => {
  const short = larderMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
