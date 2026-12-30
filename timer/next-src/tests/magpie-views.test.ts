import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { apart, deck, FIRST, LAST, TOGETHER } from '../src/magpie/bridge.ts';
import { choosingAt, GLIDE_MS, lookAt, lotusAt, MAGPIE_VIEWS, MOON, MOON_R } from '../src/magpie/views.ts';
import { nightOf } from '../src/magpie/night.ts';
import { viewFor } from '../src/render/camera.ts';

const FORMATS = { 'phone-up': [390, 844], 'tablet-up': [820, 1180], 'tablet-side': [1180, 820], 'phone-side': [844, 390] } as const;
/** Lower edge of the clock, its chapter and its ten marks; from -1 to 1. */
const CLOCK_UP = { 'phone-up': 0.52, 'tablet-up': 0.62 } as const;

function spot(name: keyof typeof FORMATS, progress: number, finaleMs: number, at: readonly [number, number, number], choosing = 0): Vector3 {
  const [w, h] = FORMATS[name], view = lookAt(viewFor(MAGPIE_VIEWS, w, h), w / h, progress, finaleMs, choosing), e = view.elevation * Math.PI / 180;
  const camera = new PerspectiveCamera(view.fov, w / h, 8, 220);
  camera.position.set(0, Math.sin(e), Math.cos(e)).multiplyScalar(view.distance).add(new Vector3(...view.target));
  camera.lookAt(new Vector3(...view.target)); camera.updateMatrixWorld();
  return new Vector3(...at).project(camera);
}
const FORMAT_NAMES = Object.keys(FORMATS) as (keyof typeof FORMATS)[];

test('both lovers are in the picture at every moment, from hair to feet', () => {
  for (const name of FORMAT_NAMES) for (let p = 0; p <= 1.001; p += 0.1) {
    const x = apart(nightOf({ started: true, progress: p, elapsedMs: p * 300_000, durationMs: 300_000, ambientMs: 0, finaleMs: 0, settleMs: 0, stoodAtMs: -1, calm: false, tall: true }));
    for (const side of [-1, 1]) for (const high of [0, 6.3]) {
      const s = spot(name, Math.min(1, p), 0, [side * (x + 0.6), deck(x) + high, 1.1]);
      assert.ok(Math.abs(s.x) < 0.97 && Math.abs(s.y) < 0.9, `${name} at ${p.toFixed(1)}: ${s.x.toFixed(2)} ${s.y.toFixed(2)}`);
    }
  }
});

/** Right edge of the choices on a wide screen, from -1 to 1. */
const CHOICES = { 'tablet-side': -0.166, 'phone-side': -0.305 } as const;
test('while the time is chosen the choices hide neither of them, and the camera glides back without a jump', () => {
  for (const name of ['tablet-side', 'phone-side'] as const) {
    const back = spot(name, 0, 0, [-FIRST - 1.4, deck(FIRST) + 3, 1.1], 1), dress = spot(name, 0, 0, [FIRST + 1.8, deck(FIRST) + 1, 1.1], 1);
    assert.ok(back.x > CHOICES[name] && dress.x < 0.95, `${name}: ${back.x.toFixed(2)} ${dress.x.toFixed(2)}`);
  }
  for (const name of ['phone-up', 'tablet-up'] as const) assert.equal(spot(name, 0, 0, [0, 0, 0], 1).x, spot(name, 0, 0, [0, 0, 0]).x, 'upright the choices are above and below');
  const at = (phase: 'ready' | 'working', elapsedMs: number, calm = false) => choosingAt({ phase, elapsedMs, calm });
  assert.equal(at('ready', 0), 1); assert.equal(at('working', 0), 1); assert.equal(at('working', GLIDE_MS), 0); assert.equal(at('working', 0, true), 0);
  for (let ms = 0; ms < GLIDE_MS; ms += 16) assert.ok(at('working', ms) - at('working', ms + 16) < 0.02 && at('working', ms) >= at('working', ms + 16));
});

test('the moon stays clear of the clock, whole, and behind the couple at the end', () => {
  for (const name of FORMAT_NAMES) for (const p of [0, 0.5, 1]) {
    const top = spot(name, p, 0, [MOON[0], MOON[1] + MOON_R, MOON[2]]), side = spot(name, p, 0, [MOON[0] - MOON_R, MOON[1], MOON[2]]);
    if (name in CLOCK_UP) assert.ok(top.y < CLOCK_UP[name as keyof typeof CLOCK_UP], `${name} at ${p}: ${top.y.toFixed(2)}`);
    else assert.ok(top.y < 0.99 && side.x > -0.46, `${name} at ${p}: ${top.y.toFixed(2)} ${side.x.toFixed(2)}`);
  }
  for (const name of FORMAT_NAMES) {
    const he = spot(name, 1, 9_000, [-TOGETHER, 3.5, 1.1]), rim = spot(name, 1, 9_000, [MOON[0] - MOON_R, MOON[1], MOON[2]]);
    assert.ok(he.x > rim.x && LAST > TOGETHER);
  }
});

test('they grow as they come closer: the camera only ever moves in', () => {
  for (const name of FORMAT_NAMES) {
    const [w, h] = FORMATS[name], from = viewFor(MAGPIE_VIEWS, w, h);
    let before = lookAt(from, w / h, 0, 0).distance;
    for (let k = 1; k <= 100; k++) { const now = lookAt(from, w / h, k / 100, 0).distance; assert.ok(now < before); before = now; }
    assert.ok(before < from.distance * 0.72);
    assert.ok(Math.abs(lookAt(from, w / h, 1, 1).distance - before) < 0.01, 'no jump at zero');
  }
});

test('every lotus lamp is in the picture when it opens, on every screen', () => {
  for (const name of FORMAT_NAMES) for (let k = 0; k < 10; k++) {
    const [w, h] = FORMATS[name], p = Math.min(1, k / 10 + 0.02), { at, size } = lotusAt(k, lookAt(viewFor(MAGPIE_VIEWS, w, h), w / h, p, 0), w / h), s = spot(name, p, 0, at);
    assert.ok(Math.abs(s.x) < 0.95 && s.y > -0.93 && s.y < -0.3 && size > 0.2, `${name}, lamp ${k}: ${s.x.toFixed(2)} ${s.y.toFixed(2)}`);
  }
});
