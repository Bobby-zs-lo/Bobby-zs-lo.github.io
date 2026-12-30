import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createSchedule } from '../src/core/schedule.ts';
import { isWorld, worldOf, WORLDS } from '../src/worlds.ts';

test('every world is complete', () => {
  const style = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8');
  for (const world of WORLDS) {
    assert.ok(existsSync(new URL(`../public/${world.id}.glb`, import.meta.url)), `${world.id} has models`);
    assert.equal(world.chapters.length, 10, `${world.id} has ten chapters`);
    assert.ok(world.chapters.every(c => c.name.length > 2 && c.name.length <= 22), `${world.id}: names fit on a phone`);
    assert.doesNotThrow(() => createSchedule(60_000, { chapterStarts: world.chapters.map(c => c.start) }));
    assert.ok(world.music(60_000).between(0, 60_000).length > 100, `${world.id} has music`);
    assert.match(world.sky, /^#[0-9a-f]{6}$/);
    if (world !== WORLDS[0]) assert.ok(style.includes(`body[data-world='${world.id}']`), `${world.id} has a style`);
  }
});

test('every world has a line for its window in the hall, short enough for a phone', () => {
  for (const { id, line } of WORLDS) assert.ok(line.length > 8 && line.length <= 34, `${id}: ${line}`);
  assert.equal(new Set(WORLDS.map(w => w.line)).size, WORLDS.length);
});

test('an unknown world becomes the first one', () => {
  assert.equal(worldOf('gone'), WORLDS[0]);
  assert.equal(isWorld('gone'), false);
  assert.equal(isWorld('hoard'), true);
});
