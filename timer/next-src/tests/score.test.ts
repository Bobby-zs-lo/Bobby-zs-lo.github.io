import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { castleMusic, finaleNotesBetween } from '../src/castle/music.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';

const starts = [0, 0.1, 0.15, 0.3, 0.35, 0.55, 0.6, 0.65, 0.8, 0.97];
const DURATION = 300_000;
const score = castleMusic({ durationMs: DURATION, chapterStarts: starts, landings: [], hammerUntil: 0.985 });
const IN_KEY = new Set([0, 2, 4, 5, 7, 9, 11]);
const pitched = (n: Note) => n.pitch > 0;
const key = (n: Note) => `${Math.round(n.at * 10)}:${n.voice}:${n.pitch}`;

test('every note is in the key of C, in the build-up and the finale too', () => {
  for (const n of [...score.between(0, DURATION), ...finaleNotesBetween(0, 60_000)].filter(pitched)) {
    assert.ok(IN_KEY.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`);
    assert.ok(n.pitch >= 28 && n.pitch <= 103);
  }
});

test('asking in small pieces gives exactly the same music as asking once', () => {
  const whole = score.between(0, 60_000).map(key).toSorted();
  const pieces: string[] = [];
  for (let t = 0; t < 60_000; t += 137) pieces.push(...score.between(t, Math.min(60_000, t + 137)).map(key));
  assert.deepEqual(pieces.toSorted(), whole);
});

test('each chapter adds an instrument and none falls silent', () => {
  let before = new Set<Note['part']>();
  starts.forEach((s, k) => {
    const from = Math.ceil(s * DURATION / BAR_MS) * BAR_MS;
    const until = Math.min((starts[k + 1] ?? 1) * DURATION, DURATION - BUILD_UP_MS, from + 32_000);
    if (until - from < 8_000) return;                             // the last chapter of five minutes is all build-up
    const now = new Set<Note['part']>(score.between(from, until).map(n => n.part).filter(p => p !== 'chime'));
    for (const part of before) assert.ok(now.has(part), `chapter ${k}: ${part} is gone`);
    if (k > 0) assert.ok(now.size > before.size, `chapter ${k} adds nothing`);
    before = now;
  });
});

test('the hammer sounds on every full second', () => {
  const hits = score.between(0, 60_000).filter(n => n.voice === 'clink').map(n => n.at);
  assert.deepEqual(hits, Array.from({ length: 59 }, (_, i) => (i + 1) * 1000));
});

test('the last ten seconds climb, one step per second', () => {
  const climb = score.between(DURATION - BUILD_UP_MS, DURATION).filter(n => n.part === 'climb' && n.voice === 'bell').map(n => n.pitch);
  assert.ok(climb.length >= 10);
  assert.ok(climb.every((p, i) => i === 0 || p >= climb[i - 1]!));
});

test('music does not repeat itself bar for bar', () => {
  const bars = new Set<string>();
  for (let b = 60; b < 120; b++) bars.add(score.between(b * BAR_MS, (b + 1) * BAR_MS).filter(n => n.part === 'melody').map(n => `${n.at % BAR_MS}:${n.pitch}`).join());
  assert.ok(bars.size > 15, `${bars.size} different bars`);
});

test('the fanfare starts exactly at zero, on the same timeline', () => {
  const after = score.between(DURATION - 100, DURATION + 100);
  assert.ok(after.some(n => n.part === 'fanfare' && n.at === DURATION));
});

test('after the fanfare the alarm rises gently, repeats, and ends by itself', () => {
  const alarm = finaleNotesBetween(0, 600_000).filter(n => n.part === 'alarm');
  assert.ok(alarm[0]!.at >= ALARM_FROM_MS);
  const loud = (from: number) => Math.max(...alarm.filter(n => n.at >= from && n.at < from + 4_000).map(n => n.gain));
  assert.ok(loud(ALARM_FROM_MS) < loud(ALARM_FROM_MS + 12_000) * 0.7);
  assert.ok(alarm.at(-1)!.at > 60_000 && alarm.at(-1)!.at < 200_000);
});

test('stones can be heard landing, but never more than two per second', () => {
  const busy = castleMusic({ durationMs: 60_000, chapterStarts: [0], landings: Array.from({ length: 3000 }, (_, i) => i / 3000), hammerUntil: 1 });
  const thuds = busy.between(0, 50_000).filter(n => n.voice === 'thud').map(n => n.at);
  assert.ok(thuds.length > 60);
  thuds.forEach((t, i) => assert.ok(i === 0 || t - thuds[i - 1]! >= 450));
});
