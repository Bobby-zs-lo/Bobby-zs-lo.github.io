import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { CLIP, lookAt, ringOn, STANDS, STAR_VIEWS, TREE_AT, type RingSpot } from '../src/star/views.ts';
import { viewFor } from '../src/render/camera.ts';

const FORMATS = { 'phone-up': [390, 844], 'tablet-up': [820, 1180], 'tablet-side': [1180, 820], 'phone-side': [844, 390] } as const;
type Format = keyof typeof FORMATS;
const FORMAT_NAMES = Object.keys(FORMATS) as Format[];
/** Lower edge of the clock, its chapter and its ten marks; from -1 to 1. */
const CLOCK_UP = { 'phone-up': 0.585, 'tablet-up': 0.57 } as const;
/** How far the gems and arches reach over the inner edge of the ring. */
const RIM = 1.15;
/** The spike over the first gem reaches further. */
const TIP = 1.34;

function camera(name: Format, finaleMs = 0, choosing = 0): PerspectiveCamera {
  const [w, h] = FORMATS[name], view = lookAt(viewFor(STAR_VIEWS, w, h), w / h, finaleMs, choosing), e = view.elevation * Math.PI / 180, a = view.azimuth * Math.PI / 180;
  const eye = new PerspectiveCamera(view.fov, w / h, ...CLIP);
  eye.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(view.distance).add(new Vector3(...view.target));
  eye.lookAt(new Vector3(...view.target)); eye.updateMatrixWorld();
  return eye;
}
const spot = (name: Format, at: readonly [number, number, number], choosing = 0): Vector3 => new Vector3(...at).project(camera(name, 0, choosing));
const ring = (name: Format): RingSpot => ringOn(FORMATS[name][0] / FORMATS[name][1]);
const edge = (name: Format, side: number, choosing = 0): Vector3 => { const { at, radius } = ring(name); return spot(name, [at[0] + side * radius * RIM, at[1], at[2]], choosing); };

test('the ring stays clear of the clock and inside the picture', () => {
  for (const name of FORMAT_NAMES) {
    const { at, radius } = ring(name), top = spot(name, [at[0], at[1] + radius * RIM, at[2]]), left = edge(name, -1), right = edge(name, 1);
    assert.ok(right.x < 1.0 && left.x > -1.0, `${name}: ${left.x.toFixed(2)} to ${right.x.toFixed(2)}`);
    const tip = spot(name, [at[0], at[1] + radius * TIP, at[2]]);
    if (name in CLOCK_UP) assert.ok(tip.y < CLOCK_UP[name as keyof typeof CLOCK_UP], `${name}: tip at ${tip.y.toFixed(3)}`);
    else assert.ok(top.y < 0.99 && left.x > -0.40, `${name}: top at ${top.y.toFixed(2)}, left at ${left.x.toFixed(2)}`);
    const wide = right.x - left.x, [w, h] = FORMATS[name];
    assert.ok(Math.min(wide * w, 2 * (top.y - spot(name, at).y) * h) > 0.5 * Math.min(w, h) * 2 * 0.98, `${name}: the ring is large`);
  }
});

/** How far the longest cape lies behind the feet. */
const TRAIN = 0.95;
/** Right end of "Time's up!" on a wide screen, and between which heights it stands. */
const WORDS = { 'tablet-side': { right: -0.22, low: 0.70, high: 0.90 }, 'phone-side': { right: -0.35, low: 0.68, high: 0.92 } } as const, SPIKES = 1.22;
test('after zero the words at the top left do not touch the ring', () => {
  for (const name of ['tablet-side', 'phone-side'] as const) {
    const { at, radius } = ring(name), { right, low, high } = WORDS[name], eye = camera(name, 9_000);
    for (let a = 0; a < 360; a += 2) {
      const p = new Vector3(at[0] + Math.sin(a * Math.PI / 180) * radius * SPIKES, at[1] + Math.cos(a * Math.PI / 180) * radius * SPIKES, at[2]).project(eye);
      assert.ok(p.y < low || p.y > high || p.x > right, `${name}: ${p.x.toFixed(2)} ${p.y.toFixed(2)}`);
      assert.ok(p.y < 1.03, `${name}: the spikes are cut off at ${p.y.toFixed(2)}`);
    }
  }
});

test('the keeper stands whole in the picture at every age, below the middle of the star', () => {
  for (const name of FORMAT_NAMES) {
    const feet = spot(name, [STANDS[0], 0, STANDS[2] + TRAIN]), hair = spot(name, [STANDS[0], 2.3, STANDS[2]]);
    assert.ok(feet.y > -0.99 && Math.abs(feet.x) < 0.6 && hair.y < spot(name, ring(name).at).y, `${name}: feet ${feet.y.toFixed(2)}, hair ${hair.y.toFixed(2)}`);
    assert.ok((hair.y - feet.y) / 2 > 0.19, `${name}: tall enough to be read, ${((hair.y - feet.y) / 2).toFixed(2)}`);
  }
});

test('the tree stands beside the star, not in front of it', () => {
  for (const name of FORMAT_NAMES) {
    const [x, , z] = TREE_AT(FORMATS[name][0] / FORMATS[name][1]), stem = spot(name, [x, 1.5, z]);
    assert.ok(stem.x > spot(name, ring(name).at).x + 0.3 && stem.x < 0.95, `${name}: ${stem.x.toFixed(2)}`);
  }
});

/** Right edge of the choices on a wide screen, from -1 to 1. */
const CHOICES = { 'tablet-side': -0.166, 'phone-side': -0.305 } as const;
test('while the time is chosen the choices hide neither star nor keeper', () => {
  for (const name of ['tablet-side', 'phone-side'] as const) {
    const keeper = spot(name, [STANDS[0] - 0.45, 1, STANDS[2]], 1);
    assert.ok(edge(name, -1, 1).x > CHOICES[name] && keeper.x > CHOICES[name] && edge(name, 1, 1).x < 1, `${name}: ring ${edge(name, -1, 1).x.toFixed(2)}, keeper ${keeper.x.toFixed(2)}`);
  }
});
/** Upright they stand above and below: lower edge of the name of the world, upper edge of the minutes. */
const BETWEEN = { 'phone-up': [-0.635, 0.505], 'tablet-up': [-0.627, 0.49] } as const;
test('on an upright screen ring and child fit between the choices', () => {
  for (const name of ['phone-up', 'tablet-up'] as const) {
    const [low, high] = BETWEEN[name], { at, radius } = ring(name), top = spot(name, [at[0], at[1] + radius * RIM, at[2]], 1), feet = spot(name, [STANDS[0], 0, STANDS[2] + 0.1], 1);
    assert.ok(top.y < high && feet.y > low, `${name}: ring ${top.y.toFixed(3)}, feet ${feet.y.toFixed(3)}`);
  }
});

test('nothing is cut off by the camera: the near paving and the far rocks lie within its reach', () => {
  assert.ok(CLIP[0] < 1.6 && CLIP[1] > 330 && CLIP[1] / CLIP[0] < 1_000);
});
