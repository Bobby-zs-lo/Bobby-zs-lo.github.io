import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, GEMS, gemLit, heartAt, MARKS, markLit, starSize, type Clock } from '../src/star/story.ts';
import { AGES, armsAt, bodyAt, CAPE_STARS, capeStarLit, keeperAt, staffAt } from '../src/star/keeper.ts';
import { lifeOf, type LifeState } from '../src/star/life.ts';
import { pausedOnce } from './paused.ts';

const LENGTHS = [60_000, 120_000, 300_000, 420_000, 1_800_000, 3_600_000, 5_400_000];
const at = (elapsedMs: number, durationMs: number, more: Partial<Clock> = {}): Clock => ({ started: true, elapsedMs, durationMs, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, ...more });
const life = (progress: number, more: Partial<LifeState> = {}, durationMs = 300_000) => lifeOf({ ...at(progress * durationMs, durationMs), progress, ambientMs: progress * durationMs, tall: true, ...more });

test('ten chapters, one per tenth, from the first spark to the long night', () => {
  assert.equal(CHAPTERS.length, 10);
  assert.equal(new Set(CHAPTERS.map(c => c.name)).size, 10);
  CHAPTERS.forEach((c, k) => assert.equal(c.start, k / 10));
  assert.deepEqual([0, 3, 6, 9].map(k => CHAPTERS[k]!.name), ['The First Spark', 'The Blossoming', 'The Golden Fall', 'The Long Night']);
});

test('the star swells all the time and touches the ring at zero', () => {
  assert.ok(starSize(0) > 0.1 && starSize(0) < 0.2);
  assert.equal(starSize(1), 1);
  for (let k = 0; k < 1_000; k++) assert.ok(starSize((k + 1) / 1_000) > starSize(k / 1_000));
});

test('every tenth a gem is lit, every hundredth a mark on the ring', () => {
  assert.equal(GEMS, 10); assert.equal(MARKS, 100);
  for (const d of LENGTHS) {
    for (let k = 0; k < GEMS; k++) { const due = k * d / 10; assert.equal(gemLit(k, at(Math.max(0, due - 1), d, { started: k > 0 })), 0); assert.equal(gemLit(k, at(Math.min(d, due + 3_000), d)), 1); }
    for (let k = 0; k < MARKS; k++) { const due = k * d / 100; assert.equal(markLit(k, at(Math.max(0, due - 1), d, { started: k > 0 })), 0); assert.equal(markLit(k, at(due + 600, d)), 1); }
  }
});

test('in the last ten seconds the star beats once per second, ever stronger', () => {
  assert.equal(heartAt(at(200_000, 300_000)), 0);
  assert.equal(heartAt(at(300_000, 300_000, { finaleMs: 10 })), 0);
  assert.ok(heartAt(at(299_500, 300_000)) > heartAt(at(292_500, 300_000)));
  assert.ok(heartAt(at(299_000, 300_000)) < 0.05);
});

test('the keeper only ever grows older until zero, and is a child again after it', () => {
  assert.equal(bodyAt(life(0)), 0);
  assert.equal(bodyAt(life(1)), 3);
  for (let k = 0; k < 500; k++) assert.ok(bodyAt(life((k + 1) / 500)) >= bodyAt(life(k / 500)));
  assert.equal(bodyAt(life(1, { finaleMs: 12_000 })), AGES.length - 1);
  assert.equal(AGES[0]!.high, AGES[4]!.high, 'as small as at the beginning');
  assert.ok(AGES[4]!.cape > 2 * AGES[0]!.cape, 'in a cape that is far too long');
  let before = 3;
  for (let ms = 1; ms < 12_000; ms += 20) { const now = bodyAt(life(1, { finaleMs: ms })); assert.ok(now >= before && now - before < 0.02); before = now; }
});

test('in the third chapter the spark becomes a staff; after zero it is a spark again', () => {
  assert.equal(staffAt(life(0.19)), 0);
  assert.equal(staffAt(life(0.23)), 1);
  assert.equal(staffAt(life(1)), 1);
  assert.equal(staffAt(life(1, { finaleMs: 12_000 })), 0);
  assert.equal(armsAt(life(0.1)), 0, 'a child reaches for the star');
  assert.equal(armsAt(life(0.25)), 1, 'and later holds the staff');
  assert.ok(armsAt(life(0.8)) > 2 && armsAt(life(1)) === 3 && armsAt(life(1, { finaleMs: 12_000 })) === 4);
});

test('with every chapter the cape gains a star, and it keeps all ten', () => {
  assert.equal(CAPE_STARS, 10);
  for (let k = 0; k < 10; k++) { assert.equal(capeStarLit(k, life(k / 10 + 0.02)), 1, `star ${k}`); if (k) assert.equal(capeStarLit(k, life(k / 10 - 0.001)), 0); assert.equal(capeStarLit(k, life(1, { finaleMs: 9_000 })), 1); }
});

test('nothing about the keeper jumps while the timer runs, also not around a pause', () => {
  const D = 60_000, all = (l: ReturnType<typeof lifeOf>): readonly number[] => { const k = keeperAt(l); return [k.high, k.yaw, k.cape, k.body, k.arms, k.staff]; };
  let before = all(life(0, {}, D));
  for (let ms = 0; ms <= D; ms += 20) { const now = all(life(ms / D, {}, D)); now.forEach((v, i) => assert.ok(Math.abs(v - before[i]!) < 0.02, `value ${i} at ${ms}`)); before = now; }
  for (const stop of [12_300, 13_050]) {
    let last = -1;
    for (const view of pausedOnce(D, stop, 3_000)) {
      const now = staffAt(lifeOf({ ...view, durationMs: D, started: true, calm: false, tall: true }));
      assert.ok(now >= last - 1e-9 && (last < 0 || now - last < 0.05), `at ${view.elapsedMs} after a stop at ${stop}`);
      last = now;
    }
  }
});

test('with reduced motion a gem, a mark and the staff are there at once', () => {
  assert.equal(gemLit(1, at(6_001, 60_000, { calm: true })), 1);
  assert.equal(markLit(3, at(1_801, 60_000, { calm: true })), 1);
  assert.equal(staffAt(life(0.2001, { calm: true })), 1);
});
