import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROLES, STRIDE, poseAt } from '../src/castle/poses.ts';

test('every pose moves smoothly: no limb jumps between two frames', () => {
  for (const role of ROLES) {
    for (let t = 0; t < 12_000; t += 16) {
      const a = poseAt(role, t, t, 0), b = poseAt(role, t + 16, t + 16, 0);
      for (const h of [0, 1] as const) {
        const d = Math.hypot(...a.hands[h].map((v, i) => v - (b.hands[h][i] ?? 0)));
        assert.ok(d < 0.16, `${role}: hand moves ${d.toFixed(3)} at ${t}`);
      }
      assert.ok(Math.abs(a.hop - b.hop) < 0.04 && Math.abs(a.lean - b.lean) < 0.05, `${role} at ${t}`);
    }
  }
});

test('the hammer lands on every full second, so that each second can be seen', () => {
  for (let s = 0; s < 20; s++) {
    assert.ok(poseAt('hammer', 0, s * 1_000, 0).swing > 1.3);
    assert.ok(poseAt('hammer', 0, s * 1_000 + 750, 0).swing < 0.05);
  }
});

test('arms never reach further than they are long', () => {
  for (const role of ROLES) for (let t = 0; t < 6_000; t += 50) {
    poseAt(role, t, t, t / 1000).hands.forEach((hand, h) => {
      const d = Math.hypot(hand[0] - (h ? 0.27 : -0.27), hand[1] - 0.76, hand[2] - 0.02);
      assert.ok(d < 0.62, `${role} reaches ${d.toFixed(2)}`);
    });
  }
});

test('when walking, one foot is always on the ground and it does not slide', () => {
  const step = 0.02;                                     // the body moves this far along +z
  let planted = 0;
  for (let d = 1; d < 9; d += step) {
    const a = poseAt('carry', 0, 0, d), b = poseAt('carry', 0, 0, d + step);
    assert.ok(a.feet.some(f => f.lift === 0));
    a.feet.forEach((foot, k) => {
      const later = b.feet[k]!;
      if (foot.lift > 0 || later.lift > 0) return;
      planted++;
      assert.ok(Math.abs(later.z + step - foot.z) < step * 0.05, `slides ${later.z + step - foot.z}`);
    });
  }
  assert.ok(planted > 300);
  assert.ok(STRIDE > 0.3);
});

test('everybody blinks now and then, but not all at once', () => {
  let closed = 0, together = 0;
  for (let t = 0; t < 60_000; t += 20) {
    const eyes = [0, 1.7, 3.1, 4.9].map(phase => poseAt('rest', t + phase * 1000, 0, 0).blink);
    closed += eyes.filter(Boolean).length;
    if (eyes.every(Boolean)) together++;
  }
  assert.ok(closed > 60 && closed < 1_500);
  assert.equal(together, 0);
});
