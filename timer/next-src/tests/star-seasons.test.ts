import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Rgb } from '../src/render/color.ts';
import { seasonAt } from '../src/star/seasons.ts';

const at = (progress: number, finaleMs = 0) => seasonAt({ progress, finaleMs });
const [RED, GREEN, BLUE] = [0, 1, 2] as const, far = (a: Rgb, b: Rgb): number => Math.hypot(...a.map((v, k) => v - b[k]!));

test('the grass is green in spring and summer, golden in autumn, pale blue under the snow', () => {
  for (const p of [0, 0.2, 0.36, 0.52]) assert.ok(at(p).high[GREEN] > at(p).high[RED] && at(p).high[GREEN] > at(p).high[BLUE], `${p}`);
  assert.ok(at(0.70).high[RED] > at(0.70).high[GREEN] && at(0.70).high[GREEN] > at(0.70).high[BLUE]);
  assert.ok(at(0.95).high[BLUE] > at(0.95).high[RED]);
});

test('flowers open until high summer and are gone in winter', () => {
  assert.ok(at(0.1).flowers < at(0.32).flowers && at(0.32).flowers < at(0.52).flowers);
  assert.equal(at(0.52).flowers, 1);
  assert.equal(at(0.85).flowers, 0);
});

test('seasons pass into each other without a jump', () => {
  for (let k = 0; k < 1_000; k++) { const a = at(k / 1_000), b = at((k + 1) / 1_000); assert.ok(far(a.high, b.high) < 0.02 && far(a.low, b.low) < 0.02 && Math.abs(a.flowers - b.flowers) < 0.03, `${k}`); }
});

test('after zero the snow melts from the bed and everything is in flower again', () => {
  assert.ok(far(at(1, 1).high, at(1).high) < 0.01);
  const morning = at(1, 12_000);
  assert.ok(morning.high[GREEN] > morning.high[RED] && morning.flowers === 1);
});
