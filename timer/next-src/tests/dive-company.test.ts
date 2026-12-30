import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diverAt, DIVERS, fishAt, FISH, jelliesAt, mantaAt } from '../src/dive/company.ts';
import { lightAt } from '../src/dive/light.ts';
import { tideOf, type TideState } from '../src/dive/tide.ts';
import { MID, SURFACE } from '../src/dive/water.ts';

const gap = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const tide = (elapsedMs: number, more: Partial<TideState> = {}) => tideOf({ started: true, progress: elapsedMs / 300_000, elapsedMs, durationMs: 300_000, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true, ...more });
const present = (ms: number) => FISH.filter((_, i) => fishAt(i, tide(ms)) !== null).length;

test('more and more fish, and none leaves', () => {
  let before = present(0);
  assert.ok(before >= 8);
  for (let ms = 5_000; ms <= 300_000; ms += 5_000) { const now = present(ms); assert.ok(now >= before, `${ms}`); before = now; }
  assert.equal(before, FISH.length);
});

test('new company comes with its chapter: the manta, the jellies', () => {
  assert.equal(mantaAt(tide(89_000)), null); assert.notEqual(mantaAt(tide(91_000)), null);
  assert.equal(jelliesAt(tide(179_000)).length, 0); assert.ok(jelliesAt(tide(200_000)).length >= 5);
});

test('everyone swims smoothly, stays in the water and outside the spire', () => {
  for (const from of [0, 58_000, 118_000, 148_000, 238_000, 296_000]) {
    let before = tide(from);
    for (let ms = from + 50; ms < from + 4_000; ms += 50) {
      const now = tide(Math.min(ms, 300_000), ms > 300_000 ? { finaleMs: ms - 300_000, ambientMs: ms } : {});
      FISH.forEach((_, i) => { const a = fishAt(i, before), b = fishAt(i, now); if (!a || !b) return; assert.ok(gap(a.at, b.at) < 0.8, `fish ${i} at ${ms}: ${gap(a.at, b.at)}`); assert.ok(b.at[1] < SURFACE - 0.2 && Math.hypot(b.at[0] - MID, b.at[2]) > 2.6, `fish ${i} at ${ms}: ${b.at}`); });
      DIVERS.forEach((_, k) => { const a = diverAt(k, before), b = diverAt(k, now); assert.ok(gap(a.at, b.at) < 0.45, `diver ${k} at ${ms}: ${gap(a.at, b.at)}`); assert.ok(b.at[1] < SURFACE - 1.5 && Math.hypot(b.at[0] - MID, b.at[2]) > 5.0, `diver ${k} at ${ms}: ${b.at}`); });
      const a = mantaAt(before), b = mantaAt(now); if (a && b) assert.ok(gap(a.at, b.at) < 0.4, `manta at ${ms}`);
      before = now;
    }
  }
});

test('with reduced motion everyone keeps still', () => {
  const a = tide(100_000, { calm: true }), b = tide(100_500, { calm: true });
  FISH.forEach((_, i) => assert.deepEqual(fishAt(i, a), fishAt(i, b)));
  assert.deepEqual(diverAt(0, a), diverAt(0, b));
});

const values = (p: number, f: number) => Object.values(lightAt(p, f)).flat() as number[];
test('the light changes softly from day over a copper sunset to night, and to the moonlight of the end', () => {
  let before = values(0, 0);
  for (let i = 1; i <= 1_000; i++) { const now = values(i / 1_000, 0); now.forEach((v, k) => assert.ok(Math.abs(v - before[k]!) < 0.03, `value ${k} at ${i}`)); before = now; }
  for (let ms = 20; ms <= 20_000; ms += 20) { const now = values(1, ms); now.forEach((v, k) => assert.ok(Math.abs(v - before[k]!) < 0.05, `value ${k} at ${ms} ms`)); before = now; }
});
test('the sun only sinks, the stars only come out', () => {
  for (let i = 1; i <= 200; i++) { const a = lightAt((i - 1) / 200, 0), b = lightAt(i / 200, 0); assert.ok(b.sunUp <= a.sunUp && b.stars >= a.stars && b.moon >= a.moon, `${i}`); }
});
