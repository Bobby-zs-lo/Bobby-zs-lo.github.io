import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import type { Vec3 } from '../src/core/place.ts';
import { dot3, long3, pointOf, sub3 } from '../src/core/rig.ts';
import { CAGE_MS, POSE_MS, RISES_MS } from '../src/angel/combo.ts';
import { bodyAt } from '../src/angel/finale.ts';
import { mechJoints, swordOf } from '../src/angel/mech.ts';
import { feathersAt } from '../src/angel/wings.ts';
import { lifeOf, type Life } from '../src/angel/life.ts';
import { lightAt } from '../src/angel/light.ts';
import { ANGEL_VIEWS, CLIP, filmAt, lookAt, RESTS_MS } from '../src/angel/views.ts';
import { notePlaces, ribbonFrom } from '../src/angel/path.ts';
import { PLAYER_AT, PLAYER_TALL, RING_AT, RING_RADIUS } from '../src/angel/place.ts';
import { drawAt, PLAYER_BONES, playerJoints, VIOLIN_AT } from '../src/angel/player.ts';
import { viewFor } from '../src/render/camera.ts';

const FORMATS = { 'phone-up': [390, 844], 'tablet-up': [820, 1180], 'tablet-side': [1180, 820], 'phone-side': [844, 390] } as const;
type Format = keyof typeof FORMATS;
const NAMES = Object.keys(FORMATS) as Format[];
function camera(name: Format, finaleMs = 0, choosing = 0): PerspectiveCamera {
  const [w, h] = FORMATS[name], view = lookAt(viewFor(ANGEL_VIEWS, w, h), w / h, finaleMs, choosing), e = view.elevation * Math.PI / 180, a = view.azimuth * Math.PI / 180, eye = new PerspectiveCamera(view.fov, w / h, ...CLIP);
  eye.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(view.distance).add(new Vector3(...view.target)); eye.lookAt(new Vector3(...view.target)); eye.updateMatrixWorld();
  return eye;
}
const spot = (name: Format, at: Vec3, choosing = 0, finaleMs = 0): Vector3 => new Vector3(...at).project(camera(name, finaleMs, choosing));
/** The spikes of the ring reach so far. */
const RIM = RING_RADIUS + 0.45, SPIKE = RING_RADIUS + 0.62;
const onRing = (side: number, up: number, r = RIM): Vec3 => [RING_AT[0] + side * r, RING_AT[1] + up * r, RING_AT[2]];
/** Lower edge of the clock with its ten marks. */
const CLOCK_UP = { 'phone-up': 0.585, 'tablet-up': 0.57 } as const;

test('the ring is large, whole and clear of the clock on every screen', () => {
  for (const name of NAMES) {
    const top = spot(name, onRing(0, 1)), left = spot(name, onRing(-1, 0)), right = spot(name, onRing(1, 0));
    assert.ok(left.x > -1 && right.x < 1, `${name}: ${left.x.toFixed(2)} to ${right.x.toFixed(2)}`);
    if (name in CLOCK_UP) assert.ok(top.y < CLOCK_UP[name as keyof typeof CLOCK_UP], `${name}: top at ${top.y.toFixed(3)}`);
    else assert.ok(spot(name, onRing(0, 1, SPIKE)).y < 1 && left.x > -0.40, `${name}: top ${top.y.toFixed(2)}, left ${left.x.toFixed(2)}`);
    const [w, h] = FORMATS[name], wide = (right.x - left.x) / 2 * w;
    assert.ok(wide > (w > h ? 0.52 : 0.62) * Math.min(w, h), `${name}: ${(wide / Math.min(w, h)).toFixed(2)} of the short side`);
  }
});
test('the violinist stands whole in the picture, on the right', () => {
  for (const name of NAMES) {
    const feet = spot(name, PLAYER_AT), head = spot(name, [PLAYER_AT[0], PLAYER_TALL, PLAYER_AT[2]]), coat = spot(name, [PLAYER_AT[0] + 0.42, 0.4, PLAYER_AT[2]]);
    assert.ok(feet.y > -0.97 && coat.x < 1.05 && feet.x > 0.05, `${name}: feet ${feet.x.toFixed(2)} ${feet.y.toFixed(2)}, coat ${coat.x.toFixed(2)}`);
    assert.ok((head.y - feet.y) / 2 > 0.19, name);
  }
});
/** Right edge of the choices on a wide screen. */
const CHOICES = { 'tablet-side': -0.166, 'phone-side': -0.305 } as const;
test('while the time is chosen the choices hide neither ring nor violinist', () => {
  for (const name of ['tablet-side', 'phone-side'] as const) assert.ok(spot(name, onRing(-1, 0), 1).x > CHOICES[name] && spot(name, onRing(1, 0), 1).x < 1 && spot(name, [PLAYER_AT[0] + 0.42, 0.4, PLAYER_AT[2]], 1).x < 1.02, `${name}: ${spot(name, onRing(-1, 0), 1).x.toFixed(2)}`);
});
const freed = (finaleMs: number) => bodyAt(lifeOf({ started: true, elapsedMs: 300_000, durationMs: 300_000, settleMs: 0, stoodAtMs: -1, finaleMs, calm: false, progress: 1, ambientMs: 300_000 + finaleMs }));
/** Point of its brow, above the eyes. */
const BROW: Vec3 = [0, 1.2, 0.3];
test('its head is in every picture of the fight, on every screen', () => {
  for (const name of NAMES) for (let ms = CAGE_MS; ms <= POSE_MS; ms += 50) {
    const at = spot(name, pointOf(mechJoints(freed(ms)).head, BROW), 0, ms);
    assert.ok(Math.abs(at.x) < 0.97 && Math.abs(at.y) < 0.97 && at.z < 1, `${name} at ${ms}: ${at.x.toFixed(2)} ${at.y.toFixed(2)}`);
  }
});
test('the last pose stands whole in the picture on every screen: wings, swords, feet, violinist', () => {
  for (const name of NAMES) for (const ms of [RESTS_MS, 9_000, 12_000]) {
    const now = freed(ms), joints = mechJoints(now), tips = feathersAt(now.pose.open, (300_000 + ms) / 1_000).map(f => pointOf(joints.trunk, [f.root[0] + f.way[0] * f.long, f.root[1] + f.way[1] * f.long, f.root[2] + f.way[2] * f.long]));
    const all = [...tips, swordOf(now, 'left')[1], swordOf(now, 'right')[1], joints.foot_left.at, joints.foot_right.at, PLAYER_AT].map(p => spot(name, p, 0, ms)), wide = Math.max(...all.map(p => Math.abs(p.x))), high = Math.max(...all.map(p => p.y)), low = Math.min(...all.map(p => p.y));
    assert.ok(wide < 0.99 && high < 0.97 && low > -0.98, `${name} at ${ms}: ${wide.toFixed(2)} wide, ${low.toFixed(2)} to ${high.toFixed(2)}`);
  }
});
test('the picture is cut to the film when the ice shoots up, and to the wide view when the mech rises', () => {
  assert.ok(!filmAt(0) && !filmAt(CAGE_MS - 1) && !filmAt(RISES_MS)); assert.ok(filmAt(CAGE_MS) && filmAt(3_000) && filmAt(RISES_MS - 1));
  for (const name of NAMES) { const a = camera(name, RESTS_MS), b = camera(name, 30_000); assert.ok(a.position.distanceTo(b.position) < 1e-6 && a.fov === b.fov, 'and it stays where it is'); }
});

test('the light goes from green to red, darkens for the fight and ends in the morning', () => {
  const [first, last, storm, morning] = [lightAt(0, 0), lightAt(1, 0), lightAt(1, 3_000), lightAt(1, 12_000)], bright = (c: readonly number[]) => c[0]! + c[1]! + c[2]!;
  assert.ok(first.aurora > 0.9 && last.aurora < 0.3 && last.key[0] > last.key[2] && first.key[2] > first.key[0]);
  assert.ok(bright(storm.sky2) < bright(last.sky2) * 0.6 && bright(morning.sky2) > bright(last.sky2));
  for (let k = 0; k < 400; k++) { const [a, b] = [lightAt(k / 400, 0), lightAt((k + 1) / 400, 0)]; assert.ok(a.sky1.every((v, i) => Math.abs(v - b.sky1[i]!) < 0.02), 'it never jumps'); }
});

const life = (elapsedMs: number, more: object = {}): Life => lifeOf({ started: true, elapsedMs, durationMs: 300_000, settleMs: 0, stoodAtMs: -1, finaleMs: 0, calm: false, progress: elapsedMs / 300_000, ambientMs: elapsedMs, ...more });
test('the violinist draws one stroke in every second, and the bow stays on the strings', () => {
  assert.ok(drawAt(life(10_000)) > 0.8 && drawAt(life(11_000)) < -0.8 && drawAt(life(12_000)) > 0.8);
  for (let ms = 0; ms < 4_000; ms += 100) {
    const { bow, violin, coat, ...arms } = playerJoints(life(ms)), touch = pointOf(violin, [0, 0.128, 0.036]), way = sub3(touch, bow.at), along = dot3(way, bow.way[1]), off = Math.sqrt(Math.max(0, long3(way) ** 2 - along ** 2));
    assert.ok(off < 0.06 && along > 0 && along < 0.42 * PLAYER_TALL, `at ${ms}: ${off.toFixed(3)} beside, ${along.toFixed(2)} along`);
    assert.ok(coat.scale === PLAYER_TALL && Object.values(arms).every(j => j.at.every(Number.isFinite)));
  }
});
test('in a pause the bow waits, with reduced motion it stays where it is, and the last note throws it into the sky', () => {
  assert.ok(Math.abs(drawAt(life(10_000, { settleMs: 900, stoodAtMs: 10_000 }))) < 1e-9);
  assert.equal(drawAt(life(10_000, { calm: true })), drawAt(life(11_000, { calm: true })));
  assert.ok(playerJoints(life(300_000, { finaleMs: 12_000 })).bow.at[1] > PLAYER_TALL * 1.05);
  assert.equal(PLAYER_BONES.length, Object.keys(playerJoints(life(0))).length);
});
test('the ribbon begins at the violin, winds around the crystal and carries thirty notes, one after the other', () => {
  const ribbon = ribbonFrom(VIOLIN_AT), notes = notePlaces(ribbon);
  assert.ok(long3(sub3(ribbon[0]!.at, VIOLIN_AT)) < 1e-6 && ribbon.at(-1)!.at[1] > 9);
  ribbon.slice(1).forEach((p, k) => { assert.ok(p.t > ribbon[k]!.t); assert.ok(long3(sub3(p.at, ribbon[k]!.at)) < 0.7); assert.ok(Math.abs(long3(p.up) - 1) < 1e-6); });
  assert.equal(notes.length, 30); assert.ok(notes.every((n, i) => i === 0 || n.t > notes[i - 1]!.t));
});
