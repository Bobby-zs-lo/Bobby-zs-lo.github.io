import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Vec3 } from '../src/core/place.ts';
import { scarfOf, tailsOf, TAILS, type Air } from '../src/duel/cloth.ts';
import { fighterJoints, type Body } from '../src/duel/fighter.ts';
import { POSES } from '../src/duel/poses.ts';
import { long3, sub3 } from '../src/core/rig.ts';

const body: Body = { at: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, scale: 1, pose: POSES.stand }, joints = fighterJoints(body);
const air = (past: (ago: number) => Vec3, seconds = 0): Air => ({ past, wind: [0, 0, 0], seconds });
const middle = (list: readonly { readonly at: readonly Vec3[] }[]): Vec3 => { const ends = list.map(s => s.at.at(-1)!); return [0, 1, 2].map(i => ends.reduce((n, e) => n + e[i]!, 0) / ends.length) as unknown as Vec3; };

test('the tails hang down when the fighter stands, and trail behind when they run', () => {
  const still = middle(tailsOf(joints.skirt, air(() => [0, 0, 0]))), running = middle(tailsOf(joints.skirt, air(ago => [0, 0, -ago * 0.008])));
  assert.ok(still[1] < joints.skirt.at[1] - 0.25, 'hang down');
  assert.ok(running[2] < still[2] - 0.2 && running[1] > still[1] + 0.1, 'trail behind, and higher');
});

test('cloth keeps its length however fast it is', () => {
  for (const speed of [0, 0.01, 0.5]) for (const seconds of [0, 3.7]) {
    const a = air(ago => [ago * speed, 0, 0], seconds);
    tailsOf(joints.skirt, a).forEach(({ at }, i) => assert.ok(Math.abs(at.slice(1).reduce((n, p, j) => n + long3(sub3(p, at[j]!)), 0) - TAILS[i]![1]) < 1e-6));
    for (const { at, side } of [...tailsOf(joints.skirt, a), ...scarfOf(joints, a)]) { assert.equal(at.length, side.length); assert.ok([...at, ...side].flat().every(Number.isFinite)); }
  }
});

test('the scarf begins at the neck', () => {
  for (const { at } of scarfOf(joints, air(() => [0, 0, 0]))) assert.ok(long3(sub3(at[0]!, joints.neck)) < 0.08);
});
