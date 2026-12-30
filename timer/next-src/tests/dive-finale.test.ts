import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bellAt, chainAt, shipAt, VESSEL_SIZE } from '../src/dive/craft.ts';
import { ARRIVED_MS, cameraRise, headAlive, moonGrows, SPLASHES, stillOr, stirredAt, swamTo } from '../src/dive/finale.ts';
import { headAt, TRAVEL } from '../src/dive/road.ts';
import { tideOf, type TideState } from '../src/dive/tide.ts';
import { SURFACE } from '../src/dive/water.ts';

const gap = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const tide = (elapsedMs: number, more: Partial<TideState> = {}) => tideOf({ started: true, progress: elapsedMs / 300_000, elapsedMs, durationMs: 300_000, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true, ...more });

test('at zero nothing jumps: the finale begins where the last second ended', () => {
  assert.equal(swamTo(0), 0); assert.equal(cameraRise(0), 0); assert.equal(headAlive(0), 0);
  assert.ok(gap(bellAt(tide(300_000)).at, bellAt(tide(300_000, { finaleMs: 1, ambientMs: 300_001 })).at) < 0.02);
});

test('Barcarole swims once along its road and stays above the sea', () => {
  let before = 0;
  for (let ms = 0; ms <= 60_000; ms += 20) { const now = swamTo(ms); assert.ok(now >= before && now - before < 0.45, `${ms}`); before = now; }
  assert.equal(swamTo(ARRIVED_MS), TRAVEL);
  assert.ok(ARRIVED_MS < 10_000);
});

test('it slows down before it rises out of the water', () => {
  const pace = (ms: number) => swamTo(ms + 50) - swamTo(ms - 50);
  assert.ok(pace(SPLASHES[0]!.fromMs) < 0.8 * pace(2_600));
});

test('nothing flickers: whatever moves fast moves in cloudy water and before the great moon', () => {
  const fastest = 0.35 * TRAVEL / 1_000;
  for (let ms = 2_200; ms < ARRIVED_MS - 300; ms += 20) assert.equal(stirredAt(ms), 1, `${ms}`);
  for (let ms = 0; ms < 60_000; ms += 20) if (stirredAt(ms) < 0.9) assert.ok(swamTo(ms + 10) - swamTo(ms - 10) < fastest * 20, `${ms}`);
  assert.ok(moonGrows(ARRIVED_MS - 900) === 0 && moonGrows(ARRIVED_MS + 1_500) === 1);
  assert.ok(stirredAt(0) === 0 && stirredAt(ARRIVED_MS + 1_100) === 0);
});

test('it lifts the bell from the sea floor and carries it into the moonlight', () => {
  const end = tide(300_000, { finaleMs: 12_000, ambientMs: 312_000 }), bell = bellAt(end), head = headAt(TRAVEL);
  assert.ok(bell.at[1] > SURFACE + 7);
  assert.ok(gap(bell.at, head.at) < 4.2 && bell.at[1] > head.at[1] + 2.5);
  let before = bellAt(tide(300_000));
  for (let ms = 20; ms < 12_000; ms += 20) { const now = bellAt(tide(300_000, { finaleMs: ms, ambientMs: 300_000 + ms })); assert.ok(gap(now.at, before.at) < 1.25, `at ${ms}: ${gap(now.at, before.at)}`); before = now; }
});

test('the body breaks the surface more than once, first the head', () => {
  assert.ok(SPLASHES.length >= 3);
  SPLASHES.forEach((s, k) => { assert.ok(s.fromMs > 1_000 && s.fromMs < ARRIVED_MS); if (k > 0) assert.ok(s.fromMs > SPLASHES[k - 1]!.fromMs); });
});

test('with reduced motion the end is one picture: head up, bell on its brow', () => {
  assert.equal(stillOr(0, true), 0);
  for (const ms of [1, 5_000, 90_000]) assert.ok(stillOr(ms, true) >= ARRIVED_MS);
  assert.equal(stillOr(5_000, false), 5_000);
});

test('the chain hangs from the ship to the bell while it sinks, and grows with every second', () => {
  let before = 0;
  for (let ms = 0; ms <= 300_000; ms += 10_000) {
    const now = tide(ms), links = chainAt(now), top = bellAt(now), ship = shipAt(now);
    assert.ok(links.length >= before && links.length <= 80, `${links.length} links at ${ms}`); before = links.length;
    assert.ok(gap(links[0]!.at, [top.at[0], top.at[1] + 5.2 * VESSEL_SIZE, top.at[2]]) < 0.5);
    assert.ok(Math.abs(links.at(-1)!.at[1] - SURFACE) < 0.6 && Math.abs(links.at(-1)!.at[0] - ship.at[0]) < 1);
  }
  assert.ok(before > 40);
});

test('the bell never leaves the water before zero and never touches the sleeper', () => {
  for (let ms = 0; ms <= 300_000; ms += 5_000) { const { at } = bellAt(tide(ms)); assert.ok(at[1] < 4.3 && at[1] > -6.8 && at[0] > 5.3); }
});
