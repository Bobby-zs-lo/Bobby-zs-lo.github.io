import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALARM_FROM_MS } from '../src/audio/score.ts';
import type { Vec3 } from '../src/core/place.ts';
import { dot3, long3, pointOf, sub3 } from '../src/core/rig.ts';
import { camAt, CUTS, HANGS_MS, LAST_CUT_MS, LEAPS_MS, POSE_MS, RISES_MS, SPIKES, TRAILS } from '../src/angel/combo.ts';
import { burstAt, cutPlace, halfAt } from '../src/angel/cage.ts';
import { bodyAt, dawnAt, dimAt, floatAt, nightAt, nightOpensAt, slashAt, songBack } from '../src/angel/finale.ts';
import { lifeOf } from '../src/angel/life.ts';
import { mechJoints, MECH_BONES, swordOf, type Body } from '../src/angel/mech.ts';
import { HOVERS_AT, STANDS } from '../src/angel/place.ts';
import { POSES, RISE } from '../src/angel/poses.ts';

const D = 300_000;
const body = (finaleMs: number): Body => bodyAt(lifeOf({ started: true, elapsedMs: D, durationMs: D, settleMs: 0, stoodAtMs: -1, finaleMs, calm: false, progress: 1, ambientMs: D + finaleMs }));
const STEP = 1000 / 60;

test('every joint is a real place at every moment, and the lower sole never sinks into the ice', () => {
  for (let ms = 0; ms < 9_000; ms += STEP) {
    const joints = mechJoints(body(ms));
    for (const name of MECH_BONES) { const { at, way, scale } = joints[name]; assert.ok([...at, ...way.flat(), scale].every(Number.isFinite), `${name} at ${ms}`); assert.ok(Math.abs(dot3(way[0], way[2])) < 1e-6 && Math.abs(long3(way[0]) - 1) < 1e-6, `${name} stays at right angles at ${ms}`); }
    for (const side of ['left', 'right'] as const) assert.ok(joints[`foot_${side}`].at[1] > 0.10, `the ${side} foot at ${ms.toFixed(0)}: ${joints[`foot_${side}`].at[1].toFixed(2)}`);
  }
});

test('nothing jumps: hands, feet and wings travel, but never from one place to another in one picture, except where the film is cut', () => {
  let before = mechJoints(body(1));
  for (let ms = 1 + STEP; ms < 9_000; ms += STEP) {
    const now = mechJoints(body(ms));
    if (ms >= RISES_MS && ms < RISES_MS + STEP) { before = now; continue; }
    for (const name of ['fist_left', 'fist_right', 'foot_left', 'foot_right', 'head', 'trunk'] as const) assert.ok(long3(sub3(now[name].at, before[name].at)) < 2.3, `${name} jumps ${long3(sub3(now[name].at, before[name].at)).toFixed(2)} at ${ms.toFixed(0)}`);
    before = now;
  }
});

/** The middle of a spike where it is cut. */
const waist = (k: number): Vec3 => { const { at, high, cutAt, lean } = SPIKES[k]!, x = at[0] - STANDS[0], z = at[2] - STANDS[2], r = Math.hypot(x, z), h = high * cutAt; return [at[0] - x / r * lean * h, h, at[2] - z / r * lean * h]; };
test('every spike of the cage is cut, on a beat or half a beat, and all have fallen before the pose', () => {
  assert.equal(SPIKES.length, 10);
  assert.deepEqual(CUTS.flatMap(c => c.spikes).toSorted((a, b) => a - b), SPIKES.map((_, k) => k));
  for (const c of CUTS) assert.equal(c.ms % 250, 0);
  for (const s of SPIKES) { assert.ok(s.risesMs + 350 < s.cutMs && s.fallsMs >= s.cutMs && s.fallsMs < POSE_MS - 1_000); assert.ok(long3(sub3(s.at, [STANDS[0], 0, STANDS[2]])) > 3, 'it stands around the mech, not in it'); }
  assert.ok(waist(0)[1] > 3);
});

test('both swords fight, each leaves light when it cuts, and at the last cut both', () => {
  assert.ok(CUTS.length >= 7);
  for (const hand of ['left', 'right', 'both'] as const) assert.ok(CUTS.some(c => c.hand === hand), hand);
  for (const { ms, hand } of CUTS) for (const side of hand === 'both' ? ['left', 'right'] as const : [hand]) assert.ok(TRAILS[side].some(([from, to]) => from < ms && to > ms + 80), `${side} at ${ms}`);
  assert.equal(CUTS.at(-1)!.ms, LAST_CUT_MS); assert.equal(CUTS.at(-1)!.hand, 'both');
});

test('the swords are fastest when they cut', () => {
  const speed = (ms: number, side: 'left' | 'right') => long3(sub3(swordOf(body(ms + 8), side)[1], swordOf(body(ms - 8), side)[1])) / 0.016;
  for (const { ms, hand } of CUTS) { const side = hand === 'both' ? 'left' : hand, near = Math.max(...[-70, -50, -30, -15, 0].map(d => speed(ms + d, side))); assert.ok(near > 25, `${ms}: ${near.toFixed(0)}`); }
  assert.ok(speed(4_650, 'left') < 3, 'and it holds its breath before the last one');
});

test('it leaps, hangs high in the air, dives and ends in the pose of the drawing before the alarm', () => {
  assert.ok(body(LEAPS_MS - 60).at[1] < 0.2); assert.ok(body(HANGS_MS + 400).at[1] > 6.5); assert.ok(body(LAST_CUT_MS + 20).at[1] < 0.1);
  const held = body(POSE_MS);
  assert.ok(POSE_MS < ALARM_FROM_MS); assert.deepEqual(held.pose.right.hand, RISE.right.hand); assert.ok(Math.abs(held.at[1] - HOVERS_AT) < 0.03 && held.yaw === 0);
  for (let ms = POSE_MS; ms < 30_000; ms += 250) assert.ok(long3(sub3(body(ms).at, held.at)) < 0.1, 'and it holds it');
  assert.deepEqual(POSES.rise.left, RISE.left);
});

test('the morning comes with the last cut, not before', () => {
  assert.equal(dawnAt(LAST_CUT_MS), 0); assert.equal(slashAt(LAST_CUT_MS), 0); assert.equal(slashAt(LAST_CUT_MS + 300), 1); assert.equal(dawnAt(ALARM_FROM_MS + 500), 1); assert.equal(floatAt(12_000), 1);
});

test('the camera is a real one, stays over the ice and never starts inside the mech', () => {
  for (let ms = 0; ms < 9_000; ms += STEP) { const { eye, aim, fov } = camAt(ms); assert.ok([...eye, ...aim, fov].every(Number.isFinite)); assert.ok(eye[1] > 0.6 && fov >= 40 && fov <= 75); assert.ok(long3(sub3(eye, pointOf(mechJoints(body(ms)).trunk, [0, 7, 0]))) > 4.2, `too near at ${ms.toFixed(0)}`); }
});

test('ten spikes of ice shoot up, stand until a sword cuts them, and fall apart in two', () => {
  assert.equal(SPIKES.length, 10);
  for (const spike of SPIKES) {
    const { risesMs, cutMs, fallsMs, high, cutAt } = spike, [low, top] = [0, 1].map(h => (ms: number) => halfAt(spike, h as 0 | 1, ms)) as [(ms: number) => ReturnType<typeof halfAt>, (ms: number) => ReturnType<typeof halfAt>];
    assert.equal(low(risesMs).shown, 0); assert.equal(top(risesMs - 1).high, 0); assert.ok(risesMs + 190 < cutMs, 'it stands before it is cut');
    for (const half of [low, top]) { assert.equal(half(cutMs - 1).high, high); assert.equal(half(cutMs - 1).hot, 0); assert.equal(half(cutMs).hot, 1); assert.equal(half(fallsMs + 2_000).shown, 0); }
    assert.deepEqual(low(fallsMs).joint, top(fallsMs).joint, 'whole until it falls'); assert.ok(top(fallsMs + 700).joint.at[1] < top(fallsMs + 100).joint.at[1]);
    assert.ok(Math.abs(cutPlace(spike)[1] - high * cutAt) < 0.12 * high); assert.equal(burstAt(spike, risesMs - 1), 0); assert.equal(burstAt(spike, risesMs), 1); assert.equal(burstAt(spike, risesMs + 700), 0);
  }
});

test('everything behind the fight is dimmed while the camera flies, and only then', () => {
  assert.equal(dimAt(0), 0); assert.ok(dimAt(3_500) > 0.95); for (const ms of [POSE_MS, 12_000]) assert.equal(dimAt(ms), 0, `${ms}`);
  for (let ms = 0; ms < 8_000; ms += STEP) assert.ok(dimAt(ms) >= 0 && dimAt(ms) <= 1 && Math.abs(dimAt(ms + STEP) - dimAt(ms)) < 0.08, `softly at ${ms}`);
  assert.equal(nightOpensAt(LAST_CUT_MS), 0); assert.equal(nightOpensAt(ALARM_FROM_MS + 500), 1); assert.equal(songBack(LAST_CUT_MS), 0); assert.equal(songBack(12_000), 1);
});
test('it fights as a figure in moonlight, from before the first blow to the last cut, and shines again in the pose', () => {
  for (const ms of [0, 1_000, LAST_CUT_MS + 200, POSE_MS, 12_000]) assert.equal(nightAt(ms), 0, `${ms}`);
  for (const { ms } of CUTS.slice(0, -1)) assert.equal(nightAt(ms - 100), 1, `the blow at ${ms}`);
  for (let ms = 0; ms < 8_000; ms += STEP) assert.ok(Math.abs(nightAt(ms + STEP) - nightAt(ms)) < 0.2, `softly at ${ms}`);
});
