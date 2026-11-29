// Tests for js/fold.js: a section of the Coach page on a phone shows its latest item until opened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { foldItems, foldLabel } from '../js/fold.js';

test('a folded list keeps its latest item: the first of a newest-first list, the last of an oldest-first one', () => {
  assert.deepEqual(foldItems(['c', 'b', 'a'], { open: false }), { shown: ['c'], hidden: 2 });
  assert.deepEqual(foldItems(['a', 'b', 'c'], { open: false, newestFirst: false }), { shown: ['c'], hidden: 2 });
});

test('an open list, or one with nothing to hide, shows everything', () => {
  assert.deepEqual(foldItems(['c', 'b', 'a'], { open: true }), { shown: ['c', 'b', 'a'], hidden: 0 });
  assert.deepEqual(foldItems(['a'], { open: false }), { shown: ['a'], hidden: 0 });
  assert.deepEqual(foldItems([], { open: false }), { shown: [], hidden: 0 });
  assert.deepEqual(foldItems(null, { open: false }), { shown: [], hidden: 0 });
});

test('the button says what opening or closing does, counted', () => {
  const review = { one: 'review', many: 'reviews' };
  assert.equal(foldLabel({ hidden: 1, open: false, total: 2 }, review), 'Show 1 earlier review');
  assert.equal(foldLabel({ hidden: 6, open: false, total: 7 }, review), 'Show 6 earlier reviews');
  assert.equal(foldLabel({ hidden: 0, open: true, total: 7 }, review), 'Show only the latest review');
  assert.equal(foldLabel({ hidden: 0, open: false, total: 1 }, review), '', 'nothing to fold');
  assert.equal(foldLabel({ hidden: 0, open: true, total: 1 }, review), '', 'nothing to fold back');
  assert.equal(foldLabel({ hidden: 2, open: false, total: 3 }, { one: 'goal', many: 'goals', more: true }), 'Show 2 more goals');
  assert.equal(foldLabel({ hidden: 0, open: true, total: 3 }, { one: 'goal', many: 'goals', more: true, latest: 'Show only the main goal' }), 'Show only the main goal');
});
