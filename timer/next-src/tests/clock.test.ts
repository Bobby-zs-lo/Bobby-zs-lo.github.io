import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Countdown, clockText } from '../src/core/clock.ts';

/** A clock the test moves by hand. */
function handClock(at = 1_000_000) {
  return { now: () => at, pass: (ms: number) => { at += ms; } };
}

test('a new countdown waits until it is started', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  t.pass(5_000);
  assert.equal(c.state, 'idle');
  assert.equal(c.remaining(), 60_000);
  assert.equal(c.progress(), 0);
});

test('it follows the wall clock, also after a long gap without updates', () => {
  const t = handClock();
  const c = new Countdown(300_000, { now: t.now });
  c.start();
  t.pass(120_000);
  assert.equal(c.remaining(), 180_000);
  assert.equal(c.elapsed(), 120_000);
  assert.equal(c.progress(), 0.4);
});

test('pause holds the time and start continues it', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(10_000); c.pause();
  assert.equal(c.state, 'paused');
  t.pass(999_000);
  assert.equal(c.remaining(), 50_000);
  c.start(); t.pass(1_000);
  assert.equal(c.remaining(), 49_000);
});

test('poll finishes it once the time is up, and it stays finished', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(59_999); c.poll();
  assert.equal(c.state, 'running');
  t.pass(1); c.poll();
  assert.equal(c.state, 'done');
  c.start(); c.pause(); c.poll();
  assert.equal(c.state, 'done');
  assert.equal(c.remaining(), 0);
  assert.equal(c.progress(), 1);
});

test('it knows how long ago it finished, so the finale can be drawn from the time alone', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(30_000);
  assert.equal(c.sinceZero(), 0);
  t.pass(32_500); c.poll();
  assert.equal(c.sinceZero(), 2_500);
  t.pass(1_000);
  assert.equal(c.sinceZero(), 3_500);
});

test('it can start part-way, for a timer that is picked up again', () => {
  const t = handClock();
  const c = new Countdown(300_000, { now: t.now, remainingMs: 90_000 });
  assert.equal(c.elapsed(), 210_000);
  c.start(); t.pass(30_000);
  assert.equal(c.remaining(), 60_000);
});

test('a stored time outside the timer is pulled back inside it', () => {
  assert.equal(new Countdown(60_000, { remainingMs: 99_000 }).remaining(), 60_000);
  assert.equal(new Countdown(60_000, { remainingMs: -5 }).remaining(), 0);
});

test('when the device clock is set back, the countdown goes on from where it was', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(40_000); c.poll();
  t.pass(-3_600_000);
  assert.equal(c.remaining(), 20_000);
  t.pass(5_000);
  assert.equal(c.remaining(), 15_000);
  t.pass(15_000); c.poll();
  assert.equal(c.state, 'done');
});

test('a clock set back after a pause does not disturb the next start', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(20_000); c.pause();
  t.pass(-3_600_000);
  c.start(); t.pass(10_000);
  assert.equal(c.remaining(), 30_000);
});

test('the finale also goes on when the device clock is set back', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(62_000); c.poll();
  assert.equal(c.sinceZero(), 2_000);
  t.pass(-3_600_000);
  assert.equal(c.sinceZero(), 2_000);
  t.pass(500);
  assert.equal(c.sinceZero(), 2_500);
});

test('pausing just after zero finishes the timer instead of holding it at 0:00', () => {
  const t = handClock();
  const c = new Countdown(60_000, { now: t.now });
  c.start(); t.pass(60_005); c.pause();
  assert.equal(c.state, 'done');
  assert.equal(c.sinceZero(), 5);
});

test('a length or a time left that makes no sense is refused', () => {
  for (const bad of [0, -1, NaN, Infinity, 90_500]) assert.throws(() => new Countdown(bad), RangeError);
  assert.throws(() => new Countdown(60_000, { remainingMs: NaN }), RangeError);
});

test('the clock face rounds up, so 0:00 only shows when time is up', () => {
  assert.equal(clockText(300_000), '5:00');
  assert.equal(clockText(299_999), '5:00');
  assert.equal(clockText(61_000), '1:01');
  assert.equal(clockText(1), '0:01');
  assert.equal(clockText(0), '0:00');
  assert.equal(clockText(3_600_000), '60:00');
});

// ── fast forward ────────────────────────────────────────────────────────────
const MINUTE = 60_000, LAST = 10_000;

test('it can run faster, and a change of speed never makes it jump', () => {
  const clock = handClock(), timer = new Countdown(5 * MINUTE, { now: clock.now });
  timer.start(); clock.pass(10_000);
  timer.rate = 5; assert.equal(timer.remaining(), 290_000);
  clock.pass(10_000); assert.equal(timer.remaining(), 240_000);
  timer.rate = 10; assert.equal(timer.remaining(), 240_000);
  clock.pass(3_000); assert.equal(timer.remaining(), 210_000);
  timer.rate = 1; clock.pass(10_000); assert.equal(timer.remaining(), 200_000);
});

test('the last ten seconds always take ten seconds, also when nobody looked for a while', () => {
  const clock = handClock(), timer = new Countdown(MINUTE, { now: clock.now });
  timer.start(); timer.rate = 10;
  clock.pass(4_900); assert.equal(timer.rate, 10);
  clock.pass(3_100);                            // 5 s for the first fifty, then 3 s
  assert.equal(timer.remaining(), LAST - 3_000); assert.equal(timer.rate, 1);
  timer.rate = 10; assert.equal(timer.rate, 1); assert.equal(timer.remaining(), LAST - 3_000);
  clock.pass(9_000); timer.poll();
  assert.equal(timer.state, 'done'); assert.equal(timer.sinceZero(), 2_000, 'the finale runs at its own pace');
});

test('a pause keeps the speed, and holds the time as before', () => {
  const clock = handClock(), timer = new Countdown(5 * MINUTE, { now: clock.now });
  timer.start(); timer.rate = 2; clock.pass(10_000); timer.pause();
  clock.pass(60_000); assert.equal(timer.remaining(), 280_000);
  timer.rate = 5; assert.equal(timer.remaining(), 280_000);
  timer.start(); clock.pass(10_000); assert.equal(timer.remaining(), 230_000);
});

test('a device clock that is set back does not disturb a fast timer', () => {
  const clock = handClock(), timer = new Countdown(5 * MINUTE, { now: clock.now });
  timer.start(); timer.rate = 10; clock.pass(5_000); assert.equal(timer.remaining(), 250_000);
  clock.pass(-3_600_000); assert.equal(timer.remaining(), 250_000);
  clock.pass(1_000); assert.equal(timer.remaining(), 240_000);
});

test('a speed that makes no sense is refused', () => {
  const timer = new Countdown(MINUTE);
  for (const bad of [0, 0.5, -2, Number.NaN, Infinity]) assert.throws(() => { timer.rate = bad; }, RangeError, String(bad));
});
