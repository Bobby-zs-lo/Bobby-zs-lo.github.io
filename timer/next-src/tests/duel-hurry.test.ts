// The picture may never flicker (WCAG 2.3.1): what rushes past is dimmed, softly
// and in time, and a blow pushes the camera once instead of shaking it.
import assert from 'node:assert/strict';
import test from 'node:test';
import { ALL_SHOTS } from '../src/duel/director.ts';
import { kickAt, type Shot } from '../src/duel/film.ts';
import { behind, createHurry, dashAt, hurryAt, prepareOne } from '../src/duel/hurry.ts';

const named = (name: string): Shot => { const shot = ALL_SHOTS.find(s => s.name === name); assert.ok(shot, `there is no shot "${name}"`); return shot; };
const along = (shot: Shot, stepMs = 20): readonly number[] => Array.from({ length: Math.floor(shot.ms / stepMs) + 1 }, (_, i) => i * stepMs);
const RATES = [hurryAt, dashAt] as const;

test('hurry and dash stay between 0 and 1 in every shot', () => {
  for (const shot of ALL_SHOTS) for (const rate of RATES) for (const ms of along(shot)) {
    const v = rate(shot, ms);
    assert.ok(v >= 0 && v <= 1, `${shot.name} at ${ms}: ${v}`);
  }
});

test('hurry and dash never jump, so that dimming is no flash itself', () => {
  for (const shot of ALL_SHOTS) for (const rate of RATES) along(shot).reduce((before, ms) => {
    const v = rate(shot, ms);
    assert.ok(Math.abs(v - before) < 0.08, `${shot.name} at ${ms}: from ${before} to ${v}`);
    return v;
  }, rate(shot, 0));
});

test('all is dimmed while the fighter whirls up the giant, and bright while they gather strength', () => {
  assert.ok(hurryAt(named('whirl'), 1_500) > 0.95);
  assert.ok(hurryAt(named('last breath'), 5_000) < 0.2);
  assert.ok(dashAt(named('last breath'), 5_000) < 0.05);
});

test('a shot with many lights is never brighter than it says itself', () => {
  const shot = named('through the fire');
  assert.ok(shot.dim !== undefined && shot.dim > 0.5);
  for (const ms of along(shot)) assert.ok(hurryAt(shot, ms) >= shot.dim!);
});

test('hurry is the same whenever it is asked, and by whom', () => {
  const shot = named('combo'), first = along(shot, 100).map(ms => hurryAt(shot, ms)), other = createHurry(behind);
  assert.deepEqual([...along(shot, 100)].reverse().map(ms => other(shot, ms)).reverse(), first);
});

test('every shot is prepared once, one at a time', () => {
  const asked: string[] = [], shots = ALL_SHOTS.slice(0, 3).map(shot => ({ ...shot, get camera() { asked.push(shot.name); return shot.camera; } }));
  for (let k = 0; k < 3; k++) { const before = new Set(asked).size; prepareOne(shots); assert.equal(new Set(asked).size, before + 1); }
  const all = asked.length;
  prepareOne(shots);
  assert.equal(asked.length, all);
});

test('hurry holds beyond both ends of a shot', () => {
  const shot = named('whirl');
  assert.equal(hurryAt(shot, -500), hurryAt(shot, 0));
  assert.equal(hurryAt(shot, shot.ms + 5_000), hurryAt(shot, shot.ms + 5_100));
});

test('a blow pushes the camera once: out, back, and still', () => {
  const one = { hits: [{ ms: 1_000, on: 'core', force: 1, hurts: true }] } as const, size = (ms: number): number => Math.hypot(...kickAt(one, ms)), steps = Array.from({ length: 100 }, (_, i) => size(1_000 + i * 10));
  assert.equal(size(999), 0);
  assert.equal(size(2_000), 0);
  const top = steps.indexOf(Math.max(...steps));
  assert.ok(top > 0 && top < 20, `the push is strongest after ${top * 10} ms`);
  for (let i = 1; i <= top; i++) assert.ok(steps[i]! >= steps[i - 1]!, `it trembles on its way out at ${i * 10} ms`);
  for (let i = top + 1; i < steps.length; i++) assert.ok(steps[i]! <= steps[i - 1]! + 1e-9, `it trembles on its way back at ${i * 10} ms`);
});
