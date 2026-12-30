import { test } from 'node:test';
import assert from 'node:assert/strict';
import { frontAt, headAt, LONG, onRoad, ROAD_LONG, SEAL_AT, sealAt, TRAVEL } from '../src/dive/road.ts';
import { MID, SURFACE } from '../src/dive/water.ts';

const gap = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

test('the road is smooth, and its measure is its length', () => {
  let before = onRoad(0);
  for (let s = 0.25; s <= ROAD_LONG; s += 0.25) {
    const now = onRoad(s);
    assert.ok(Math.abs(gap(now.at, before.at) - 0.25) < 0.03, `step at ${s}`);
    assert.ok(gap(now.up, before.up) < 0.20 && gap(now.ahead, before.ahead) < 0.20, `turn at ${s}`);
    for (const [a, b] of [[now.up, now.ahead], [now.up, now.side], [now.side, now.ahead]] as const) assert.ok(Math.abs(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) < 1e-6);
    before = now;
  }
});

test('asleep it lies around the spire with its neck on the sea floor', () => {
  assert.ok(gap(onRoad(LONG).at, [0.35, -10.95, 6.15]) < 0.25, String(onRoad(LONG).at));
  assert.ok(gap(headAt(0).at, onRoad(LONG).at) < 1.1);
  for (let s = 4; s < 70; s += 1) { const [x, , z] = onRoad(s).at; assert.ok(Math.hypot(x - MID, z) > 2.7, `outside the spire at ${s}`); }
});

test('awake its head is high above the sea, with the neck right behind it', () => {
  const head = headAt(TRAVEL);
  assert.ok(head.at[1] > SURFACE + 5);
  assert.ok(gap(head.at, onRoad(ROAD_LONG).at) < 1.6);
});

test('the head follows the body all the way without a jump', () => {
  let before = headAt(0);
  for (let s = 0.2; s <= TRAVEL; s += 0.2) {
    const now = headAt(s);
    assert.ok(gap(now.at, before.at) < 0.45, `at ${s}`);
    assert.ok(Math.abs(now.pitch - before.pitch) < 0.2 && Math.cos(now.yaw - before.yaw) > 0.94, `turn at ${s}`);
    assert.ok(gap(now.at, onRoad(LONG + s).at) < 1.7, `neck at ${s}`);
    before = now;
  }
});

test('the nine seals of the body are in front: three on every coil, then eight in the water and one on the neck', () => {
  assert.equal(SEAL_AT.length, 9);
  for (let k = 0; k < 9; k++) {
    const asleep = sealAt(k, 0), awake = sealAt(k, 1);
    assert.ok(asleep.at[2] > 2 && asleep.out[2] > 0.6, `seal ${k} asleep ${asleep.at} ${asleep.out}`);
    assert.ok(awake.out[2] > 0.6, `seal ${k} awake`);
    if (k < 8) assert.ok(awake.at[2] > 1 && awake.at[1] < SURFACE); else assert.ok(awake.at[1] > SURFACE);
    for (let t = 0; t < 1; t += 0.002) assert.ok(gap(sealAt(k, t).at, sealAt(k, t + 0.002).at) < 0.7, `seal ${k} slides at ${t}`);
  }
});

test('the seam between stone and life reaches a seal with every tenth', () => {
  for (let k = 0; k < 9; k++) assert.ok(frontAt((k + 1) / 10) >= SEAL_AT[k]! && frontAt((k + 1) / 10) < SEAL_AT[k]! + 1.2, `seal ${k}`);
  assert.ok(frontAt(1) >= LONG);
  for (let i = 1; i <= 1_000; i++) assert.ok(frontAt(i / 1_000) > frontAt((i - 1) / 1_000), `${i}`);
});

test('the seam is hidden behind the spire for at most a quarter of any tenth', () => {
  for (let k = 0; k < 10; k++) {
    let hidden = 0;
    for (let i = 0; i < 200; i++) { const [x, , z] = onRoad(Math.min(LONG, frontAt((k + i / 200) / 10))).at; if (z < -1 && Math.abs(x - MID) < 3) hidden++; }
    assert.ok(hidden <= 50, `tenth ${k}: ${hidden / 2}%`);
  }
});
