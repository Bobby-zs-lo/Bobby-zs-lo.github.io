import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STANDING, stepTravel } from '../src/core/travel.ts';
import { long3, plus, pointOf, scale3, sub3, type Joint } from '../src/core/rig.ts';
import type { Vec3 } from '../src/core/place.ts';
import { riderJoints, RIDER_BONES } from '../src/rider/figure.ts';
import { flowAt, stepFlow, type Flow } from '../src/rider/flow.ts';
import { lifeOf, rushOf, type Life, type LifeState } from '../src/rider/life.ts';
import { rootOf, seatAt, TALL, type Seat } from '../src/rider/seat.ts';
import type { Rgb } from '../src/render/color.ts';
import { lightAt, LIGHTS, mistHues } from '../src/rider/light.ts';
import { eyeOf, lookAt, seenAt, shapeView } from '../src/rider/views.ts';
import { STAR } from '../src/rider/way.ts';
import { mistAt, MIST_SOFT, TOUCH_MS } from '../src/rider/finale.ts';

const SHAPES = { phoneUp: 390 / 844, tabletUp: 820 / 1180, tabletSide: 1180 / 820, phoneSide: 844 / 390 }, FRAME = 1_000 / 60, MIN = 60_000;
const state = (elapsedMs: number, more: Partial<LifeState> = {}): LifeState => ({ started: true, calm: false, elapsedMs, rideMs: elapsedMs, strideMs: elapsedMs, pace: 1, settleMs: 0, stoodAtMs: -1, durationMs: 5 * MIN, finaleMs: 0, progress: elapsedMs / 5 / MIN, ambientMs: elapsedMs, ...more });
/** From the space of the road to the world. */
const world = (p: Vec3, lift: number, finaleMs = 0): Vec3 => pointOf(rootOf({ finaleMs }, lift), p);
const shown = (life: Life, seat: Seat, shape: number, choosing = 0) => { const r = riderJoints(seat.saddle, seat.pose); return { r, view: lookAt(shapeView(shape), shape, { size: seat.size, lift: 0.45 * seat.lift, tip: world(r.tip, seat.lift, life.finaleMs), finaleMs: life.finaleMs, rush: rushOf(life), choosing }) }; };

function* run(durationMs: number, rateAt: (real: number) => number): Generator<readonly [Life, Flow]> {
  let elapsedMs = 0, travel = STANDING, real = 0, finaleMs = 0, flow: Flow | null = null;
  while (finaleMs < 8_000) {
    const rate = rateAt(real); real += FRAME;
    if (elapsedMs < durationMs) { elapsedMs = Math.min(durationMs, elapsedMs + rate * FRAME); travel = stepTravel(travel, { elapsedMs, rate: rate || 1, isRunning: rate > 0 }, FRAME); } else finaleMs += FRAME;
    const life = lifeOf(state(elapsedMs, { ...travel, durationMs, finaleMs, ambientMs: real }));
    flow = flow ? stepFlow(flow, life, FRAME) : flowAt(life);
    yield [life, flow];
  }
}

test('the rider never leaves the saddle, and no part of him jumps', () => {
  for (const [name, rateAt] of [['even', () => 1], ['with stops', (r: number) => r % 2_900 < 2_000 ? 1 : 0], ['hurried', () => 5]] as const) {
    let last: readonly Joint[] | null = null;
    for (const [life, flow] of run(MIN, rateAt)) {
      const seat = seatAt(life, flow), { parts } = riderJoints(seat.saddle, seat.pose), now = RIDER_BONES.map(b => parts[b]);
      if (last) now.forEach((j, i) => assert.ok(long3(sub3(j.at, last![i]!.at)) < (name === 'hurried' ? 0.34 : 0.17), `${name}: ${RIDER_BONES[i]} at ${Math.round(life.elapsedMs)}+${Math.round(life.finaleMs)}: ${long3(sub3(j.at, last![i]!.at)).toFixed(3)}`));
      last = now;
    }
  }
});

test('in a leap both mounts have their saddle at the same height', () => {
  for (const [life, flow] of run(MIN, () => 1)) {
    const seat = seatAt(life, flow);
    if (seat.mounts.length < 2) continue;
    const [a, b] = seat.mounts; assert.ok(Math.abs(a!.form + b!.form - 1) < 1e-9);
    assert.ok(a!.scale > 0.25 && a!.scale < 3.7 && b!.scale > 0.25 && b!.scale < 3.7, `${a!.scale} ${b!.scale}`);
  }
});

test('hands and feet reach what they hold', () => {
  for (let k = 0; k <= 10; k++) {
    const life = lifeOf(state(k * 30_000 + 15_000)), seat = seatAt(life, { land: Math.min(10, k), mount: k, drift: 0 }), { parts } = riderJoints(seat.saddle, seat.pose), o = seat.pose.hips;
    const at = (p: Vec3): Vec3 => plus(seat.saddle.at, scale3([p[0] - o[0], p[1] - o[1], p[2] - o[2]], TALL), 1);
    const reach = (bone: 'hand_left' | 'hand_right' | 'foot_left' | 'foot_right', from: 'upper_left' | 'upper_right' | 'thigh_left' | 'thigh_right', limb: number): void => assert.ok(long3(sub3(parts[bone].at, parts[from].at)) <= limb * TALL * 1.001, `${k} ${bone}`);
    reach('hand_left', 'upper_left', 0.305); reach('foot_right', 'thigh_right', 0.48);
    assert.ok(long3(sub3(parts.foot_left.at, at(seat.pose.leftFoot))) < 0.5, `${k}: foot ${long3(sub3(parts.foot_left.at, at(seat.pose.leftFoot)))}`);
  }
});

test('in every format and on every mount rider and star are in the picture, and the star is free of him', () => {
  for (const [name, shape] of Object.entries(SHAPES)) for (let k = 0; k < 10; k++) for (const choosing of k === 0 ? [0, 1] : [0]) {
    const life = lifeOf(state(k * 30_000 + 15_000)), seat = seatAt(life, { land: k, mount: k, drift: 0 }), { r, view } = shown(life, seat, shape, choosing), what = `${name}, mount ${k}, choosing ${choosing}`;
    const head = seenAt(view, shape, world(r.parts.head.at, 0)), star = seenAt(view, shape, plus(eyeOf(view), STAR, 1e6)), foot = seenAt(view, shape, [0, 0, 0]);
    assert.ok(Math.abs(head[0]) < 0.62 && head[1] < 0.20 && head[1] > -0.62, `${what}: head at ${head}`);
    assert.ok(foot[1] > -0.98 && foot[1] < -0.35, `${what}: feet at ${foot}`);
    assert.ok(Math.abs(star[0]) < 0.72 && star[1] > 0.12 && star[1] < 0.48, `${what}: star at ${star}`);
    assert.ok(Math.hypot((star[0] - head[0]) * shape, star[1] - head[1]) > 0.28, `${what}: star ${star} over head ${head}`);
  }
});

test('the camera never jumps: from the choice to the end of the finale', () => {
  for (const shape of Object.values(SHAPES)) {
    let last: readonly number[] | null = null;
    for (const [life, flow] of run(MIN, () => 1)) {
      const seat = seatAt(life, flow), choosing = Math.max(0, 1 - life.elapsedMs / 2_800), { r, view } = shown(life, seat, shape, choosing * choosing * (3 - 2 * choosing));
      const head = seenAt(view, shape, world(r.parts.torso.at, seat.lift, life.finaleMs)), star = seenAt(view, shape, plus(eyeOf(view), STAR, 1e6)), now = [head[0] * shape, head[1], star[0] * shape, star[1]];
      if (last) now.forEach((v, i) => assert.ok(Math.abs(v - last![i]!) < 0.035, `${shape}: ${i} at ${Math.round(life.elapsedMs)}+${Math.round(life.finaleMs)}: ${v - last![i]!}`));
      last = now;
    }
  }
});

test('at the end the lance meets the star', () => {
  for (const shape of Object.values(SHAPES)) {
    const life = lifeOf(state(5 * MIN, { finaleMs: TOUCH_MS + 2_000, ambientMs: 5 * MIN })), seat = seatAt(life, flowAt(life)), { r, view } = shown(life, seat, shape);
    const tip = seenAt(view, shape, world(r.tip, seat.lift, life.finaleMs)), star = seenAt(view, shape, plus(eyeOf(view), STAR, 1e6));
    assert.ok(Math.hypot(tip[0] - star[0], tip[1] - star[1]) < 0.01, `${tip} ${star}`);
    assert.ok(Math.abs(star[0]) < 0.45 && star[1] > 0.1 && star[1] < 0.42, `${star}`);
    const foot = seenAt(view, shape, world([0, 0, -0.9], 0, life.finaleMs)); assert.ok(foot[1] > -0.95 && Math.abs(foot[0]) < 0.7, `${shape}: ${foot}`);
  }
});

test('light, sky and haze never jump, not even at zero', () => {
  for (const rateAt of [() => 1, (r: number) => r % 2_900 < 2_000 ? 1 : 0]) {
    let last: readonly number[] | null = null;
    for (const [life, flow] of run(2 * MIN, rateAt)) {
      const now = Object.values(lightAt(flow)).flat() as number[];
      if (last) now.forEach((v, i) => assert.ok(Math.abs(v - last![i]!) < 0.03, `number ${i} at ${Math.round(life.elapsedMs)}+${Math.round(life.finaleMs)}`));
      last = now;
    }
  }
});

test('with reduced motion nothing rolls on: the picture is exactly where the clock is', () => {
  const rolling = lifeOf(state(100_000, { calm: true, rideMs: 99_700, pace: 3.2 }));
  assert.equal(rolling.rideMs, 100_000);
  assert.equal(rushOf(rolling), 0);
  const free = lifeOf(state(100_000, { rideMs: 99_700, pace: 3.2 }));
  assert.equal(free.rideMs, 99_700); assert.ok(rushOf(free) > 1);
});

test('the last land sinks into starlight: a mist rises evenly, the ground is gone before the wave is far out, the mountain before the star is touched', () => {
  assert.equal(mistAt(0), 0);
  let last = 0;
  for (let ms = 0; ms <= 4_000; ms += FRAME) { const now = mistAt(ms); assert.ok(now >= last && now - last < 0.6, `${ms}: ${now - last}`); last = now; }
  assert.ok(mistAt(1_500) >= MIST_SOFT && mistAt(TOUCH_MS) > 36 + MIST_SOFT / 2);
});

test('the camera never feels when the speed passes that of a clock', () => {
  const rush = (pace: number): number => rushOf(lifeOf(state(60_000, { pace })));
  assert.equal(rush(0), 0); assert.equal(rush(1), 0); assert.ok(rush(1.01) < 0.001); assert.ok(rush(2) > 0.6); assert.ok(rush(10) > 2.9 && rush(10) < Math.log2(10));
});

test('the mist has the colour of the sky behind it, which turns from the horizon upwards', () => {
  const burning = LIGHTS[9]!, first = LIGHTS[10]!, off = (a: Rgb, b: Rgb): number => Math.max(...a.map((v, i) => Math.abs(v - b[i]!)));
  const hues = (land: number) => mistHues({ land, drift: 0, mount: 10 });
  for (const [k, want] of [burning.haze, burning.sky0].entries()) assert.ok(off(hues(9.0001)[k]!, want) < 0.4);
  for (const [k, want] of [first.haze, first.sky0, first.sky1].entries()) assert.ok(off(hues(9.999)[k]!, want) < 0.01, `${k}`);
  assert.ok(off(hues(9.46)[0], first.haze) < 0.01, 'the horizon is first');
  let last = hues(9.001); for (let f = 9.005; f < 10; f += 0.004) { const now = hues(f); now.forEach((c, k) => assert.ok(off(c, last[k]!) < 0.03, `${f}: ${k}`)); last = now; }
});
