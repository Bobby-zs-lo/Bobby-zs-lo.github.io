import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note, type Part } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { MEET_MS } from '../src/magpie/finale.ts';
import { LAMP_EVERY_MS } from '../src/magpie/heaven.ts';
import { FESTIVAL_FROM_MS, magpieMusic } from '../src/magpie/music.ts';
import { CHAPTERS } from '../src/magpie/story.ts';

const DURATION = 300_000, score = magpieMusic(DURATION);
const FIVE_NOTES = new Set([0, 2, 4, 7, 9]);
const SINGLE = new Set<Part>(['wings', 'chime', 'lotus', 'lamps', 'climb']);
const key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;
const parts = (from: number, to: number) => new Set(score.between(from, to).map(n => n.part));

test('every note belongs to the five notes of old Chinese tunes, in the range of small speakers and ears', () => {
  for (const n of score.between(0, DURATION + 60_000).filter(m => m.pitch > 0)) {
    assert.ok(FIVE_NOTES.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.pitch}`);
  }
});

test('it sounds like a festival: zither, bamboo flute, fiddle, drums, gongs and cymbals', () => {
  const all = new Set(score.between(0, DURATION).map(n => n.voice));
  for (const voice of ['zither', 'bamboo', 'erhu', 'tanggu', 'gong', 'cymbal'] as const) assert.ok(all.has(voice), voice);
  const early = new Set(score.between(0, DURATION * 0.4).map(n => n.voice));
  assert.ok(early.has('tanggu') && early.has('bamboo'), 'drums and flute do not wait until the end');
});

test('there is something to hear in every bar, and more towards the end', () => {
  const perBar = (from: number) => Array.from({ length: 12 }, (_, b) => score.between(from + b * BAR_MS, from + (b + 1) * BAR_MS).length);
  const first = perBar(0), late = perBar(0.82 * DURATION);
  assert.ok(Math.min(...first) >= 6, `${first}`);
  assert.ok(Math.min(...late) > 2 * Math.max(...first) * 0.8, `${first} ${late}`);
});

test('the band keeps time: every note falls on a 32nd of the bar', () => {
  const step = BAR_MS / 32;
  for (const n of score.between(0, DURATION).filter(m => !SINGLE.has(m.part))) assert.ok(Math.abs(n.at / step - Math.round(n.at / step)) < 1e-6, `${n.part} at ${n.at}`);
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

test('wings on every full second, a run on the zither for every lantern, a gong for every lotus that opens', () => {
  const notes = score.between(0, DURATION), at = (part: Part) => new Set(notes.filter(n => n.part === part).map(n => n.at));
  const wings = at('wings');
  for (let s = 1; s < DURATION / 1_000; s++) assert.ok(wings.has(s * 1_000), `second ${s}`);
  for (let t = LAMP_EVERY_MS; t < DURATION; t += LAMP_EVERY_MS) assert.ok(at('lamps').has(t), `lantern at ${t}`);
  assert.deepEqual(notes.filter(n => n.part === 'lotus' && n.voice === 'gong').map(n => n.at), CHAPTERS.map(c => c.start * DURATION));
});

test('the last ten seconds climb', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});

test('drums call them together, flute and fiddle meet when they do, then the festival breaks out, and the alarm follows', () => {
  const after = score.between(DURATION, DURATION + 40_000).map(n => ({ ...n, at: n.at - DURATION }));
  assert.ok(after.filter(n => n.voice === 'tanggu' && n.at < MEET_MS).length >= 6);
  for (const voice of ['bamboo', 'erhu'] as const) assert.ok(after.some(n => n.voice === voice && Math.abs(n.at - MEET_MS) < 300), voice);
  assert.ok(FESTIVAL_FROM_MS > MEET_MS);
  for (const voice of ['cracker', 'cymbal', 'tanggu', 'bamboo', 'zither'] as const) assert.ok(after.some(n => n.voice === voice && n.at >= FESTIVAL_FROM_MS && n.at < ALARM_FROM_MS), voice);
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
});

test('one minute has the same story', () => {
  const short = magpieMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
