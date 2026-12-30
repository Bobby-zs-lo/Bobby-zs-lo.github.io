import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MOST_MINUTES, QUICK_PICKS, readSettings, saveSettings, stepMinutes } from '../src/app/settings.ts';

function memory(first?: string): Pick<Storage, 'getItem' | 'setItem'> & { value: string | null } {
  return { value: first ?? null, getItem() { return this.value; }, setItem(_k, v) { this.value = v; } };
}

test('minutes stay between 1 and the most', () => {
  assert.equal(stepMinutes(1, -1), 1);
  assert.equal(stepMinutes(5, 1), 6);
  assert.equal(stepMinutes(MOST_MINUTES, 1), MOST_MINUTES);
  assert.ok(QUICK_PICKS.every(m => m >= 1 && m <= MOST_MINUTES));
});

test('remembers the last choice', () => {
  const store = memory();
  saveSettings(store, { minutes: 15, muted: true, world: 'hoard' });
  assert.deepEqual(readSettings(store), { minutes: 15, muted: true, world: 'hoard' });
});

test('damaged or missing settings give sensible ones', () => {
  for (const bad of [undefined, 'x{', 'null', '{"minutes":0}', '{"minutes":"5"}', '{"minutes":2.5,"muted":1,"world":3}', '[]']) {
    assert.deepEqual(readSettings(memory(bad)), { minutes: 5, muted: false, world: 'castle' }, String(bad));
  }
});

test('blocked storage is not an error', () => {
  const blocked = { getItem(): string { throw new Error('blocked'); }, setItem(): void { throw new Error('blocked'); } };
  assert.deepEqual(readSettings(blocked), { minutes: 5, muted: false, world: 'castle' });
  saveSettings(blocked, { minutes: 1, muted: false, world: 'castle' });
});
