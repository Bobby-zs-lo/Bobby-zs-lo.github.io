import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIRST, ROW, TALL, WIDE } from '../src/larder/house.ts';
import { leavesOf, TALL_CROWN, WIDE_CROWN } from '../src/larder/leaves.ts';

const oak = readFileSync(new URL('../art/larder/oak.py', import.meta.url), 'utf8');
/** The part of oak.py that describes one house. */
const described = (name: 'TALL' | 'WIDE'): string => { const from = oak.indexOf(`\n${name} = Hollow(`); return oak.slice(from, oak.indexOf('])\n', from)); };
/** Tuples of `size` numbers. */
const tuples = (text: string, size: number): number[][] => [...text.matchAll(/\(([-\d., ]+)\)/g)].map(m => m[1]!.split(',').map(Number)).filter(t => t.length === size);

for (const [name, crown, house] of [['TALL', TALL_CROWN, TALL], ['WIDE', WIDE_CROWN, WIDE]] as const) {
  test(`${name}: the wood behind the leaves and the lids of the jars stand where the app has them`, () => {
    const text = described(name);
    assert.deepEqual(tuples(text, 4).filter(([, , , size]) => size! < 2), crown.map(b => [...b]));
    assert.deepEqual(tuples(text, 3).filter(([, y]) => y! > 7).map(([x, y]) => [x, y]), house.jars.map(([x, y]) => [x, y]));
  });
  test(`${name}: the boxes stand on the shelves`, () => {
    for (const [, y] of house.boxes) assert.ok(Math.abs((y - FIRST) / ROW - Math.round((y - FIRST) / ROW)) < 1e-9);
    assert.equal(house.boxes.length, 10);
  });
}

test('leaves fall all evening long, evenly, onto the grass', () => {
  for (const [crown, reach] of [[TALL_CROWN, 5.6], [WIDE_CROWN, 11]] as const) {
    const leaves = leavesOf(crown, reach), falling = leaves.filter(l => l.falls <= 1);
    assert.ok(leaves.length > 1_200 && leaves.length < 2_800, `${leaves.length} leaves`);
    for (let k = 0; k < 60; k++) assert.ok(falling.some(l => l.falls >= k / 60 && l.falls < (k + 1) / 60), `part ${k} of 60 has a leaf`);
    assert.ok(falling.every(l => Math.abs(l.ground[0]) <= reach && l.ground[1] > 0 && l.ground[1] < 0.2));
  }
});
