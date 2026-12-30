import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BAYS, CANDLE_FROM, CROWN, DOOR, FRONT, GALLERY, GROUND, RADIUS, STEP, TILES, NIGHT_TILE, ROSE_TILE, VAULT_TILE, WINDOW, around, windowIn, worldIn } from '../src/hall/place.ts';
import { WORLDS } from '../src/worlds.ts';

const plan = readFileSync(new URL('../art/hall/plan.py', import.meta.url), 'utf8');
/** The numbers behind a line "A, B = 1, 2" of the plan that the models are built with. */
function planned(names: string): number[] {
  const line = plan.split('\n').find(l => l.startsWith(`${names} = `));
  assert.ok(line, `the plan has no line for ${names}`);
  return line.split(' = ')[1]!.split('#')[0]!.split(',').map(Number);
}

test('the scene and the models use the same measures', () => {
  assert.deepEqual(planned('BAYS, RADIUS'), [BAYS, RADIUS]);
  assert.deepEqual(planned('SILL, WIDE, HIGH'), [WINDOW.sill, WINDOW.wide, WINDOW.high]);
  assert.deepEqual(planned('GLASS'), [WINDOW.deep]);
  assert.deepEqual(planned('GALLERY'), [GALLERY]);
  assert.deepEqual(planned('RIBS, CROWN, CROWN_RADIUS')[1], CROWN);
  assert.deepEqual(planned('TILES'), [...TILES]);
  assert.deepEqual(planned('UPPER_TILE, ROSE_TILE, VAULT_TILE'), [NIGHT_TILE, ROSE_TILE, VAULT_TILE]);
  assert.deepEqual(planned('DOOR_WIDE, DOOR_SPRING, DOOR_TALL'), [DOOR.wide, DOOR.spring, DOOR.tall]);
  assert.deepEqual(planned('DOOR, FRONT, GROUND'), [DOOR.z, FRONT, GROUND]);
  assert.ok(CANDLE_FROM[1] > RADIUS - 1);
});

test('the windows of the picture hang in the order of the menu', () => {
  const names = /WORLDS = \(([^)]+)\)/.exec(plan)![1]!.replaceAll("'", '').split(',').map(s => s.trim());
  assert.deepEqual(names, WORLDS.map(w => w.id));
});

test('bay 0 is opposite the doors, and the next one is to its right', () => {
  const [x0, z0] = around(0, 10), [x1, z1] = around(1, 10);
  assert.ok(Math.abs(x0) < 1e-9 && Math.abs(z0 + 10) < 1e-9);
  assert.ok(x1 > 0 && z1 < 0 && Math.abs(Math.atan2(x1, -z1) - STEP) < 1e-9);
});

test('the round of windows has no end: what is in view never changes, only what is behind', () => {
  for (const place of [0, 0.4, 3, 7.9, -5.2, 40]) for (let bay = 0; bay < BAYS; bay++) {
    const n = windowIn(bay, place);
    assert.equal(((n - bay) % BAYS + BAYS) % BAYS, 0);
    assert.ok(Math.abs(n - place) <= BAYS / 2 + 1e-9);
  }
  assert.deepEqual([worldIn(0, 8), worldIn(9, 8), worldIn(-1, 8)], [0, 1, 7]);
});
