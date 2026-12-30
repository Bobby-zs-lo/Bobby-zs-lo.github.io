import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note, type Part } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { BRIGHT_EVERY_MS } from '../src/star/heaven.ts';
import { OPENS_MS, starMusic } from '../src/star/music.ts';
import { CHAPTERS } from '../src/star/story.ts';

const DURATION = 300_000, score = starMusic(DURATION);
const SINGLE = new Set<Part>(['sparks', 'stars', 'gems', 'chime', 'climb']);
const G_MAJOR = new Set([7, 9, 11, 0, 2, 4, 6]), key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;
const parts = (from: number, to: number) => new Set(score.between(from, to).map(n => n.part));

test('it is a song in G major that only borrows one dark note, in autumn and winter', () => {
  for (const n of score.between(0, DURATION).filter(m => m.pitch > 0)) {
    const old = n.at >= CHAPTERS[6]!.start * DURATION;
    assert.ok(G_MAJOR.has(n.pitch % 12) || (old && n.pitch % 12 === 3), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.voice} ${n.pitch}`);
  }
});

test('the child has a music box; the song passes to flute and piano; the old keeper hears cello, choir and a slow heart', () => {
  const voices = (chapter: number) => new Set(score.between(CHAPTERS[chapter]!.start * DURATION + BAR_MS, (CHAPTERS[chapter]!.start + 0.09) * DURATION).filter(n => !SINGLE.has(n.part)).map(n => n.voice));
  assert.deepEqual([...voices(0)], ['bell']);
  for (const [chapter, voice] of [[1, 'harp'], [2, 'flute'], [4, 'piano'], [5, 'strings'], [6, 'cello'], [7, 'choir'], [8, 'timpani']] as const) {
    assert.ok(voices(chapter).has(voice), `${voice} in chapter ${chapter}`);
    assert.ok(!voices(chapter - 1).has(voice), `${voice} comes too early`);
  }
});

test('in the last winter the song rests on long notes', () => {
  const sung = (from: number) => score.between(from * DURATION, (from + 0.1) * DURATION).filter(n => n.voice === 'flute');
  const long = (notes: readonly Note[]) => notes.reduce((sum, n) => sum + n.ms, 0) / notes.length;
  assert.ok(long(sung(0.8)) > 1.6 * long(sung(0.4)));
});

test('there is something to hear in every bar, and more towards the end', () => {
  const perBar = (from: number) => Array.from({ length: 12 }, (_, b) => score.between(from + b * BAR_MS, from + (b + 1) * BAR_MS).length);
  const first = perBar(0), late = perBar(0.82 * DURATION);
  assert.ok(Math.min(...first) >= 5, `${first}`);
  assert.ok(Math.min(...late) > 1.5 * Math.max(...first.slice(1)), `${first} ${late}`);
});

test('the band keeps time: every note falls on a quarter of a second', () => {
  for (const n of score.between(0, DURATION).filter(m => !SINGLE.has(m.part))) assert.ok(Math.abs(n.at / 250 - Math.round(n.at / 250)) < 1e-6, `${n.part} at ${n.at}`);
});

test('asking in small pieces gives exactly the same music as asking once', () => {
  const pieces: string[] = [];
  for (let t = 250_000; t < 320_000; t += 137) pieces.push(...score.between(t, Math.min(320_000, t + 137)).map(key));
  assert.deepEqual(pieces.toSorted(), score.between(250_000, 320_000).map(key).toSorted());
});

test('each chapter adds an instrument and none falls silent', () => {
  let before = new Set<Part>();
  CHAPTERS.slice(0, 9).forEach(({ start }, k) => {
    const from = Math.ceil(start * DURATION / BAR_MS) * BAR_MS, now = parts(from, from + 16_000);
    for (const part of SINGLE) now.delete(part);
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});

test('a spark on every full second, two high notes for every bright star, a deep bell for every gem', () => {
  const notes = score.between(0, DURATION), at = (part: Part) => new Set(notes.filter(n => n.part === part).map(n => n.at)), sparks = at('sparks');
  for (let s = 1; s < DURATION / 1_000; s++) assert.ok(sparks.has(s * 1_000), `second ${s}`);
  for (let t = BRIGHT_EVERY_MS; t < DURATION; t += BRIGHT_EVERY_MS) assert.ok(at('stars').has(t), `star at ${t}`);
  assert.deepEqual(notes.filter(n => n.part === 'gems' && n.voice === 'bell').map(n => Math.round(n.at)), CHAPTERS.map(c => Math.round(c.start * DURATION)));
});

test('the last ten seconds climb', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});

test('at zero the music draws breath, opens with the new star into C major, and the alarm follows', () => {
  const after = score.between(DURATION, DURATION + 40_000).map(n => ({ ...n, at: n.at - DURATION })), opening = after.filter(n => n.at >= OPENS_MS && n.at < ALARM_FROM_MS);
  assert.ok(after.filter(n => n.at < OPENS_MS).length > 8);
  for (const voice of ['timpani', 'cymbal', 'choir', 'brass', 'bell', 'harp'] as const) assert.ok(opening.some(n => n.voice === voice), voice);
  assert.ok(opening.every(n => n.pitch === 0 || [0, 2, 4, 5, 7, 9, 11].includes(n.pitch % 12)), 'only notes that go with the alarm');
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
});

test('one minute has the same story', () => {
  const short = starMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
