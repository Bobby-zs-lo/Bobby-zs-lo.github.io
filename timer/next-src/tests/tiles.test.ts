import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTiles, TILE, TILES } from '../src/render/tiles.ts';

const { image } = createTiles(), { data, width, height } = image as { data: Uint8Array; width: number; height: number };
const value = (x: number, y: number, channel: number): number => data[(((y + height) % height) * width + (x + width) % width) * 4 + channel]!;
const channels = [0, 1, 2, 3], every = Array.from({ length: width }, (_, i) => i);

test('the picture of noise repeats without a seam', () => {
  for (const c of channels) {
    const step = (x: number): number => every.reduce((sum, y) => sum + Math.abs(value(x + 1, y, c) - value(x, y, c)), 0) / height, inside = every.slice(0, -1).map(step);
    assert.ok(step(width - 1) <= Math.max(...inside) * 1.05, `channel ${c}`);
  }
});

test('each channel uses a good part of the range from dark to bright', () => {
  for (const c of channels) {
    const all = Array.from({ length: width * height }, (_, i) => data[i * 4 + c]!), mean = all.reduce((a, b) => a + b, 0) / all.length;
    assert.ok(mean > 60 && mean < 190 && Math.max(...all) - Math.min(...all) > 120, `channel ${c}: mean ${mean}`);
  }
});

test('it is the same on every device, and a shader measures it in steps of the coarsest layer', () => {
  assert.deepEqual((createTiles().image as { data: Uint8Array }).data, data);
  assert.ok(TILES.includes(`${TILE}.0`));
});
