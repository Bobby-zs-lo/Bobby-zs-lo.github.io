import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openStorage } from '../src/app/storage.ts';
import { Play } from '../src/app/play.ts';
import { readSettings } from '../src/app/settings.ts';

test('a browser that forbids storage altogether still gets a working timer', () => {
  const storage = openStorage(() => { throw new DOMException('denied', 'SecurityError'); });
  assert.deepEqual(readSettings(storage), { minutes: 5, muted: false, world: 'castle' });
  const play = new Play({ storage, worldId: 'castle' });
  play.choose(60_000); play.start(); play.pause(); play.home();
  assert.equal(play.phase, 'ready');
});

test('otherwise the real storage is used', () => {
  const real = { getItem: () => 'x', setItem() {}, removeItem() {} };
  assert.equal(openStorage(() => real), real);
});
