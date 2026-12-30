import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Note, type Part } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { CUTS, HANGS_MS, LAST_CUT_MS, POSE_MS } from '../src/angel/combo.ts';
import { angelMusic } from '../src/angel/music.ts';
import { CHAPTERS, NOTES } from '../src/angel/story.ts';

const DURATION = 300_000, score = angelMusic(DURATION), after = score.between(DURATION, DURATION + 60_000).map(n => ({ ...n, at: n.at - DURATION }));
const SINGLE = new Set<Part>(['pieces', 'notes', 'gems', 'chime', 'climb']);

test('it is a song in D minor that leads home over A major', () => {
  const minor = new Set([2, 4, 5, 7, 9, 10, 0, 1]);
  for (const n of score.between(0, DURATION).filter(m => m.pitch > 0)) { assert.ok(minor.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`); assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.voice} ${n.pitch}`); }
});
test('one violin begins alone; every chapter one voice joins', () => {
  const parts = (chapter: number) => new Set(score.between(CHAPTERS[chapter]!.start * DURATION + BAR_MS, Math.min(DURATION - BUILD_UP_MS, (CHAPTERS[chapter]!.start + 0.09) * DURATION)).filter(n => !SINGLE.has(n.part)).map(n => n.part));
  const first = score.between(0, 25_000).filter(n => !SINGLE.has(n.part));
  assert.deepEqual([...new Set(first.map(n => n.voice))], ['violin']);
  for (let k = 1; k < 10; k++) assert.equal(parts(k).size, parts(k - 1).size + 1, `chapter ${k + 1}`);
});
test('every second a piece of the crystal rings, and with every tenth of a minute a note stays', () => {
  const rings = score.between(0, DURATION - BUILD_UP_MS).filter(n => n.part === 'pieces'), stays = score.between(0, DURATION).filter(n => n.part === 'notes');
  assert.ok(rings.length >= 285); assert.equal(stays.length, 2 * (NOTES - 1)); assert.equal(stays[0]!.at, 10_000);
});
test('every cut can be heard when it is seen', () => {
  for (const { ms } of CUTS) assert.ok(after.some(n => n.voice === 'blade' && Math.abs(n.at - ms) < 1), `${ms}`);
  const loud = (from: number, to: number) => after.filter(n => n.at >= from && n.at < to).length;
  assert.ok(loud(HANGS_MS + 100, LAST_CUT_MS - 260) <= 1, 'it holds its breath'); assert.ok(loud(LAST_CUT_MS - 5, LAST_CUT_MS + 5) >= 6);
});
test('the pose has its chord in D major, and the alarm has room', () => {
  const chord = after.filter(n => Math.abs(n.at - POSE_MS) < 1 && n.pitch > 0);
  assert.ok(chord.length > 12 && chord.every((n: Note) => [2, 6, 9].includes(n.pitch % 12)));
  assert.ok(after.filter(n => n.part !== 'alarm' && n.at > ALARM_FROM_MS && n.at < 12_000).length < 6);
  assert.ok(after.some(n => n.part === 'alarm'));
});
