import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LAND, landmarkAt, LANDMARKS, ROUND, stands } from '../src/rider/land.ts';
import { MOUNTS } from '../src/rider/mounts.ts';
import { AGES } from '../src/rider/story.ts';
import { eyeOf, lookAt, seenAt, shapeView } from '../src/rider/views.ts';
import { FAR, GROUND, STAR, wayAt } from '../src/rider/way.ts';

const SHAPES = [390 / 844, 820 / 1180, 1180 / 820, 844 / 390], LAP = Array.from({ length: 400 }, (_, i) => i * 3.1);
const view = (shape: number, size: number) => lookAt(shapeView(shape), shape, { size, lift: 0, tip: [0, 4, 0], finaleMs: 0, rush: 0, choosing: 0 });

test('every age has its land and its landmark', () => {
  assert.equal(LAND.length, AGES); assert.equal(LANDMARKS.length, AGES);
  for (const kinds of LAND) { const all = kinds.reduce((n, k) => n + k.count, 0); assert.ok(all >= 50 && all < 420, `${all}`); }
});

test('nothing stands on the road or in front of the camera', () => {
  LAND.forEach((kinds, age) => kinds.forEach((k, slot) => {
    const eyes = [age, age + 1].flatMap(a => SHAPES.map(shape => eyeOf(view(shape, MOUNTS[a]!.size))));
    for (const behind of LAP) for (let i = 0; i < k.count; i += 1 + Math.floor(k.count / 24)) {
      const { at, size, s, x } = stands(k, slot, i, behind, behind / 8.6), top = at[1] + k.high * size, wide = k.wide * size;
      if (Math.abs(x) < 2.4 + wide * 0.8) assert.ok(top < wayAt(s)[1] - 0.45, `${k.model} at ${s.toFixed(0)},${x.toFixed(0)} stands through the road: ${top.toFixed(1)}`);
      for (const eye of eyes) if (Math.hypot(at[0] - eye[0], at[2] - eye[2]) < wide + 1.2) assert.ok(top < eye[1] - 0.9 || at[1] - wide > eye[1] + 3, `${k.model} of age ${age} at ${s.toFixed(0)},${x.toFixed(0)} hides the picture`);
    }
  }));
});

test('nothing hides the clock in the sky: star and hour arc stay free', () => {
  const starX = STAR[0] / -STAR[2], starY = STAR[1] / -STAR[2];
  LAND.forEach((kinds, age) => kinds.forEach((k, slot) => {
    if (k.float) return;                                       // what flies passes quickly
    const eyes = SHAPES.map(shape => eyeOf(view(shape, MOUNTS[age]!.size)));
    for (const behind of LAP) for (let i = 0; i < k.count; i += 1 + Math.floor(k.count / 30)) {
      const { at, size, s, x } = stands(k, slot, i, behind, behind / 8.6);
      for (const eye of eyes) {
        const deep = eye[2] - at[2]; if (deep < 3) continue;
        const aside = Math.abs((at[0] - eye[0]) / deep - starX), top = (at[1] + k.high * size - eye[1]) / deep;
        assert.ok(aside > 0.115 || top < starY - 0.085, `${k.model} at ${s.toFixed(0)},${x.toFixed(0)}: ${top.toFixed(3)} high, ${aside.toFixed(3)} aside`);
      }
    }
  }));
});

test('things come out of the haze and leave outside the picture', () => {
  LAND.forEach((kinds, age) => kinds.forEach((k, slot) => {
    for (let i = 0; i < k.count; i += 5) {
      let last = stands(k, slot, i, 0, 0);
      for (let behind = 0.3; behind < 2 * ROUND; behind += 0.3) {
        const now = stands(k, slot, i, behind, behind / 8.6);
        if (now.s > last.s + 1) {
          assert.ok(now.size < 1e-3 && now.s > FAR - 2, `${k.model} pops up at ${now.s}`);
          for (const shape of SHAPES) { const [sx, , deep] = seenAt(view(shape, MOUNTS[age]!.size), shape, last.at), wide = k.wide * last.size; assert.ok(deep < wide * 0.2 + 0.5 || Math.abs(sx) > 1 + 2.4 * wide / deep, `${k.model} vanishes in the picture at x ${last.x.toFixed(0)}: ${sx.toFixed(2)}, ${deep.toFixed(1)} deep`); }
        } else assert.ok(Math.abs(now.size - last.size) < 0.03 && Math.hypot(now.at[0] - last.at[0], now.at[1] - last.at[1], now.at[2] - last.at[2]) < 0.6);
        last = now;
      }
    }
  }));
});

test('the landmark stands below the star and comes nearer', () => {
  const a = landmarkAt(0), b = landmarkAt(1);
  assert.ok(Math.abs(a[2]) > Math.abs(b[2]) + 60 && a[1] === GROUND);
  for (const shape of SHAPES) { const v = view(shape, 1), [x] = seenAt(v, shape, b); assert.ok(Math.abs(x) < 0.75, `${x}`); }
});
