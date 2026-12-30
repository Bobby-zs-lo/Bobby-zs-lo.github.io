import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GONE_MS } from '../src/hoard/flee.ts';
import { coinsAt, sacksAt, sceneAt } from '../src/hoard/gang.ts';
import { treasurePlace } from '../src/hoard/heist.ts';
import { lightAt } from '../src/hoard/light.ts';
import { nightOf, type NightState } from '../src/hoard/night.ts';
import { place, pointOn, roundTrip, turn, type Vec3 } from '../src/core/place.ts';
import { blend, keyed, POSES, walking } from '../src/hoard/poses.ts';
import { TREASURES } from '../src/hoard/story.ts';
import { pausedOnce } from './paused.ts';

const night = (elapsedMs: number, more: Partial<NightState> = {}) => {
  const durationMs = more.durationMs ?? 300_000;
  return nightOf({ started: true, progress: Math.min(1, elapsedMs / durationMs), elapsedMs, durationMs, ambientMs: elapsedMs, finaleMs: 0, settleMs: 0, stoodAtMs: 0, calm: false, tall: true, ...more });
};
const gap = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const fine = (v: readonly number[]) => v.every(Number.isFinite);

test('a turned thing: yaw turns to the right, pitch nods down', () => {
  const [x] = pointOn(place([0, 0, 0], 0.5), [0, 0, 1]);
  assert.ok(x > 0.4);
  const [, y] = pointOn(place([0, 0, 0], 0, 1, 0, 0.5), [0, 0, 1]);
  assert.ok(y < -0.4);
  assert.ok(Math.abs(turn(3, -3, 0.5) - Math.PI) < 1e-9, 'the short way round');
});

test('a round trip goes through its points and closes', () => {
  const points: Vec3[] = [[0, 0, 0], [4, 1, 0], [4, 2, 4], [0, 1, 4]];
  points.forEach((p, k) => assert.ok(gap(roundTrip(points, k / 4), p) < 1e-9));
  assert.ok(gap(roundTrip(points, 0.99999), points[0]!) < 0.01);
});

test('poses blend, and a step moves the foot as far as the body', () => {
  assert.equal(blend(POSES.stand, POSES.run, 0), POSES.stand);
  assert.equal(keyed([[0, POSES.stand], [1, POSES.run]], 2), POSES.run);
  const d = 0.01, before = walking(POSES.sneak, 0.9), after = walking(POSES.sneak, 0.9 + d);
  const standing = before.feet.map((f, k) => ({ f, g: after.feet[k]! })).filter(({ f, g }) => f[1] === 0 && g[1] === 0);
  assert.ok(standing.length >= 1);
  assert.ok(standing.every(({ f, g }) => g[2] < f[2]), 'a foot on the ground stays behind');
});

test('nobody and nothing jumps while the timer runs', () => {
  for (const tall of [true, false]) for (const from of [0, 31_000, 119_000, 271_000]) {
    let before = sceneAt(night(from, { tall }));
    for (let ms = from + 16; ms < from + 22_000; ms += 16) {
      const now = sceneAt(night(ms, { tall }));
      now.thieves.forEach((t, k) => {
        assert.ok(fine(t.place.at), `thief ${k} at ${ms}`);
        assert.ok(gap(t.place.at, before.thieves[k]!.place.at) < 0.42, `thief ${k} jumps ${gap(t.place.at, before.thieves[k]!.place.at).toFixed(2)} at ${ms}`);
        t.pose.hands.forEach((h, i) => assert.ok(gap(h, before.thieves[k]!.pose.hands[i]!) < 0.24, `hand of ${k} at ${ms}`));
      });
      TREASURES.forEach((t, k) => assert.ok(gap(now.cargo[k]!.place.at, before.cargo[k]!.place.at) < 0.42, `${t.kind} at ${ms}`));
      before = now;
    }
  }
});

test('coins fly in every second, at every length, and land when the timer is paused', () => {
  for (const durationMs of [60_000, 300_000, 5_400_000]) for (let s = 2; s < 40; s++) {
    assert.ok(coinsAt(night(s * 1_000 + 300, { durationMs })).length > 0, `second ${s}`);
  }
  assert.ok(coinsAt(night(20_300, { settleMs: 200, stoodAtMs: 20_300 })).length > 0);
  assert.equal(coinsAt(night(20_300, { settleMs: 5_000, stoodAtMs: 20_300 })).length, 0);
  assert.equal(coinsAt(night(0, { started: false })).length, 0);
});

test('a sack flies to the ship every ten seconds', () => {
  const flying = (ms: number) => sacksAt(night(ms, { durationMs: 3_600_000 })).length;
  for (let k = 0; k < 6; k++) { assert.equal(flying(k * 10_000 + 7_000), 1); assert.equal(flying(k * 10_000 + 9_000), 0); }
});

test('each treasure lies on the gold before its chapter and is on the ship after it', () => {
  TREASURES.forEach((t, k) => {
    const before = night((k + 1) * 30_000 - 100), after = night((k + 2) * 30_000 - 100);
    assert.ok(gap(treasurePlace(k, before).at, [0, 2, 0]) < 7, `${t.kind} on the gold`);
    assert.ok(gap(treasurePlace(k, after).at, after.ship.at) < 3.2, `${t.kind} on board`);
  });
});

test('after zero everything is home again, the ship has left and the thieves are gone', () => {
  const end = night(300_000, { finaleMs: 40_000 }), scene = sceneAt(end);
  TREASURES.forEach((t, k) => assert.ok(gap(scene.cargo[k]!.place.at, [0, 0, 0]) < 6, t.kind));
  assert.equal(scene.thieves.length, 3, 'only the crew on board');
  assert.ok(end.ship.at[0] > 25);
  assert.equal(sceneAt(night(300_000, { finaleMs: GONE_MS - 100 })).thieves.length, 9);
});

test('the escape has no jumps', () => {
  let before = sceneAt(night(300_000, { finaleMs: 1 }));
  assert.ok(sceneAt(night(299_990)).thieves.every((t, k) => gap(t.place.at, before.thieves[k]!.place.at) < 0.3), 'from zero on it goes on where it was');
  for (let ms = 17; ms < GONE_MS; ms += 16) {
    const now = sceneAt(night(300_000, { finaleMs: ms, ambientMs: 300_000 + ms }));
    now.thieves.forEach((t, k) => assert.ok(gap(t.place.at, before.thieves[k]!.place.at) < 0.62, `thief ${k} jumps ${gap(t.place.at, before.thieves[k]!.place.at).toFixed(2)} at ${ms}`));
    before = now;
  }
});

test('with reduced motion the picture only follows the progress', () => {
  const at = (ambientMs: number) => JSON.stringify(sceneAt(night(100_000, { calm: true, ambientMs })));
  assert.equal(at(0), at(77_000));
  const after = (finaleMs: number) => JSON.stringify(sceneAt(night(300_000, { calm: true, finaleMs })));
  assert.equal(after(1), after(60_000));
});

test('the light changes softly from night to sunrise', () => {
  const values = (p: number, f: number) => Object.values(lightAt(p, f)).flat() as number[];
  let before = values(0, 0);
  for (let i = 1; i <= 1_000; i++) { const now = values(i / 1_000, 0); assert.ok(now.every((v, k) => Math.abs(v - before[k]!) < 0.05), `at ${i / 1_000}`); before = now; }
  assert.ok(values(1, 1).every((v, k) => Math.abs(v - before[k]!) < 0.01));
  assert.equal(lightAt(1, 60_000).sun, 1);
});

test('nobody, no coin and no sack jumps when the timer stops and goes on', () => {
  for (const at of [20_300, 21_100, 26_500, 27_200, 28_300, 65_900]) for (const stands of [200, 2_000]) {
    const nights = pausedOnce(300_000, at, stands).map(view => nightOf({ ...view, started: true, calm: false, tall: true })); let before = nights[0]!;
    for (const now of nights.slice(1)) {
      const a = sceneAt(before), b = sceneAt(now), [first, second] = b.thieves;
      b.thieves.forEach((t, k) => t.pose.hands.forEach((h, i) => assert.ok(gap(h, a.thieves[k]!.pose.hands[i]!) < 0.30, `hand of ${k} jumps ${gap(h, a.thieves[k]!.pose.hands[i]!).toFixed(2)} at ${now.elapsedMs}, stopped at ${at} for ${stands}`)));
      // A coin that was not close by one picture ago has just left a hand.
      for (const { at: c } of b.coins) assert.ok(a.coins.some(o => gap(o.at, c) < 0.6) || Math.min(gap(c, first!.place.at), gap(c, second!.place.at)) < 3.2, `a coin appears in the air at ${now.elapsedMs}, stopped at ${at} for ${stands}`);
      const [sackA, sackB] = [sacksAt(before).at(-1), sacksAt(now).at(-1)];
      if (sackA && sackB && sacksAt(before).length === sacksAt(now).length) assert.ok(gap(sackA.place.at, sackB.place.at) < 0.6, `sack at ${now.elapsedMs}`);
      before = now;
    }
  }
});
