import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onScreen, viewFor, type View, valuesFor } from '../src/render/camera.ts';
import { CLOUDS, CLOUDS_RISEN, DIVE_VIEWS, isTall, isWide, lookAt, moonAt, sunAt } from '../src/dive/views.ts';
import { SURFACE } from '../src/dive/water.ts';

const FORMATS = [['phone upright', 390, 844], ['tablet upright', 820, 1180], ['tablet sideways', 1180, 820], ['phone sideways', 844, 390]] as const;
/** Height in the picture, -1 to 1, of a point in the middle of the scene. */
const heightOf = (view: View, y: number): number => { const low = onScreen(view, 1, 0, -1, 0).at[1], high = onScreen(view, 1, 0, 1, 0).at[1]; return -1 + 2 * (y - low) / (high - low); };

test('at work and at the end the camera is the one drawn for that screen', () => {
  for (const [name, w, h] of FORMATS) {
    const work = viewFor(DIVE_VIEWS, w, h), risen = lookAt(work, w / h, 1);
    assert.equal(lookAt(work, w / h, 0), work, name);
    assert.ok(Math.abs(risen.fov - work.fov) < 10, `${name}: ${risen.fov}`);
    assert.ok(risen.target[1] > work.target[1] + 8, name);
  }
  assert.equal(lookAt(viewFor(DIVE_VIEWS, 390, 844), 390 / 844, 1).fov, 42);
  assert.ok(lookAt(viewFor(DIVE_VIEWS, 844, 390), 844 / 390, 1).fov < 30);
});

test('spire, vessel and sleeper are in the picture at work, and the raised bell at the end', () => {
  for (const [name, w, h] of FORMATS) {
    const work = viewFor(DIVE_VIEWS, w, h), risen = lookAt(work, w / h, 1);
    assert.ok(heightOf(work, 13.2) < 0.95 && heightOf(work, -11.5) > -0.95, name);
    assert.ok(heightOf(risen, 24.5) < 0.95 && heightOf(risen, SURFACE) > -0.6, name);
  }
});

test('the sun sets and the moon rises beside the clock, and at the end the great moon stands behind Barcarole', () => {
  for (const [name, w, h] of FORMATS) {
    const shape = w / h, clouds = valuesFor(CLOUDS, shape).length;
    assert.ok(sunAt(shape, 1)[1] > sunAt(shape, 0)[1] + 0.3, name);
    assert.ok(moonAt(shape, 1, 0)[1] > moonAt(shape, 0, 0)[1] + 0.3, name);
    assert.ok(Math.abs(moonAt(shape, 1, 1)[0]) < 0.1 && moonAt(shape, 1, 1)[2] > 4 * moonAt(shape, 1, 0)[2], name);
    assert.ok(clouds % 3 === 0 && clouds === valuesFor(CLOUDS_RISEN, shape).length, name);
  }
});

test('only screens with room beside the spire get the city left and right', () => {
  assert.deepEqual(FORMATS.map(([, w, h]) => [isTall(w / h), isWide(w / h)]), [[true, false], [true, true], [false, true], [false, true]]);
});
