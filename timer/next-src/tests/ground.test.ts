import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FALL_ANGLE, MOAT_IN, MOAT_OUT, edgeAt, groundY, noise2, superR } from '../src/castle/ground.ts';

test('the castle stands on level ground', () => {
  for (const [x, z] of [[0, 0], [4.5, 4.5], [-4.5, 4.5], [5.33, 5.33], [0, 6]] as const) assert.ok(Math.abs(groundY(x, z)) < 0.01, `${x},${z}`);
});

test('the moat lies lower than both banks', () => {
  const middle = (MOAT_IN + MOAT_OUT) / 2;
  assert.ok(groundY(0, middle) < -0.8);
  assert.ok(groundY(0, 9) > -0.05);
});

test('the island is roomiest on the side that faces the viewer, and always wider than the moat', () => {
  const view = 32 * Math.PI / 180;
  assert.ok(edgeAt(view) > edgeAt(view + Math.PI) + 1.5);
  for (let a = 0; a < 6.28; a += 0.05) assert.ok(edgeAt(a) > MOAT_OUT + 0.6);
  assert.ok(superR(FALL_ANGLE, edgeAt(FALL_ANGLE)) > 9);
});

test('noise is smooth, repeatable and between 0 and 1', () => {
  for (let i = 0; i < 300; i++) {
    const v = noise2(i * 0.37, i * 0.11, 3);
    assert.ok(v >= 0 && v <= 1);
    assert.ok(Math.abs(noise2(i * 0.37 + 0.001, i * 0.11, 3) - v) < 0.01);
  }
});
