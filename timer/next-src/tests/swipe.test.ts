import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Swipe } from '../src/ui/swipe.ts';

const finger = () => new Swipe(200);          // a window is 200 points wide

test('a touch that hardly moves is a tap', () => {
  const s = finger();
  s.down(100, 0);
  assert.equal(s.move(104, 20), 0);
  assert.deepEqual(s.up(60), { tapAt: 100 });
});

test('the hall follows the finger: to the left means on to the next window', () => {
  const s = finger();
  s.down(300, 0);
  const all = [280, 240, 200].map((x, i) => s.move(x, 16 * (i + 1)));
  assert.ok(Math.abs(all.reduce((a, b) => a + b) - 0.5) < 1e-9, 'half a window for half its width');
});

test('letting go tells how fast it was, and a finger that rested first is not a flick', () => {
  const fast = finger();
  fast.down(300, 0); fast.move(260, 16); fast.move(220, 32);
  const end = fast.up(34);
  assert.ok(end && 'speed' in end && end.speed > 5, JSON.stringify(end));
  const slow = finger();
  slow.down(300, 0); slow.move(260, 16); slow.move(220, 32);
  assert.deepEqual(slow.up(600), { speed: 0 });
});

test('without a touch nothing happens', () => {
  const s = finger();
  assert.equal(s.move(10, 0), 0);
  assert.equal(s.up(5), null);
  s.down(5, 0); s.cancel();
  assert.equal(s.up(9), null);
});
