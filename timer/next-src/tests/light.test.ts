import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NIGHTFALL_MS, lightAt } from '../src/castle/light.ts';

test('it is day at the start, sunset near the end, and night in the finale', () => {
  assert.equal(lightAt(0, 0).night, 0);
  assert.equal(lightAt(0.6, 0).night, 0);
  assert.ok(lightAt(0.915, 0).night > 0.5 && lightAt(0.915, 0).night < 0.8);
  assert.equal(lightAt(1, NIGHTFALL_MS).night, 1);
});

test('the light never jumps, so nothing flashes', () => {
  const bright = (p: number, f: number) => { const l = lightAt(p, f); return l.sunStrength + l.ambientStrength + l.skyMid[0] + l.skyMid[1] + l.skyMid[2]; };
  for (let p = 0; p < 1; p += 0.001) assert.ok(Math.abs(bright(p + 0.001, 0) - bright(p, 0)) < 0.08, `at ${p}`);
  for (let f = 0; f < NIGHTFALL_MS; f += 16) assert.ok(Math.abs(bright(1, f + 16) - bright(1, f)) < 0.12, `at ${f} ms`);
});

test('the sun moves across the sky and its direction always has length 1', () => {
  assert.ok(lightAt(0.9, 0).sunFrom[1] < lightAt(0.1, 0).sunFrom[1]);
  for (let p = 0; p <= 1; p += 0.05) assert.ok(Math.abs(Math.hypot(...lightAt(p, 0).sunFrom) - 1) < 1e-9);
});
