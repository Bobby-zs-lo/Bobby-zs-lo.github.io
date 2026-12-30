import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SESSION_KEY, clearSession, readSession, saveSession } from '../src/core/session.ts';
import { Countdown } from '../src/core/clock.ts';

const NOW = 1_800_000_000_000;
const HOUR = 3_600_000;
const known = (id: string) => id === 'castle';

function memory(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[SESSION_KEY, initial]]);
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
  };
}
const running = { worldId: 'castle', durationMs: 300_000, remainingMs: 200_000, paused: false };

test('the new app keeps its timer apart from the current app on the same site', () => {
  assert.notEqual(SESSION_KEY, 'pt.session');
});

test('a running timer goes on while the app is closed', () => {
  const m = memory();
  assert.equal(saveSession(m, running, NOW), true);
  assert.deepEqual(readSession(m, NOW + 50_000, known), { status: 'running', worldId: 'castle', durationMs: 300_000, remainingMs: 150_000 });
});

test('one save at the start is enough: it never goes stale', () => {
  const m = memory();
  let at = NOW;
  const c = new Countdown(300_000, { now: () => at });
  c.start();
  saveSession(m, { worldId: 'castle', durationMs: c.durationMs, remainingMs: c.remaining(), paused: false }, at);
  for (const later of [1, 59_500, 299_999]) {
    at = NOW + later;
    assert.equal(readSession(m, at, known)?.remainingMs, c.remaining());
  }
});

test('a paused timer stays where it was', () => {
  const m = memory();
  saveSession(m, { ...running, paused: true }, NOW);
  assert.deepEqual(readSession(m, NOW + 5 * HOUR, known), { status: 'paused', worldId: 'castle', durationMs: 300_000, remainingMs: 200_000 });
});

test('a timer that ran out while the app was closed is reported as finished', () => {
  const m = memory();
  saveSession(m, running, NOW);
  assert.deepEqual(readSession(m, NOW + 200_000, known), { status: 'finished', worldId: 'castle', durationMs: 300_000, remainingMs: 0 });
});

test('old news is dropped: finished over an hour ago, or paused over a day ago', () => {
  const m = memory();
  saveSession(m, running, NOW);
  assert.equal(readSession(m, NOW + 200_000 + HOUR, known)?.status, 'finished');
  assert.equal(readSession(m, NOW + 200_001 + HOUR, known), null);
  saveSession(m, { ...running, paused: true }, NOW);
  assert.equal(readSession(m, NOW + 24 * HOUR, known)?.status, 'paused');
  assert.equal(readSession(m, NOW + 24 * HOUR + 1, known), null);
});

test('a clock that was set back never gives more time than was saved', () => {
  const m = memory();
  saveSession(m, running, NOW);
  assert.equal(readSession(m, NOW - HOUR, known)?.remainingMs, 200_000);
});

test('nothing stored, a world that no longer exists, and damaged data all mean a fresh start', () => {
  assert.equal(readSession(memory(), NOW, known), null);
  const m = memory();
  saveSession(m, { ...running, worldId: 'gone' }, NOW);
  assert.equal(readSession(m, NOW, known), null);
  const good = { version: 1, worldId: 'castle', durationMs: 300_000, remainingMs: 200_000, paused: false, savedAt: NOW };
  assert.equal(readSession(memory(JSON.stringify(good)), NOW, known)?.status, 'running');
  const damaged = ['', 'x', 'null', '7', '[]', '{}', ...[
    { version: 2 }, { worldId: 5 }, { durationMs: 0 }, { durationMs: 'a' }, { durationMs: 300_500 }, { remainingMs: -1 }, { remainingMs: 300_001 }, { paused: 'no' }, { savedAt: null },
  ].map(change => JSON.stringify({ ...good, ...change }))];
  for (const raw of damaged) assert.equal(readSession(memory(raw), NOW, known), null, raw);
});

test('clearing forgets the timer', () => {
  const m = memory();
  saveSession(m, running, NOW); clearSession(m);
  assert.equal(m.data.size, 0);
});

test('storage that refuses to work never breaks the timer', () => {
  const refuse = () => { throw new Error('blocked'); };
  const blocked = { getItem: refuse, setItem: refuse, removeItem: refuse };
  assert.equal(saveSession(blocked, running, NOW), false);
  assert.equal(readSession(blocked, NOW, known), null);
  assert.doesNotThrow(() => clearSession(blocked));
});
