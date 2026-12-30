import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BEATS, FILM_MS, candlesAt, doorsAt, lampAt, visitorAt } from '../src/hall/film.ts';
import { cameraAt, menuCamera } from '../src/hall/camera.ts';
import { DOOR, RADIUS } from '../src/hall/place.ts';

const EVERY = Array.from({ length: Math.ceil(FILM_MS / 50) + 1 }, (_, i) => i * 50), SHAPES = [0.46, 0.75, 1.33, 2.16];

test('the film is short, and nothing happens before the touch', () => {
  assert.ok(FILM_MS >= 10_000 && FILM_MS <= 15_000);
  assert.deepEqual([doorsAt(0), candlesAt(0), lampAt(0)], [0, 0, 0]);
});

test('the doors give way slowly, then swing wide, and stay open', () => {
  assert.ok(doorsAt(BEATS.push) < 0.01);
  assert.ok(doorsAt(BEATS.swing) > 0.02 && doorsAt(BEATS.swing) < 0.25);
  for (const [i, ms] of EVERY.entries()) if (i) assert.ok(doorsAt(ms) >= doorsAt(EVERY[i - 1]!), `${ms}`);
  assert.equal(doorsAt(FILM_MS), 1);
});

test('nobody walks through a closed door', () => {
  for (const ms of EVERY) if (visitorAt(ms).z < DOOR.z + 0.2) assert.ok(doorsAt(ms) > 0.12, `at ${ms} the doors are open by ${doorsAt(ms)}`);
});

test('the visitor always goes ahead, never faster than somebody in a hurry, and stands still at the end', () => {
  for (const [i, ms] of EVERY.entries()) {
    if (!i) continue;
    const by = visitorAt(EVERY[i - 1]!).z - visitorAt(ms).z;
    assert.ok(by >= -1e-9, `back at ${ms}`);
    if (ms < BEATS.unseen[0] || ms > BEATS.unseen[1]) assert.ok(by / 0.05 < 3.2, `${by / 0.05} m/s at ${ms}`);
  }
  assert.ok(visitorAt(FILM_MS).walking < 0.01 && visitorAt(FILM_MS).pushing < 0.01);
});

test('while the visitor takes a short cut, the camera looks up and cannot see it', () => {
  for (const shape of SHAPES) for (let ms = BEATS.unseen[0]; ms <= BEATS.unseen[1]; ms += 50) {
    const { eye, to, fov } = cameraAt(ms, shape), { z } = visitorAt(ms), away = [0 - eye[0], 1.8 - eye[1], z - eye[2]], look = to.map((v, k) => v - eye[k]!);
    const up = Math.asin(look[1]! / Math.hypot(...look)) - Math.asin(away[1]! / Math.hypot(...away)), behind = away[2]! > 0;
    assert.ok(behind || up > fov / 2 * Math.PI / 180, `${shape} at ${ms}`);
  }
});

test('all candles burn and the chandelier shines before the film ends', () => {
  assert.ok(candlesAt(BEATS.swing) === 0 && lampAt(BEATS.swing) === 0);
  assert.ok(candlesAt(FILM_MS) > 2 * RADIUS + 6 && lampAt(FILM_MS) === 1);
});

test('the camera moves without a jolt, passes through the doorway, and ends where the menu begins', () => {
  for (const shape of SHAPES) {
    let before = cameraAt(0, shape), speed = 0;
    for (const ms of EVERY.slice(1)) {
      const now = cameraAt(ms, shape), by = Math.hypot(...now.eye.map((v, k) => v - before.eye[k]!)) / 0.05;
      assert.ok(Math.abs(by - speed) < 1.1, `${shape}: from ${speed} to ${by} m/s at ${ms}`);
      if (Math.abs(now.eye[2] - DOOR.z) < 1.4) assert.ok(Math.abs(now.eye[0]) < 1.6 && now.eye[1] < 6.5 && now.eye[1] > 0.6, `${shape}: ${now.eye} is in the wall`);
      if (now.eye[1] > 13 && now.eye[1] < 26) assert.ok(Math.hypot(now.eye[0], now.eye[2]) > 5.5, 'in the chandelier');
      before = now; speed = by;
    }
    const end = cameraAt(FILM_MS, shape), menu = menuCamera(shape);
    for (const key of ['eye', 'to'] as const) end[key].forEach((v, k) => assert.ok(Math.abs(v - menu[key][k]!) < 1e-6, `${shape} ${key}`));
    assert.ok(Math.abs(end.fov - menu.fov) < 1e-6);
  }
});
