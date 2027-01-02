import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stepTravel, STANDING } from '../src/core/travel.ts';
import { CHAPTERS, endAhead, gatesBetween, metres, rolled, ROLL_MS, SPEED, STONE, wayBehind, type Ride } from '../src/rider/story.ts';
import { changeOf, flowAt, formedAt, frontRadius, highAt, leapOf, lightsOf, mixOf, stepFlow, type Flow } from '../src/rider/flow.ts';
import { AHEAD, BEHIND, EYE, FAR, FAR_Z, GROUND, landAt, NEAR_Z, risen, roundAt, STAR, TABLE, WAY_TABLE, wayAt, wayOfRoad } from '../src/rider/way.ts';
import { dot3, long3, sub3 } from '../src/core/rig.ts';
import { lerp } from '../src/core/ease.ts';

const MIN = 60_000, LENGTHS = [MIN, 5 * MIN, 45 * MIN, 180 * MIN];
const at = (elapsedMs: number, durationMs = 5 * MIN, more: Partial<Ride> = {}): Ride => ({ started: true, calm: false, elapsedMs, rideMs: elapsedMs, pace: 1, settleMs: 0, stoodAtMs: -1, durationMs, finaleMs: 0, ...more });
const near = (a: number, b: number, by: number, what = ''): void => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} is not ${b}`);

test('ten ages with names, in even steps', () => {
  assert.equal(CHAPTERS.length, 10);
  for (const { name } of CHAPTERS) assert.ok(name.length >= 3 && name.length <= 22);
});

test('one second is one golden stone, and the road is used up after zero', () => {
  near(metres(1_000), 5 * STONE, 1e-9); near(metres(1_000), SPEED, 1e-9);
  for (const d of LENGTHS) { near(endAhead(at(d, d)), metres(rolled(ROLL_MS)), 1e-6); near(endAhead(at(d, d, { finaleMs: ROLL_MS })), 0, 1e-6); near(wayBehind(at(d, d)), wayBehind(at(d, d, { finaleMs: 0.01 })), 1e-3); }
});

test('a gate every ten seconds, a great one at every tenth, and never two close together', () => {
  for (const d of LENGTHS) {
    const all = gatesBetween(d, 0, d);
    assert.equal(all.filter(g => g.age > 0).length, 9);
    all.slice(1).forEach((g, i) => assert.ok(g.ms - all[i]!.ms >= 2_999, `${d}: ${all[i]!.ms} ${g.ms}`));
    assert.deepEqual(gatesBetween(d, d * 0.3, d * 0.35), all.filter(g => g.ms >= d * 0.3 && g.ms <= d * 0.35));
  }
});

/** How far the wave has come for the eye: 0 under the horse, 1 at the horizon. */
const seenFront = (front: number): number => Math.atan2(frontRadius(front), EYE[1] - GROUND) / (Math.PI / 2);
/** Everything that changes with the ages, as numbers that must not jump. */
const looks = (f: Flow): readonly number[] => { const l = lightsOf(f), c = changeOf(f), p = leapOf(f); return [l.from + (l.to - l.from) * mixOf(l), c.from + (c.to - c.from) * seenFront(c.front), highAt(p), p.from + (p.to - p.from) * formedAt(p)]; };
const FRAME = 1_000 / 60;
/** Runs a timer as the app does, with a button pressed now and then. */
function* run(durationMs: number, rateAt: (real: number) => number): Generator<readonly [Ride, Flow]> {
  let elapsedMs = 0, travel = STANDING, real = 0, finaleMs = 0, flow: Flow | null = null;
  while (finaleMs < 7_000) {
    const rate = rateAt(real);
    real += FRAME;
    if (elapsedMs < durationMs) { elapsedMs = Math.min(durationMs, elapsedMs + rate * FRAME); travel = stepTravel(travel, { elapsedMs, rate: rate || 1, isRunning: rate > 0 }, FRAME); } else finaleMs += FRAME;
    const ride = at(elapsedMs, durationMs, { rideMs: travel.rideMs, pace: travel.pace, finaleMs });
    flow = flow ? stepFlow(flow, ride, FRAME) : flowAt(ride);
    yield [ride, flow];
  }
}
test('ages, light, leaps and mounts never jump: at any length, speed, and through pauses', () => {
  const runs: readonly (readonly [name: string, durationMs: number, rateAt: (real: number) => number, factor: number])[] = [
    ['one minute', MIN, () => 1, 1], ['five minutes, hurried', 5 * MIN, () => 10, 1.4], ['three hours, hurried', 180 * MIN, () => 10, 1], ['one minute, hurried', MIN, () => 10, 7], ['hurried now and then', 2 * MIN, real => real % 9_000 < 4_000 ? 1 : 5, 1.9],
    ['stopped in every leap', MIN, real => real % 3_100 < 1_700 ? 1 : 0, 1], ['stopped often', MIN, real => real % 1_700 < 1_200 ? 1 : 0, 1],
  ];
  // one minute hurried is ten ages in six seconds: a wave has a third of a second there, twenty pictures
  for (const [name, duration, rateAt, factor] of runs) {
    let last: readonly number[] | null = null;
    for (const [r, flow] of run(duration, rateAt)) {
      const now = looks(flow), limits = [0.012, factor > 1 ? 0.044 : 0.024, 0.06, 0.04];   // the ring of the wave begins right under the horse: there it is quickest for the eye
      if (last) now.forEach((v, i) => assert.ok(Math.abs(v - last![i]!) < limits[i]! * factor, `${name}: number ${i} at ${Math.round(r.elapsedMs)}+${Math.round(r.finaleMs)} ms jumps from ${last![i]} to ${v}`));
      if (last) for (const i of [0, 1, 3]) assert.ok(now[i]! >= last[i]! - 1e-9, `${name}: number ${i} at ${Math.round(r.elapsedMs)} goes back`);
      last = now;
    }
    for (const i of [0, 1, 3]) near(last![i]!, 10, 1e-6, `${name} ends in the First Light`);
  }
});

test('the mount is in the air when it passes the gate, and the new age begins there', () => {
  for (const rate of [1, 2, 5, 10]) for (const [r, flow] of run(5 * MIN, () => rate)) {
    const next = 30_000 * Math.round(r.rideMs / 30_000), off = (r.rideMs - next) / rate;
    if (next > 0 && next < 300_000 && Math.abs(off) < 90) assert.ok(highAt(leapOf(flow)) > 0.5, `${rate}: ${off} ${highAt(leapOf(flow))}`);
    if (off > -40 && off < -FRAME) assert.ok(changeOf(flow).front === 1, `${rate}: too early`);
    if (next > 0 && next < 300_000 && off > 2 * FRAME && off < 400) assert.ok(changeOf(flow).to === next / 30_000 && changeOf(flow).front < 0.3);
  }
});

test('without a past the picture is the same as with one', () => {
  for (const [r, flow] of run(5 * MIN, () => 1)) {
    if (r.elapsedMs < 4_000) continue;
    const a = looks(flow), b = looks(flowAt(r));
    a.forEach((v, i) => near(v, b[i]!, i === 2 ? 0.13 : 0.10, `number ${i} at ${Math.round(r.elapsedMs)}+${Math.round(r.finaleMs)}`));
  }
});

test('a leap that was begun is finished in a pause, and the wave rolls out', () => {
  const d = 5 * MIN, r = at(30_000 - 100, d); let flow = flowAt(r);
  assert.ok(leapOf(flow).part > 0 && leapOf(flow).part < 1);
  for (let i = 0; i < 60; i++) flow = stepFlow(flow, { ...r, pace: 0 }, FRAME);
  assert.equal(leapOf(flow).part, 1); assert.equal(leapOf(flow).to, 1);
});

test('a new timer begins in the first age at once', () => {
  const end = flowAt(at(5 * MIN, 5 * MIN, { finaleMs: 9_000 }));
  assert.deepEqual(stepFlow(end, at(0), FRAME), flowAt(at(0)));
});

test('with reduced motion the road stands, and ages fade', () => {
  const calm = (ms: number): Ride => at(ms, 5 * MIN, { calm: true });
  assert.equal(wayBehind(calm(70_000)), 0);
  assert.ok(changeOf(flowAt(calm(30_300))).front < 0.5 && changeOf(flowAt(calm(31_300))).front === 1 && leapOf(flowAt(calm(29_999))).to === 0);
});

// ── the curve ───────────────────────────────────────────────────────────────
test('the road passes under the rider and ends at the star', () => {
  assert.ok(long3(wayAt(0)) < 0.02); assert.ok(dot3(wayOfRoad(0)[2], AHEAD) > 0.99);
  const end = sub3(wayAt(FAR), EYE); assert.ok(dot3([end[0] / long3(end), end[1] / long3(end), end[2] / long3(end)], STAR) > 0.999);
});
test('it is smooth, even, and goes ever deeper', () => {
  for (let s = BEHIND + 3; s < FAR - 3; s += 0.5) {
    const a = wayAt(s), b = wayAt(s + 0.5); near(long3(sub3(b, a)), 0.5, 0.03, `step at ${s}`); assert.ok(b[2] < a[2], `depth at ${s}`);
    const u = wayOfRoad(s), v = wayOfRoad(s + 0.5); assert.ok(dot3(u[2], v[2]) > 0.997 && dot3(u[1], v[1]) > 0.997, `bend at ${s}`);
  }
});
test('the graphics chip finds the same places', () => {
  for (let s = BEHIND + 2; s < FAR - 4; s += 3.7) {
    const [x, , z] = landAt(s, 0), q = (z - NEAR_Z) / (FAR_Z - NEAR_Z) * (TABLE - 1), k = Math.floor(q);
    near(lerp(WAY_TABLE[k]![0], WAY_TABLE[k + 1]![0], q - k), s, 0.8, 's'); near(lerp(WAY_TABLE[k]![1], WAY_TABLE[k + 1]![1], q - k), x, 0.5, 'x');
  }
});
test('what comes round is never seen to appear or to vanish', () => {
  for (const [start, round] of [[12, 216], [150, 216], [33, 220]] as const) {
    let last = roundAt(start, 0, round);
    for (let b = 0.15; b < 1_000; b += 0.15) {
      const now = roundAt(start, b, round);
      assert.ok(now.s <= FAR + 1e-6 && now.s > FAR - round - 1e-6, `${now.s}`);
      if (now.lap !== last.lap) { assert.equal(now.lap, last.lap + 1); assert.ok(risen(now.s) === 0 && last.s < -24, `${last.s} to ${now.s}`); } else near(last.s - now.s, 0.15, 1e-6);
      last = now;
    }
  }
});

test('the wave leaves the land before it ends: nothing far away changes at once', () => {
  assert.ok(frontRadius(1) > 540); near(frontRadius(0.5), 77, 4, 'the near land takes its time');
  for (let f = 0.01; f <= 1; f += 0.01) assert.ok(frontRadius(f) > frontRadius(f - 0.01));
});

test('with reduced motion there is no wave after zero: the last picture is there at once', () => {
  const end = at(5 * MIN, 5 * MIN, { calm: true, finaleMs: 12_000 }), before = flowAt(at(5 * MIN - 20, 5 * MIN, { calm: true }));
  const { from, to } = changeOf(stepFlow(before, end, 16)); assert.equal(from, to); assert.equal(to, 10);
});
