import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Vec3 } from '../src/core/place.ts';
import { BLADE, fighterJoints, FIGHTER_BONES, swordOf, type Body } from '../src/duel/fighter.ts';
import { mixPose, POSES, type PoseName } from '../src/duel/poses.ts';
import { along, basis, cross3, dot3, limb, long3, seenFrom, sub3, turned, unit3 } from '../src/core/rig.ts';

const NAMES = Object.keys(POSES) as PoseName[];
const body = (pose: PoseName, more: Partial<Body> = {}): Body => ({ at: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, scale: 1, pose: POSES[pose], ...more });
const near = (a: number, b: number, by = 1e-6): void => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);

test('a way always has three directions at right angles, also when up and front are the same', () => {
  for (const [up, front] of [[[0, 1, 0], [0, 0, 1]], [[0.3, -0.8, 0.1], [1, 0, 0]], [[0, 0, 1], [0, 0, 1]], [[1, 0, 0], [2, 0, 0]]] as const) {
    const w = basis(up, front);
    for (const v of w) near(long3(v), 1);
    near(dot3(w[0], w[1]), 0); near(dot3(w[1], w[2]), 0); near(dot3(w[0], w[2]), 0);
    near(dot3(cross3(w[0], w[1]), w[2]), 1);
  }
});

test('a direction comes back from another way unchanged', () => {
  const way = turned(0.4, 1.2, -0.3), v: Vec3 = [0.2, -0.7, 0.4];
  seenFrom(way, along(way, v)).forEach((x, i) => near(x, v[i]!));
});

test('two bones keep their length and reach as far as they can', () => {
  for (const target of [[0.2, 0.1, 0.1], [5, 0, 0], [0, 0, 0.0001]] as const) {
    const { middle, end } = limb([0, 0, 0], target, 0.3, 0.25, [0, 0, 1]);
    near(long3(middle), 0.3, 1e-3); near(long3(sub3(end, middle)), 0.25, 1e-3);
  }
});

test('every pose is one a body can hold: feet under the hips can be reached, hands reach the sword', () => {
  const wrong: string[] = [], most = (name: string, what: string, a: Vec3, b: Vec3, far: number): void => { const d = long3(sub3(a, b)); if (d > far) wrong.push(`${name}: ${what} ${d.toFixed(3)}`); };
  for (const name of NAMES) {
    const j = fighterJoints(body(name)), pose = POSES[name];
    for (const bone of FIGHTER_BONES) assert.ok([...j[bone].at, ...j[bone].way.flat(), j[bone].scale].every(Number.isFinite), `${name} ${bone}`);
    most(name, 'left foot', j.foot_left.at, pose.leftFoot, 0.07); most(name, 'right foot', j.foot_right.at, pose.rightFoot, 0.07);
    most(name, 'sword hand', j.hand_right.at, pose.rightHand, 0.10);
    if (pose.both === 1) most(name, 'hands apart', j.hand_left.at, j.hand_right.at, 0.22);
  }
  assert.deepEqual(wrong, []);
});

test('the edge of the sword stands across the blade', () => {
  for (const name of NAMES) { const { blade, cut } = POSES[name]; assert.ok(Math.abs(dot3(unit3(blade), unit3(cut))) < 0.75, name); }
});

test('a blow swings the blade the way its edge looks', () => {
  for (const kind of ['down', 'left', 'right', 'rise'] as const) {
    const at = (['Raised', 'Passing', 'Hit', 'Through'] as const).map(s => POSES[`${kind}${s}`]);
    for (let k = 0; k < 3; k++) {
      const a = at[k]!, b = at[k + 1]!, middle = mixPose(a, b, 0.5), swing = sub3(unit3(b.blade), unit3(a.blade));
      assert.ok(dot3(swing, middle.cut) > 0, `${kind} ${k}`);
      assert.ok(long3(middle.blade) > 0.3, `${kind} ${k}: the blade has no direction on the way`);
    }
  }
});

test('the trail of the sword begins at the sword', () => {
  const b = body('leftHit', { at: [3, 1, -2], yaw: 2, pitch: 0.4, scale: 2.25 }), j = fighterJoints(b), [root, tip] = swordOf(b);
  near(long3(sub3(tip, j.sword.at)), BLADE * 2.25, 1e-6);
  assert.ok(long3(sub3(root, j.sword.at)) < 0.4);
});

test('a flip turns around the hips, not around the feet', () => {
  const upright = fighterJoints(body('tuck')), flipped = fighterJoints(body('tuck', { pitch: Math.PI }));
  assert.ok(long3(sub3(upright.torso.at, flipped.torso.at)) < 1e-6);
});
