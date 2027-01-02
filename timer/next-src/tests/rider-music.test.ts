import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS, type Part } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { REARS_MS, TOUCH_MS } from '../src/rider/finale.ts';
import { riderMusic } from '../src/rider/music.ts';
import { CHAPTERS, gatesBetween } from '../src/rider/story.ts';

const DURATION = 300_000, score = riderMusic(DURATION), after = score.between(DURATION, DURATION + 60_000).map(n => ({ ...n, at: n.at - DURATION }));
const SINGLE = new Set<Part>(['steps', 'gongs', 'chime', 'climb']);
const inBand = (chapter: number) => score.between(CHAPTERS[chapter]!.start * DURATION + BAR_MS, Math.min(DURATION - BUILD_UP_MS, (CHAPTERS[chapter]!.start + 0.09) * DURATION)).filter(n => !SINGLE.has(n.part));

test('it is a ride in E minor, and nothing is too low or too high for a small loudspeaker', () => {
  const minor = new Set([4, 6, 7, 9, 11, 0, 2, 3]);
  for (const n of score.between(0, DURATION).filter(m => m.pitch > 0)) { assert.ok(minor.has(n.pitch % 12), `${n.voice} plays ${n.pitch} at ${n.at}`); assert.ok(n.pitch >= 28 && n.pitch <= 103, `${n.voice} ${n.pitch}`); }
});
test('every age brings its own instrument, which nobody has played before', () => {
  for (let k = 1; k < CHAPTERS.length; k++) {
    const before = new Set(inBand(k - 1).map(n => n.voice)), now = new Set(inBand(k).map(n => n.voice));
    for (const voice of before) assert.ok(now.has(voice), `${voice} falls silent in ${CHAPTERS[k]!.name}`);
    assert.ok([...now].some(v => !before.has(v)), `nothing new in ${CHAPTERS[k]!.name}`);
    assert.equal(new Set(inBand(k).map(n => n.part)).size, k + 1, CHAPTERS[k]!.name);
  }
});
test('it gallops from the first bar: long, short, short, on every beat', () => {
  const low = score.between(0, BAR_MS).filter(n => n.voice === 'bass').map(n => n.at);
  assert.deepEqual(low, [0, 250, 375, 500, 750, 875, 1_000, 1_250, 1_375, 1_500, 1_750, 1_875]);
});
test('every second ticks, and every gate can be heard when he rides through', () => {
  const ticks = score.between(0, DURATION).filter(n => n.part === 'steps').map(n => n.at);
  assert.deepEqual(ticks, Array.from({ length: 299 }, (_, k) => (k + 1) * 1_000));
  const rings = score.between(0, DURATION).filter(n => n.part === 'gongs');
  for (const { ms, age } of gatesBetween(DURATION, 0, DURATION)) {
    const here = rings.filter(n => Math.abs(n.at - ms) < 1).length; assert.ok(here > 0, `silence at ${ms}`);
    if (age) assert.ok(rings.some(n => n.voice === 'gust' && n.at < ms && n.at > ms - 1_000), `no wind before ${ms}`);
  }
});
test('the gallop comes to rest, he rears, and the lance meets the first star in E major', () => {
  const hooves = after.filter(n => n.voice === 'thud' && n.at < REARS_MS).map(n => n.at), gaps = hooves.slice(1).map((ms, k) => ms - hooves[k]!);
  assert.ok(hooves.length >= 6 && gaps.at(-1)! > gaps[0]! * 1.8, 'the hooves slow down');
  const chord = after.filter(n => Math.abs(n.at - TOUCH_MS) < 1 && n.pitch > 0);
  assert.ok(chord.length > 12 && chord.every(n => [4, 8, 11].includes(n.pitch % 12)), 'E major');
  assert.ok(after.filter(n => n.at > TOUCH_MS - 320 && n.at < TOUCH_MS - 5 && n.voice !== 'gust').length <= 1, 'it holds its breath');
});
test('the alarm has room', () => {
  assert.ok(after.filter(n => n.part !== 'alarm' && n.at > ALARM_FROM_MS && n.at < 12_000).length < 6); assert.ok(after.some(n => n.part === 'alarm'));
});
test('a short timer and a long one have their gates and their end, too', () => {
  for (const duration of [10_000, 60_000, 3_600_000]) {
    const own = riderMusic(duration), notes = own.between(0, duration);
    assert.ok(notes.every(n => n.at >= 0 && n.at < duration && n.gain > 0 && n.ms > 0)); assert.ok(own.between(duration, duration + 5_000).length > 30);
  }
});
