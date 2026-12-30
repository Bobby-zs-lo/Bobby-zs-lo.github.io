import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CASTLE_VIEWS } from '../src/castle/views.ts';
import { viewFor as viewOf } from '../src/render/camera.ts';

const viewFor = (width: number, height: number) => viewOf(CASTLE_VIEWS, width, height);

test('the four formats show the castle exactly as in the approved drawing', () => {
  assert.deepEqual(viewFor(780, 1688), { target: [0.2, 4.7, 0], azimuth: 32, elevation: 30, fov: 40, distance: 52 });
  assert.deepEqual(viewFor(1688, 780), { target: [0.4, 5, 0], azimuth: 32, elevation: 18, fov: 26, distance: 44.5 });
  assert.deepEqual(viewFor(1230, 1770), { target: [0.4, 6.4, 0], azimuth: 32, elevation: 28, fov: 36, distance: 52 });
  assert.deepEqual(viewFor(1770, 1230), { target: [0.4, 4.6, 0], azimuth: 32, elevation: 24, fov: 31, distance: 45 });
});

test('every shape in between changes smoothly', () => {
  for (let shape = 0.4; shape < 2.6; shape *= 1.01) {
    const a = viewFor(shape * 1000, 1000), b = viewFor(shape * 1010, 1000);
    assert.ok(Math.abs(a.fov - b.fov) < 1.2 && Math.abs(a.distance - b.distance) < 1.2 && Math.abs(a.target[1] - b.target[1]) < 0.4, `at ${shape}`);
  }
});

test('on a very narrow screen the island keeps its full width', () => {
  const across = (w: number, h: number) => { const v = viewFor(w, h); return Math.tan(v.fov * Math.PI / 360) * v.distance * w / h; };
  assert.ok(Math.abs(across(300, 1000) - across(462, 1000)) < 0.1);
  assert.ok(across(462, 1000) > 8.7);
});

test('a window without a size does not break the picture', () => {
  assert.ok(Number.isFinite(viewFor(0, 0).fov));
});
