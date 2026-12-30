import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createWakeLock, type Screen } from '../src/app/wake.ts';

const settled = () => new Promise(done => setTimeout(done, 5));

/** A screen whose answers can be held back. */
function fake({ refuse = false } = {}) {
  const seen = { asked: 0, held: 0, visible: true, let: () => {} };
  let gate: Promise<void> = Promise.resolve();
  const screen: Screen = {
    visible: () => seen.visible,
    async request() {
      seen.asked++;
      await gate;
      if (refuse) throw new Error('refused');
      seen.held++;
      let gone = () => {};
      return { async release() { await gate; seen.held--; gone(); }, addEventListener: (_: 'release', f: () => void) => { gone = f; } };
    },
  };
  const hold = () => { gate = new Promise(done => { seen.let = done; }); };
  return { seen, screen, hold };
}

test('pausing while the request is still on its way lets the screen sleep', async () => {
  const { seen, screen, hold } = fake(), lock = createWakeLock(screen);
  hold(); lock.want(true); lock.want(false); seen.let();
  await settled();
  assert.equal(seen.held, 0);
});

test('continuing while the release is still on its way keeps the screen on', async () => {
  const { seen, screen, hold } = fake(), lock = createWakeLock(screen);
  lock.want(true); await settled();
  hold(); lock.want(false); lock.want(true); seen.let();
  await settled();
  assert.equal(seen.held, 1);
});

test('a refusal is accepted, and asked again only when the app comes back', async () => {
  const { seen, screen } = fake({ refuse: true }), lock = createWakeLock(screen);
  lock.want(true); await settled();
  assert.equal(seen.asked, 1);
  lock.look(); await settled();
  assert.equal(seen.asked, 2);
});

test('does not ask while the page is hidden', async () => {
  const { seen, screen } = fake(), lock = createWakeLock(screen);
  seen.visible = false; lock.want(true); await settled();
  assert.equal(seen.asked, 0);
  seen.visible = true; lock.look(); await settled();
  assert.equal(seen.held, 1);
});
