import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FILM_MS } from '../src/hall/film.ts';
import { ENTER_MS, Visit } from '../src/hall/visit.ts';

function setUp(more: { readonly calm?: () => boolean } = {}) {
  let ms = 1_000;
  const visit = new Visit({ count: 8, now: () => ms, ...more });
  return { visit, wait: (by: number) => { ms += by; return visit.view(); } };
}

test('somebody opens the app: the doors wait for a touch, then comes the film, then the hall', () => {
  const { visit, wait } = setUp();
  assert.equal(visit.view().where, 'away');
  visit.come(2);
  assert.equal(wait(5_000).where, 'door');
  assert.equal(visit.view().filmMs, 0);
  visit.knock();
  assert.deepEqual([wait(4_000).where, visit.view().filmMs], ['film', 4_000]);
  assert.deepEqual([wait(FILM_MS).where, visit.view().filmMs], ['hall', FILM_MS]);
  assert.equal(visit.front, 2);
});

test('a second touch, or Skip, goes straight to the hall', () => {
  const { visit, wait } = setUp();
  visit.come(0); visit.skip();
  assert.equal(visit.view().where, 'hall');
  visit.come(0); visit.knock(); wait(700); visit.skip();
  assert.deepEqual([visit.view().where, visit.view().filmMs], ['hall', FILM_MS]);
});

test('coming back from a timer, the hall is there at once', () => {
  const { visit } = setUp();
  visit.come(5, { film: false });
  assert.deepEqual([visit.view().where, visit.view().place, visit.front], ['hall', 5, 5]);
});

test('turning goes softly to the next window, and round and round', () => {
  const { visit, wait } = setUp();
  visit.come(7, { film: false });
  visit.turn(1);
  assert.equal(visit.front, 0);
  const some = wait(200).place;
  assert.ok(some > 7 && some < 8, `${some}`);
  assert.ok(Math.abs(wait(3_000).place - 8) < 0.001);
  visit.turn(-3);
  assert.equal(visit.front, 5);
});

test('a turn on the way keeps its speed: no jump and no stop', () => {
  const { visit, wait } = setUp();
  visit.come(0, { film: false });
  visit.turn(1);
  const before = wait(250);
  visit.turn(1);
  const after = visit.view();
  assert.ok(Math.abs(after.place - before.place) < 1e-9);
  assert.ok(Math.abs(after.speed - before.speed) < 1e-9 && after.speed > 0);
});

test('a small window is reached by the shorter way', () => {
  const { visit, wait } = setUp();
  visit.come(1, { film: false });
  visit.go(7);
  assert.equal(visit.front, 7);
  assert.ok(Math.abs(wait(4_000).place + 1) < 0.001, 'two back, not six on');
});

test('the finger pulls the hall along, and a flick goes on to the next window', () => {
  const { visit, wait } = setUp();
  visit.come(3, { film: false });
  visit.drag(0.3);
  assert.ok(Math.abs(visit.view().place - 3.3) < 1e-9);
  visit.letGo(0);
  assert.equal(visit.front, 3, 'a small pull falls back');
  wait(3_000);
  visit.drag(0.3); visit.letGo(2);
  assert.equal(visit.front, 4, 'a flick goes on');
  wait(3_000);
  visit.drag(-0.7); visit.letGo(0);
  assert.equal(visit.front, 3, 'more than half way counts');
});

test('entering takes a moment, and can be done only in the hall', () => {
  const { visit, wait } = setUp();
  visit.come(4);
  assert.equal(visit.enter(), false);
  visit.skip();
  assert.equal(visit.enter(), true);
  assert.equal(visit.enter(), false, 'not twice');
  visit.turn(1);
  assert.equal(visit.front, 4, 'no turning on the way in');
  assert.ok(wait(ENTER_MS / 2).enterMs === ENTER_MS / 2);
  visit.leave();
  assert.equal(visit.view().where, 'away');
});

test('with reduced motion the next window is there at once', () => {
  const { visit } = setUp({ calm: () => true });
  visit.come(0, { film: false }); visit.turn(1);
  assert.deepEqual([visit.view().place, visit.view().speed], [1, 0]);
  visit.drag(0.7); visit.letGo(3);
  assert.deepEqual([visit.view().place, visit.view().speed], [2, 0]);
});

test('reduced motion can be asked for in the middle of a visit: no film from then on', () => {
  let isCalm = false;
  const { visit, wait } = setUp({ calm: () => isCalm });
  visit.come(3); isCalm = true;
  assert.equal(wait(1_000).where, 'door');
  visit.knock();
  assert.deepEqual([visit.view().where, visit.view().filmMs], ['hall', FILM_MS]);
  isCalm = false; visit.come(3); visit.knock(); wait(2_000);
  assert.equal(visit.where, 'film');
  isCalm = true;
  assert.deepEqual([visit.where, visit.view().sinceMs, visit.sound().ms], ['hall', 0, FILM_MS]);
});


test('the sound follows the film and goes on in the hall', () => {
  const { visit, wait } = setUp();
  assert.equal(visit.sound().playing, false);
  visit.come(0);
  assert.equal(visit.sound().playing, false, 'nothing can be heard before the first touch');
  visit.knock(); wait(2_000);
  assert.deepEqual(visit.sound(), { playing: true, ms: 2_000, rate: 1 });
  wait(FILM_MS);
  assert.equal(visit.sound().ms, FILM_MS + 2_000);
  visit.come(0); visit.skip(); wait(500);
  assert.equal(visit.sound().ms, FILM_MS + 500);
});

test('a third of the way is enough for the next window, a small pull falls back', () => {
  for (const [pull, front] of [[0.36, 1], [-0.36, 7], [0.2, 0], [-0.2, 0], [1.2, 1], [1.4, 2]] as const) {
    const visit = new Visit({ count: 8, now: () => 0 });
    visit.come(0, { film: false }); visit.drag(pull); visit.letGo(0);
    assert.equal(visit.front, front, `${pull}`);
  }
});
