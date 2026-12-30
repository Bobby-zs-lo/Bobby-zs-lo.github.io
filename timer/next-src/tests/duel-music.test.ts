import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note, type Part } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { BREAKS_MS, duelMusic } from '../src/duel/music.ts';
import { CHAPTERS } from '../src/duel/story.ts';

const DURATION = 300_000, score = duelMusic(DURATION);
const SINGLE = new Set<Part>(['blades', 'blows', 'roars', 'swords', 'chime', 'climb']);
const A_MINOR = new Set([9, 11, 0, 2, 4, 5, 7]), key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;
const parts = (from: number, to: number) => new Set(score.between(from, to).map(n => n.part));

test('it is a battle in A minor that only borrows the sharp seventh', () => {
  for (const n of score.between(0, DURATION).filter(m => m.pitch > 0 && !SINGLE.has(m.part))) {
    assert.ok(A_MINOR.has(n.pitch % 12) || n.pitch % 12 === 8, `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.voice} ${n.pitch}`);
  }
});
test('drums from the first bar on, then one instrument more per chapter, and none falls silent', () => {
  assert.deepEqual([...new Set(score.between(0, 2 * BAR_MS).filter(n => !SINGLE.has(n.part)).map(n => n.voice))].toSorted(), ['bass', 'drum', 'snare']);
  let before = new Set<Part>();
  CHAPTERS.slice(0, 9).forEach(({ start }, k) => {
    const from = Math.ceil(start * DURATION / BAR_MS) * BAR_MS, now = parts(from, from + 28_000);
    for (const part of SINGLE) now.delete(part);
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});
test('the guitar leads from the third chapter on, first with the theme and then freely', () => {
  const lead = (from: number, to: number) => score.between(from, to).filter(n => n.part === 'melody');
  assert.equal(lead(0, 0.2 * DURATION).length, 0);
  const theme = lead(64 * BAR_MS, 80 * BAR_MS).map(n => n.pitch), free = lead(80 * BAR_MS, 96 * BAR_MS).map(n => n.pitch);
  assert.ok(theme.length > 30 && free.length > 30);
  assert.notDeepEqual(theme, free);
});
test('the band keeps time: every note falls on an eighth of a second', () => {
  for (const n of score.between(0, DURATION).filter(m => !SINGLE.has(m.part))) assert.ok(Math.abs(n.at / 125 - Math.round(n.at / 125)) < 1e-6, `${n.part} at ${n.at}`);
});
test('a blade on every full second, a heavy blow every ten, a roar with every wound, a sword of light in each of the last seconds', () => {
  const notes = score.between(0, DURATION), at = (part: Part) => new Set(notes.filter(n => n.part === part).map(n => n.at)), blades = at('blades'), blows = at('blows'), roars = at('roars'), swords = at('swords');
  for (let s = 1; s < DURATION / 1_000; s++) assert.ok(blades.has(s * 1_000), `second ${s}`);
  for (let t = 10_000; t < DURATION; t += 10_000) assert.ok(blows.has(t), `blow at ${t}`);
  for (let c = 1; c < CHAPTERS.length; c++) assert.ok(roars.has(CHAPTERS[c]!.start * DURATION), `roar in chapter ${c}`);
  for (let left = 9; left >= 1; left--) assert.ok(swords.has(DURATION - left * 1_000), `${left} seconds left`);
});
test('there is more to hear towards the end, but never too much for a phone', () => {
  const perBar = (from: number) => Array.from({ length: 12 }, (_, b) => score.between(from + b * BAR_MS, from + (b + 1) * BAR_MS).length), first = perBar(0), late = perBar(0.82 * DURATION);
  assert.ok(Math.min(...first) >= 10, `${first}`);
  assert.ok(Math.min(...late) > 1.5 * Math.max(...first), `${first} ${late}`);
  assert.ok(Math.max(...late) < 110, `${late}`);
});
test('asking in small pieces gives exactly the same music as asking once', () => {
  const pieces: string[] = [];
  for (let t = 250_000; t < 320_000; t += 137) pieces.push(...score.between(t, Math.min(320_000, t + 137)).map(key));
  assert.deepEqual(pieces.toSorted(), score.between(250_000, 320_000).map(key).toSorted());
});
test('the last ten seconds climb', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10 && climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});
test('one cut at zero, a breath of silence, then the giant breaks and the music turns to C major', () => {
  const after = score.between(DURATION, DURATION + 40_000).map(n => ({ ...n, at: n.at - DURATION }));
  assert.deepEqual([...new Set(after.filter(n => n.at < BREAKS_MS - 100).map(n => n.voice))].toSorted(), ['blade', 'shing']);
  const opening = after.filter(n => n.at >= BREAKS_MS && n.at < ALARM_FROM_MS && n.pitch > 0);
  for (const voice of ['timpani', 'lead', 'choir', 'brass', 'strings'] as const) assert.ok(opening.some(n => n.voice === voice), voice);
  assert.ok(opening.every(n => A_MINOR.has(n.pitch % 12)), 'only notes that go with the alarm');
  assert.ok(after.some(n => n.part === 'alarm' && n.at === ALARM_FROM_MS));
});
test('one minute has the same story', () => {
  const short = duelMusic(60_000).between(0, 60_000);
  assert.ok(short.length > 300 && short.every(n => Number.isFinite(n.at) && n.gain > 0 && n.gain < 1));
});
