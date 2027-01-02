import { test } from 'node:test';
import assert from 'node:assert/strict';
import { footAt, type Foot, type Loop } from '../src/rider/gait.ts';
import { MOVES } from '../src/rider/beasts.ts';
import { SKELETONS, posed, turnedTo } from '../src/rider/skeleton.ts';
import { along, dot3, long3, sub3, unit3 } from '../src/core/rig.ts';

const near = (a: number, b: number, by: number, what: string): void => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} is not ${b}`);

test('every pair of bones is mirrored, and parents come first', () => {
  for (const [name, { bones, of }] of Object.entries(SKELETONS)) {
    bones.forEach((b, i) => { assert.ok(b.parent < i, `${name}/${b.name}`); if (i) assert.ok(b.parent >= 0); });
    for (const b of bones.filter(q => q.name.endsWith('+'))) { const c = bones[of(b.name.replace('+', '-'))]!; near(b.at[0], -c.at[0], 1e-9, b.name); near(b.at[1], c.at[1], 1e-9, b.name); }
    assert.throws(() => of('wing'));
  }
});

test('without a word about it a skeleton rests', () => {
  const s = SKELETONS.horse, joints = posed(s, { root: s.bones[0]!.at, ways: new Map() });
  joints.forEach((j, i) => assert.ok(long3(sub3(j.at, s.bones[i]!.at)) < 1e-9));
});

test('a bone can be turned anywhere without getting longer', () => {
  const way = turnedTo([0, -0.4, 0.1], [0.1, 0.2, 0.7]), now = along(way, [0, -0.4, 0.1]);
  near(long3(now), long3([0, -0.4, 0.1]), 1e-9, 'length');
  near(dot3(unit3(now), unit3([0.1, 0.2, 0.7])), 1, 1e-9, 'direction');
  near(dot3(way[0], way[1]), 0, 1e-9, 'right angles');
});

const LOOPS: readonly (readonly [string, Loop, number])[] = Object.entries(MOVES).flatMap(([name, m]) => 'legs' in m ? m.legs.map((l, i) => [`${name} ${i}`, l.loop, m.periodMs] as const) : []);
test('feet run in closed rounds without corners, and never under the road', () => {
  assert.ok(LOOPS.length >= 12);
  for (const [name, loop] of LOOPS) {
    let last: Foot = footAt(loop, -0.002);
    for (let p = 0; p <= 1.01; p += 0.002) {
      const now = footAt(loop, p);
      assert.ok(now.up >= 0);
      assert.ok(Math.abs(now.ahead - last.ahead) < 0.045 && Math.abs(now.up - last.up) < 0.03 && Math.abs(now.lean - last.lean) < 0.06, `${name} at ${p}`);
      last = now;
    }
  }
});

test('hooves on the ground stay on their stones', () => {
  for (const [name, { duty, front, back }, period] of LOOPS) {
    const road = 8.6 * period / 1_000 * duty;
    assert.ok((front - back) / road > 0.6 && (front - back) / road < 1.25, `${name}: ${(front - back).toFixed(2)} of ${road.toFixed(2)} m`);
  }
});

import { jointsOf, type Going, type Move } from '../src/rider/beasts.ts';
const GOING: Going = { strideMs: 0, gait: 1, seconds: 0, leap: 0, rear: 0 }, ALL = Object.keys(MOVES) as Move[];
const FRAME_MS = 1_000 / 60;
/** The furthest any joint moves from one picture to the next. */
function furthest(move: Move, at: (ms: number) => Going, fromMs: number, toMs: number): number {
  let most = 0, last = jointsOf(move, at(fromMs));
  for (let ms = fromMs + FRAME_MS; ms <= toMs; ms += FRAME_MS) { const now = jointsOf(move, at(ms)); now.forEach((j, i) => { most = Math.max(most, long3(sub3(j.at, last[i]!.at))); }); last = now; }
  return most;
}

test('no joint ever jumps: running, starting, leaping and rearing', () => {
  for (const move of ALL) {
    const size = move === 'saurian' || move === 'mammoth' || move === 'dragon' ? 2 : move === 'cat' ? 1.3 : 1;
    assert.ok(furthest(move, ms => ({ ...GOING, strideMs: ms, seconds: ms / 1_000 }), 0, 2_500) < 0.24 * size, `${move} runs: ${furthest(move, ms => ({ ...GOING, strideMs: ms, seconds: ms / 1_000 }), 0, 2_500)}`);
    assert.ok(furthest(move, ms => ({ ...GOING, strideMs: ms * ms / 4_000, gait: ms / 2_000, seconds: ms / 1_000 }), 0, 2_000) < 0.24 * size, `${move} starts`);
    assert.ok(furthest(move, ms => ({ ...GOING, strideMs: ms, leap: Math.sin(ms / 900 * Math.PI) ** 2 }), 0, 900) < 0.26 * size, `${move} leaps`);
  }
  assert.ok(furthest('horse', ms => ({ ...GOING, gait: Math.max(0, 1 - ms / 600), strideMs: 500, rear: Math.max(0, ms - 600) / 1_000 }), 0, 1_600) < 0.12, 'rears');
});

test('standing mounts stand on all their feet, rearing ones on two', () => {
  for (const move of ['horse', 'cat', 'mammoth'] as const) {
    const { of, bones } = SKELETONS[MOVES[move].frame], joints = jointsOf(move, { ...GOING, gait: 0, seconds: 3 });
    for (const foot of ['hoof+', 'hoof-', 'heel+', 'heel-']) near(joints[of(foot)]!.at[1], bones[of(foot)]!.at[1], 0.03, `${move} ${foot}`);
  }
  const { of } = SKELETONS.horse, high = jointsOf('horse', { ...GOING, gait: 0, rear: 1 });
  for (const foot of ['heel+', 'heel-']) near(high[of(foot)]!.at[1], 0.20, 0.08, foot);
  assert.ok(high[of('head')]!.at[1] > 2.9 && high[of('hoof+')]!.at[1] > 1.5, `${high[of('head')]!.at[1]}`);
});

test('bones keep their length in every pose', () => {
  for (const move of ALL) {
    const { bones } = SKELETONS[MOVES[move].frame];
    for (const g of [GOING, { ...GOING, strideMs: 130 }, { ...GOING, strideMs: 270, leap: 0.7 }, { ...GOING, strideMs: 410, gait: 0.3 }]) {
      const joints = jointsOf(move, g);
      bones.forEach((b, i) => { if (['fore', 'shank', 'gask', 'hank', 'shin', 'meta'].some(n => b.name.startsWith(n))) { const next = bones.findIndex(q => q.parent === i); if (next >= 0) near(long3(sub3(joints[next]!.at, joints[i]!.at)), long3(sub3(bones[next]!.at, b.at)), 0.012, `${move} ${b.name}`); } });
    }
  }
});

test('a page that was open for hours moves as softly as a new one: tails never tremble when the ride begins or ends', () => {
  /** How far every bone turns at most from one picture to the next while the ride begins. */
  const turns = (move: Move, from: number): readonly number[] => {
    const pictures = Array.from({ length: 121 }, (_, i) => jointsOf(move, { strideMs: 0, gait: i / 120, seconds: from + i / 60, leap: 0, rear: 0 }));
    return pictures[0]!.map((_, k) => Math.max(...pictures.slice(1).map((now, i) => long3(sub3(now[k]!.way[2], pictures[i]![k]!.way[2])))));
  };
  for (const move of ALL) {
    const fresh = turns(move, 0);
    for (const from of [3_600, 20_000]) turns(move, from).forEach((far, k) => assert.ok(far < fresh[k]! + 0.02, `${move}: bone ${k} turns by ${far.toFixed(3)} after ${from} s, and by ${fresh[k]!.toFixed(3)} at first`));
  }
});
