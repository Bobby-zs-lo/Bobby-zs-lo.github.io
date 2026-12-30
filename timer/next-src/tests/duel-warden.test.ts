import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Vec3 } from '../src/core/place.ts';
import { long3, sub3 } from '../src/core/rig.ts';
import { mixStance, STANCES, type StanceName } from '../src/duel/stances.ts';
import { PLATES } from '../src/duel/story.ts';
import { ABYSS, GIANT, PLATE_ON, standFor, WARDEN_BONES, wardenJoints, type Warden } from '../src/duel/warden.ts';

const NAMES = Object.keys(STANCES) as StanceName[];
const giant = (name: StanceName, more: Partial<Warden> = {}): Warden => ({ at: ABYSS, yaw: 0, scale: GIANT, stance: STANCES[name], jolt: 0, ...more });

test('every stance gives every bone a place, and every plate hangs on a bone', () => {
  for (const name of NAMES) {
    const { bones, wings, places } = wardenJoints(giant(name), 0.1);
    for (const bone of WARDEN_BONES) assert.ok([...bones[bone].at, ...bones[bone].way.flat(), bones[bone].scale].every(Number.isFinite), `${name} ${bone}`);
    for (const w of wings) { assert.equal(w.fingers.length, 5); assert.ok([w.shoulder, w.elbow, w.wrist, ...w.fingers.flat(), ...w.hem].flat().every(Number.isFinite)); }
    assert.ok(Object.values(places).flat().every(Number.isFinite));
  }
  for (const p of PLATES) assert.ok(WARDEN_BONES.includes(PLATE_ON[p]), p);
});

test('it is a colossus: more than twenty times as tall as the fighter', () => {
  const { crown } = wardenJoints(giant('roar')).places;
  assert.ok(crown[1] - ABYSS[1] > 20 * 2.25, `${crown[1] - ABYSS[1]}`);
});

test('it can be placed so that its blade or its fist is exactly where the fighter meets it', () => {
  const spot: Vec3 = [1.5, 9, 7];
  for (const [place, name] of [['edge', 'swing'], ['edge', 'sweep'], ['fistLeft', 'fistDown'], ['fistLeft', 'punch']] as const) {
    const at = standFor(place, spot, STANCES[name], 0.1), there = wardenJoints(giant(name, { at, yaw: 0.1 })).places[place];
    assert.ok(long3(sub3(there, spot)) < 1e-6, name);
  }
});

test('a blow bends it back, and wings on both sides mirror each other', () => {
  const calm = wardenJoints(giant('roar')).places.head, hit = wardenJoints(giant('roar', { jolt: 1 })).places.head;
  assert.ok(hit[2] < calm[2] - 2, 'the head goes back');
  const [l, r] = wardenJoints(giant('fury', { at: [0, 0, 0] })).wings;
  assert.ok(Math.abs(l.wrist[0] + r.wrist[0]) < 1e-6 && Math.abs(l.wrist[1] - r.wrist[1]) < 1e-6 && l.wrist[0] > 0);
});

test('half way between two stances lies between them', () => {
  const m = mixStance(STANCES.swingUp, STANCES.swing, 0.5);
  m.right.forEach((v, i) => assert.ok(Math.abs(v - (STANCES.swingUp.right[i]! + STANCES.swing.right[i]!) / 2) < 1e-9));
});
