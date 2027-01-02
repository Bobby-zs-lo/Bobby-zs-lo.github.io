import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Play } from '../src/app/play.ts';
import { SESSION_KEY } from '../src/core/session.ts';
import { SETTLE_MS } from '../src/core/standstill.ts';

const MINUTE = 60_000;

function memory(): Storage {
  const data = new Map<string, string>();
  return { getItem: k => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: k => void data.delete(k), clear: () => data.clear(), key: () => null, get length() { return data.size; } };
}
function setUp(storage = memory()) {
  const clock = { now: 1_000_000 };
  const play = new Play({ storage, worldId: 'castle', now: () => clock.now });
  const run = (ms: number, step = 50) => { for (let t = 0; t < ms; t += step) { clock.now += step; play.frame(step); } return play.view(); };
  return { play, clock, storage, run };
}

test('starts on the empty plot, and time stands still until Start', () => {
  const { play, run } = setUp();
  play.choose(5 * MINUTE);
  const view = run(10_000);
  assert.equal(view.phase, 'ready');
  assert.equal(view.progress, 0);
  assert.equal(view.remainingMs, 5 * MINUTE);
  assert.ok(view.ambientMs >= 10_000, 'the scene is alive while waiting');
});

test('runs, reaches zero exactly once, and goes on into the finale', () => {
  const { play, run } = setUp();
  play.choose(MINUTE); play.start();
  assert.equal(run(30_000).phase, 'working');
  assert.equal(Math.round(run(0).progress * 100), 50);
  const end = run(32_000);
  assert.equal(end.phase, 'finale');
  assert.equal(end.progress, 1);
  assert.equal(end.finaleMs, 2_000);
});

test('pause stops the clock but lets stones in the air come down, and nothing jumps on continue', () => {
  const { play, run } = setUp();
  play.choose(MINUTE); play.start(); run(20_000);
  play.pause();
  const held = run(5_000);
  assert.equal(held.phase, 'paused');
  assert.equal(held.remainingMs, 40_000);
  assert.equal(held.settleMs, SETTLE_MS);
  assert.equal(held.stoodAtMs, 20_000);
  play.start();
  const before = held.elapsedMs + held.settleMs;
  const soon = run(100);
  assert.ok(soon.settleMs > SETTLE_MS - 100 && soon.elapsedMs + soon.settleMs >= before);
  assert.equal(run(3_000).settleMs, 0);
});

test('a closed app picks the timer up where it should be', () => {
  const first = setUp();
  first.play.choose(10 * MINUTE); first.play.start(); first.run(MINUTE); first.play.save();
  const later = new Play({ storage: first.storage, worldId: 'castle', now: () => first.clock.now + 2 * MINUTE });
  assert.equal(later.view().phase, 'working');
  assert.equal(later.view().remainingMs, 7 * MINUTE);
});

test('a paused timer comes back paused, with its stones at rest', () => {
  const first = setUp();
  first.play.choose(10 * MINUTE); first.play.start(); first.run(MINUTE); first.play.pause();
  const later = new Play({ storage: first.storage, worldId: 'castle', now: () => first.clock.now + 30 * MINUTE });
  assert.equal(later.view().phase, 'paused');
  assert.equal(later.view().remainingMs, 9 * MINUTE);
  assert.equal(later.view().settleMs, SETTLE_MS);
  assert.equal(later.view().stoodAtMs, MINUTE);
});

test('a finale nobody saw is shown from the beginning', () => {
  const { play, clock, run } = setUp();
  play.choose(MINUTE); play.start(); run(1_000);
  clock.now += 3 * MINUTE;                      // the phone was in a pocket
  play.frame(16);
  assert.equal(play.view().phase, 'finale');
  assert.ok(play.view().finaleMs < 100);
  assert.ok(run(5_000).finaleMs >= 5_000);
});

test('what rides has arrived at zero too, also when nobody was looking, and does not jump when somebody was', () => {
  const away = setUp(); away.play.choose(5 * MINUTE); away.play.start(); away.run(MINUTE);
  away.clock.now += 20 * MINUTE; away.play.frame(16);
  assert.equal(away.play.view().phase, 'finale');
  assert.equal(away.play.view().rideMs, 5 * MINUTE); assert.equal(away.play.view().pace, 1);
  const seen = setUp(); seen.play.choose(MINUTE); seen.play.start(); seen.run(MINUTE - 20, 10);
  const before = seen.play.view(), after = seen.run(40, 10);
  assert.equal(after.phase, 'finale'); assert.ok(after.rideMs >= before.rideMs && after.rideMs - before.rideMs < 30);
});

test('sound keeps the real time while nobody is looking', () => {
  const { play, clock, run } = setUp();
  play.choose(MINUTE); play.start(); run(1_000);
  clock.now += MINUTE + 9_000;
  assert.deepEqual(play.moment(), { playing: true, ms: MINUTE + 10_000, rate: 1 });
});

test('the stored timer is forgotten once the finale has been seen, not before', () => {
  const { play, storage, run } = setUp();
  play.choose(MINUTE); play.start(); run(MINUTE + 500);
  assert.ok(storage.getItem(SESSION_KEY));
  run(6_000);
  assert.equal(storage.getItem(SESSION_KEY), null);
  play.save();
  assert.equal(storage.getItem(SESSION_KEY), null, 'going to the background must not bring it back');
});

test('again runs the same length; home goes back to the plot and forgets the timer', () => {
  const { play, storage, run } = setUp();
  play.choose(MINUTE); play.start(); run(MINUTE + 8_000);
  play.again();
  assert.equal(play.view().phase, 'working');
  assert.equal(play.view().durationMs, MINUTE);
  run(5_000); play.home();
  assert.equal(play.view().phase, 'ready');
  assert.equal(play.view().progress, 0);
  assert.equal(storage.getItem(SESSION_KEY), null);
});

test('the sound is silent while waiting, paused, and after the alarm has been stopped', () => {
  const { play, run } = setUp();
  play.choose(MINUTE);
  assert.equal(play.moment().playing, false);
  play.start(); run(1_000);
  assert.equal(play.moment().playing, true);
  play.pause();
  assert.equal(play.moment().playing, false);
  play.start(); run(MINUTE + 1_000);
  assert.equal(play.moment().playing, true);
  play.hush();
  assert.equal(play.moment().playing, false);
  play.again();
  assert.equal(play.moment().playing, true);
});

test('hush does nothing while the timer still runs', () => {
  const { play, run } = setUp();
  play.choose(MINUTE); play.start(); run(1_000); play.hush();
  assert.equal(play.moment().playing, true);
});

test('choosing a length is only possible before the start', () => {
  const { play, run } = setUp();
  play.choose(MINUTE); play.start(); run(1_000); play.choose(30 * MINUTE);
  assert.equal(play.view().durationMs, MINUTE);
});

test('a timer comes back in the world in which it was started', () => {
  const { play, storage, clock } = setUp();
  play.enter('hoard'); play.choose(5 * MINUTE); play.start();
  play.enter('castle');
  assert.equal(play.worldId, 'hoard', 'a running timer does not change its world');
  play.save();
  const options = { storage, worldId: 'castle', now: () => clock.now + MINUTE };
  const back = new Play({ ...options, isWorld: id => id === 'hoard' || id === 'castle' });
  assert.equal(back.worldId, 'hoard');
  assert.equal(back.phase, 'working');
  assert.equal(new Play(options).phase, 'ready', 'a world that no longer exists is not opened');
});

// ── fast forward ────────────────────────────────────────────────────────────
test('the button goes through the speeds and back to normal', () => {
  const { play, run } = setUp();
  play.choose(5 * MINUTE); play.faster();
  assert.equal(play.view().rate, 1, 'nothing to hurry before the start');
  play.start();
  assert.deepEqual([1, 2, 3, 4].map(() => { play.faster(); return play.view().rate; }), [2, 5, 10, 1]);
  play.faster(); assert.equal(run(10_000).elapsedMs, 20_000);
});

test('picture and sound run at the same speed; what moves by itself keeps its pace', () => {
  const { play, run } = setUp();
  play.choose(5 * MINUTE); play.start(); play.faster(); play.faster();
  const before = play.view().ambientMs, view = run(4_000);
  assert.equal(view.elapsedMs, 20_000); assert.equal(view.ambientMs - before, 4_000);
  assert.deepEqual(play.moment(), { playing: true, ms: 20_000, rate: 5 });
});

test('the finale and the next timer have the normal speed again', () => {
  const { play, run } = setUp();
  play.choose(MINUTE); play.start(); play.faster(); play.faster(); play.faster();
  assert.equal(run(5_000).rate, 1); assert.equal(play.canHurry(), false);
  const view = run(12_000); assert.equal(view.phase, 'finale'); assert.equal(view.finaleMs, 2_000);
  play.again(); assert.equal(play.view().rate, 1); assert.equal(play.canHurry(), true); assert.equal(run(3_000).elapsedMs, 3_000);
});

test('a phone that is put away goes on at normal speed, and so does the stored timer', () => {
  const { play, clock, storage, run } = setUp();
  play.choose(5 * MINUTE); play.start(); play.faster(); play.faster(); play.faster(); run(10_000);
  play.unhurry(); assert.equal(play.view().rate, 1);
  clock.now += 30_000; assert.equal(play.view().remainingMs, 170_000);
  assert.equal(new Play({ storage, worldId: 'castle', now: () => clock.now }).view().remainingMs, 170_000);
});
