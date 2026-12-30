import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTheatre, type Playable } from '../src/app/theatre.ts';
import type { Scenery } from '../src/render/stage.ts';

function setUp() {
  const log: string[] = [], asked: string[] = [], waiting = new Map<string, (ok: boolean) => void>();
  const stage = { show: (s: Scenery) => void log.push(`show ${(s as unknown as { id: string }).id}`), clear: () => void log.push('clear') };
  const theatre = createTheatre(stage, address => new Promise((done, fail) => { asked.push(address); waiting.set(address, ok => ok ? done(new ArrayBuffer(8)) : fail(new Error('gone'))); }));
  const world = (id: string): Playable => ({ id, open: async () => ({ id }) as unknown as Scenery });
  const arrive = async (id: string, ok = true) => { waiting.get(`${id}.glb`)!(ok); await new Promise(r => setTimeout(r, 0)); };
  return { log, asked, theatre, world, arrive };
}

test('a world is fetched, and replaces the one before', async () => {
  const { log, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')); await arrive('a');
  const second = theatre.show(world('b')); await arrive('b');
  assert.deepEqual([await first, await second], [true, true]);
  assert.deepEqual(log, ['clear', 'show a', 'clear', 'show b']);
});

test('only the last world asked for is shown, whatever arrives first', async () => {
  const { log, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')), second = theatre.show(world('b'));
  await arrive('b'); await arrive('a');
  assert.deepEqual([await first, await second], [false, true]);
  assert.deepEqual(log, ['clear', 'show b']);
});

test('going back to the world on the stage drops the one on its way', async () => {
  const { log, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')); await arrive('a'); await first;
  const away = theatre.show(world('b')), back = theatre.show(world('a'));
  await arrive('b');
  assert.deepEqual([await away, await back], [false, true]);
  assert.deepEqual(log, ['clear', 'show a']);
});

test('a world that cannot be fetched leaves an empty stage, not the old world under the new name, and can be tried again', async () => {
  const { log, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')); await arrive('a'); await first;
  const broken = assert.rejects(theatre.show(world('b'))); await arrive('b', false); await broken;
  assert.deepEqual(log, ['clear', 'show a', 'clear']);
  const again = theatre.show(world('b')); await arrive('b');
  assert.equal(await again, true);
  const back = theatre.show(world('a')); await arrive('a');
  assert.equal(await back, true);
  assert.deepEqual(log.slice(-2), ['clear', 'show a']);
});

test('turning on and coming back while a world is on its way does not fetch it twice', async () => {
  const { log, asked, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')); await arrive('a'); await first;
  const shows = [theatre.show(world('b')), theatre.show(world('a')), theatre.show(world('b'))];
  await arrive('b');
  assert.deepEqual(await Promise.all(shows), [false, true, true]);
  assert.deepEqual(asked, ['a.glb', 'b.glb']);
  assert.deepEqual(log, ['clear', 'show a', 'clear', 'show b']);
});

test('a file fetched ahead is used when its world is shown', async () => {
  const { log, asked, theatre, world, arrive } = setUp();
  theatre.ahead(world('a')); theatre.ahead(world('a'));
  await arrive('a');
  assert.deepEqual(log, [], 'nothing is shown yet');
  assert.equal(await theatre.show(world('a')), true);
  assert.deepEqual([asked, log], [['a.glb'], ['clear', 'show a']]);
});

test('a file that failed ahead is fetched again when its world is shown', async () => {
  const { asked, theatre, world, arrive } = setUp();
  theatre.ahead(world('a')); await arrive('a', false);
  const shown = theatre.show(world('a')); await new Promise(r => setTimeout(r, 0)); await arrive('a');
  assert.equal(await shown, true);
  assert.deepEqual(asked, ['a.glb', 'a.glb']);
});

test('a world may begin with what else it needs as soon as it is asked for', async () => {
  const { theatre, world, arrive } = setUp();
  let begun = 0;
  const shown = theatre.show({ ...world('a'), begin: () => { begun += 1; } });
  assert.equal(begun, 1, 'before its file is there');
  await arrive('a'); await shown;
});

test('a dropped world that fails later does not trouble the one on the stage', async () => {
  const { log, theatre, world, arrive } = setUp();
  const first = theatre.show(world('a')); await arrive('a'); await first;
  const away = theatre.show(world('b')), back = theatre.show(world('a'));
  await arrive('b', false);
  assert.deepEqual([await away, await back], [false, true]);
  assert.deepEqual(log, ['clear', 'show a']);
});
