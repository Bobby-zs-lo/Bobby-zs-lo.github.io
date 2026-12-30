import { test } from 'node:test';
import assert from 'node:assert/strict';
import { againAt, dawnAt, meltAt, newStarAt, openAt, sinkAt, stillOr, wreathAt } from '../src/star/finale.ts';
import { lightAt } from '../src/star/light.ts';

/** Goes from one value to another without a jump, and only one way. */
function goes(f: (ms: number) => number, from: number, to: number, most = 0.02): void {
  assert.equal(f(0), from);
  let before = from;
  for (let ms = 0; ms < 16_000; ms += 16) { const now = f(ms); assert.ok(Math.abs(now - before) < most && (now - before) * (to - from) >= -1e-9, `${f.name} at ${ms}: ${before} to ${now}`); before = now; }
  assert.ok(Math.abs(before - to) < 1e-6, `${f.name} ends at ${before}`);
}

test('the star sinks together, opens slowly into rings of light, and leaves a small new star', () => {
  goes(sinkAt, 1, 0); goes(openAt, 0, 1); goes(newStarAt, 0, 1);
  assert.ok(openAt(1_000) < 0.02 && openAt(3_000) < 0.6, 'no flash');
  assert.ok(newStarAt(2_500) > 0.3, 'before the old light is gone the new one shines');
});

test('snow melts, the keeper is a child again, the tree blossoms, a new day dawns, in this order', () => {
  goes(meltAt, 0, 1); goes(againAt, 0, 1); goes(dawnAt, 0, 1);
  const half = (f: (ms: number) => number): number => { let ms = 0; while (f(ms) < 0.5) ms += 10; return ms; };
  assert.ok(half(meltAt) < half(againAt) + 1_000 && half(againAt) < 5_000);
  assert.equal(wreathAt(0), 0); assert.equal(wreathAt(12_000), 0);
  assert.ok(wreathAt(half(againAt)) > 0.8, 'light hides the change');
});

test('with reduced motion the end is one picture: the new star over the child', () => {
  assert.equal(stillOr(0, true), 0); assert.equal(stillOr(5_000, false), 5_000);
  for (const ms of [1, 5_000, 90_000]) { const still = stillOr(ms, true); assert.ok(openAt(still) > 0.9 && againAt(still) === 1 && newStarAt(still) === 1); }
});

test('the light never jumps, from blue to white, gold, orange and red', () => {
  const values = (p: number, ms = 0): number[] => Object.values(lightAt(p, ms)).flat() as number[];
  let before = values(0);
  for (let k = 1; k <= 1_000; k++) { const now = values(k / 1_000); now.forEach((v, i) => assert.ok(Math.abs(v - before[i]!) < 0.08, `value ${i} at ${k}`)); before = now; }
  for (let ms = 0; ms < 12_000; ms += 16) { const now = values(1, ms); now.forEach((v, i) => assert.ok(Math.abs(v - before[i]!) < 0.08, `value ${i} at zero + ${ms}`)); before = now; }
  const { crownIn: young, star1: blue } = lightAt(0, 0), { star2: red } = lightAt(1, 0);
  assert.ok(blue[2] > blue[0] && young[2] >= young[0] && red[0] > 4 * red[2]);
});
