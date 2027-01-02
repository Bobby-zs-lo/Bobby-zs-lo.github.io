import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STANDING, stepTravel, travelAt, type Travel } from '../src/core/travel.ts';
import { pausedOnce } from './paused.ts';

interface Step { readonly t: Travel; readonly elapsedMs: number }
/** Runs for a while from `from`, at one rate, picture by picture. */
function run(from: Step, { ms, rate = 1, isRunning = true, frameMs = 16 }: { ms: number; rate?: number; isRunning?: boolean; frameMs?: number }): readonly Step[] {
  const out: Step[] = [from];
  for (let t = 0; t < ms; t += frameMs) {
    const last = out.at(-1)!, elapsedMs = last.elapsedMs + (isRunning ? rate * frameMs : 0);
    out.push({ elapsedMs, t: stepTravel(last.t, { elapsedMs, rate, isRunning }, frameMs) });
  }
  return out;
}
const START: Step = { t: STANDING, elapsedMs: 0 };
function assertSmooth(steps: readonly Step[], rate: number, what: string): void {
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1]!.t, b = steps[i]!.t;
    assert.ok(b.rideMs >= a.rideMs, `${what}: never backwards (${i})`);
    assert.ok(b.strideMs >= a.strideMs, `${what}: legs never run backwards (${i})`);
    assert.ok(Math.abs(b.pace - a.pace) < 0.07 * Math.max(1, rate), `${what}: the speed does not jump (${i}: ${a.pace} to ${b.pace})`);
  }
}

test('gathers speed from standing, and is soon exactly where the clock is', () => {
  const steps = run(START, { ms: 6_000 });
  assertSmooth(steps, 1, 'start');
  assert.ok(steps[3]!.t.pace < 0.25, 'begins slowly');
  assert.ok(steps.every(s => s.t.pace < 1.2), 'hardly faster than the clock while it catches up');
  for (const { t, elapsedMs } of steps.slice(190)) assert.ok(Math.abs(t.rideMs - elapsedMs) < 30, `${t.rideMs} at ${elapsedMs}`);
});

test('rolls out in a pause, stands still, and picks up again', () => {
  const before = run(START, { ms: 9_000 }), stop = run(before.at(-1)!, { ms: 4_000, isRunning: false }), again = run(stop.at(-1)!, { ms: 6_000 });
  assertSmooth([...before, ...stop, ...again], 1, 'pause');
  const stood = stop.at(-1)!;
  assert.ok(stood.t.pace < 1e-3);
  assert.ok(stood.t.rideMs - stood.elapsedMs > 150 && stood.t.rideMs - stood.elapsedMs < 600, 'a few metres to stop in');
  assert.ok(Math.abs(again.at(-1)!.t.rideMs - again.at(-1)!.elapsedMs) < 20);
});

test('changes its speed softly when the timer is hurried, and slows down again for the last seconds', () => {
  let steps = run(START, { ms: 5_000 });
  for (const rate of [2, 5, 10, 1]) {
    const more = run(steps.at(-1)!, { ms: 5_000, rate });
    assertSmooth(more, 10, `rate ${rate}`);
    assert.ok(Math.abs(more.at(-1)!.t.rideMs - more.at(-1)!.elapsedMs) < 60, `rate ${rate}: back on the clock`);
    assert.ok(Math.abs(more.at(-1)!.t.pace - rate) < 0.02 * rate);
    steps = more;
  }
});

test('legs hurry less than the road: nobody can run ten times as fast', () => {
  const fast = run(run(START, { ms: 4_000 }).at(-1)!, { ms: 8_000, rate: 10 }), a = fast.at(-10)!.t, b = fast.at(-1)!.t, seen = (b.strideMs - a.strideMs) / (9 * 16);
  assert.ok(seen > 1.8 && seen < 3, `${seen} strides for one`);
  const slow = run(run(START, { ms: 9_000 }).at(-1)!, { ms: 2_000 }), c = slow.at(0)!.t, d = slow.at(-1)!.t;
  assert.ok(Math.abs((d.strideMs - c.strideMs) / (d.rideMs - c.rideMs) - 1) < 0.01, 'at the normal speed feet stay on their stones');
});

test('does not depend on how often a picture is drawn', () => {
  const ends = [8, 16, 33].map(frameMs => run(run(START, { ms: 3_168, frameMs }).at(-1)!, { ms: 3_168, rate: 5, frameMs }).at(-1)!.t.rideMs);
  assert.ok(Math.max(...ends) - Math.min(...ends) < 170, ends.join(' '));
});

test('after a long gap it is simply there', () => {
  const t = stepTravel(travelAt(5_000, true), { elapsedMs: 90_000, rate: 1, isRunning: true }, 85_000);
  assert.equal(t.rideMs, 90_000);
  assert.equal(t.pace, 1);
  assert.deepEqual(travelAt(7_000, false), { rideMs: 7_000, strideMs: 7_000, pace: 0 });
});

test('the timer keeps it, through a stop and a new start', () => {
  const views = pausedOnce(60_000, 20_000, 3_000, 6_000);
  for (let i = 1; i < views.length; i++) {
    assert.ok(views[i]!.rideMs >= views[i - 1]!.rideMs);
    assert.ok(Math.abs(views[i]!.pace - views[i - 1]!.pace) < 0.07, `${i}: ${views[i - 1]!.pace} to ${views[i]!.pace}`);
  }
  assert.ok(Math.abs(views.at(-1)!.rideMs - views.at(-1)!.elapsedMs) < 20);
});

test('a picture that comes late in a pause does not pull the rider back', () => {
  const fast = run(run(START, { ms: 4_000 }).at(-1)!, { ms: 5_000, rate: 10 }), rolled = run(fast.at(-1)!, { ms: 3_000, rate: 10, isRunning: false }).at(-1)!;
  assert.ok(rolled.t.rideMs - rolled.elapsedMs > 3_000, 'ten times as fast it rolls far');
  assert.equal(stepTravel(rolled.t, { elapsedMs: rolled.elapsedMs, rate: 10, isRunning: false }, 900).rideMs, rolled.t.rideMs);
});

test('from standing it gathers speed in the same way, however much the timer hurries', () => {
  const fast = run(run(START, { ms: 4_000 }).at(-1)!, { ms: 5_000, rate: 10 }), stood = run(fast.at(-1)!, { ms: 1_500, rate: 10, isRunning: false });
  for (const from of [START, stood.at(-1)!]) {
    const on = run(from, { ms: 6_000, rate: 10 });
    for (let i = 1; i < on.length && on[i - 1]!.t.pace < 1; i++) assert.ok(on[i]!.t.pace - on[i - 1]!.t.pace < 0.07, `${i}: ${on[i - 1]!.t.pace} to ${on[i]!.t.pace}`);
    assertSmooth(on, 10, 'on again'); assert.ok(Math.abs(on.at(-1)!.t.rideMs - on.at(-1)!.elapsedMs) < 60);
  }
});
