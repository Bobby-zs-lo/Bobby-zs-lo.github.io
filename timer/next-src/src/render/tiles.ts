// One small picture of noise that repeats without a seam, made once in memory.
// Reading it costs a shader far less than calculating clouds, fire and fog anew
// for every point of the screen. Its four channels:
//   r  boiling cells, bright in the middle and dark in the cracks
//   g  thin bright threads
//   b  soft clouds
//   a  heaped clouds with round heads
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat } from 'three';
import { smoothstep } from '../core/ease.ts';
import { randomAt } from '../core/rng.ts';

const SIZE = 256;
/** Steps of the coarsest layer in one tile. A shader divides its places by this. */
export const TILE = 8;
const OCTAVES = 5;

/** Soft noise with `steps` steps per tile, from 0 to 1. */
function layer(seed: number, steps: number): Float32Array {
  const grid = Float32Array.from({ length: steps * steps }, (_, i) => randomAt(seed, i)), out = new Float32Array(SIZE * SIZE);
  const along = Array.from({ length: SIZE }, (_, i) => { const at = (i + 0.5) / SIZE * steps, from = Math.floor(at), t = at - from; return { a: from % steps, b: (from + 1) % steps, t: t * t * (3 - 2 * t) }; });
  for (let y = 0; y < SIZE; y++) {
    const v = along[y]!;
    for (let x = 0; x < SIZE; x++) {
      const h = along[x]!, low = grid[v.a * steps + h.a]! * (1 - h.t) + grid[v.a * steps + h.b]! * h.t, high = grid[v.b * steps + h.a]! * (1 - h.t) + grid[v.b * steps + h.b]! * h.t;
      out[y * SIZE + x] = low * (1 - v.t) + high * v.t;
    }
  }
  return out;
}
/** Layers of ever finer noise, each bent by `bend` and `fades` weaker than the one before. */
function heap(seed: number, fades: number, bend: (n: number, octave: number) => number): Float32Array {
  const out = new Float32Array(SIZE * SIZE);
  let weight = 1, all = 0;
  for (let k = 0; k < OCTAVES; k++, weight *= fades) {
    const noise = layer(seed + k, TILE * 2 ** k);
    for (let i = 0; i < out.length; i++) out[i]! += bend(noise[i]!, k) * weight;
    all += weight;
  }
  return out.map(v => v / all);
}
/** Distance to the nearest and the second nearest of a set of scattered points: cells with cracks between them. */
function cells(seed: number): Float32Array {
  const out = new Float32Array(SIZE * SIZE), at = (x: number, y: number, k: number): number => randomAt(seed, (((y + TILE) % TILE) * TILE + (x + TILE) % TILE) * 2 + k);
  for (let i = 0; i < out.length; i++) {
    const x = (i % SIZE + 0.5) / SIZE * TILE, y = (Math.floor(i / SIZE) + 0.5) / SIZE * TILE, cx = Math.floor(x), cy = Math.floor(y);
    let near = 9, next = 9;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const far = Math.hypot(cx + dx + at(cx + dx, cy + dy, 0) - x, cy + dy + at(cx + dx, cy + dy, 1) - y);
      if (far < near) { next = near; near = far; } else if (far < next) next = far;
    }
    out[i] = 0.62 * Math.max(0, 1 - near) + 0.38 * smoothstep(0, 0.45, next - near);
  }
  return out;
}

export function createTiles(): DataTexture {
  const soft = heap(41, 0.5, n => n), threads = heap(71, 0.55, n => (1 - Math.abs(2 * n - 1)) ** 3), round = heap(61, 0.42, (n, k) => Math.abs(2 * n - 1) ** (k < 2 ? 0.8 : 1)), boil = cells(17), data = new Uint8Array(SIZE * SIZE * 4);
  for (let i = 0; i < boil.length; i++) data.set([boil[i]! * 255, threads[i]! * 255, soft[i]! * 255, round[i]! * 255], i * 4);
  const tiles = new DataTexture(data, SIZE, SIZE, RGBAFormat);
  tiles.wrapS = tiles.wrapT = RepeatWrapping; tiles.magFilter = LinearFilter; tiles.minFilter = LinearMipmapLinearFilter; tiles.generateMipmaps = true; tiles.needsUpdate = true;
  return tiles;
}
/** `tile(p)` gives all four channels at a place that is measured in steps of the coarsest layer. */
export const TILES = /* glsl */`
uniform sampler2D uTiles;
vec4 tile(vec2 p) { return texture2D(uTiles, p / ${TILE}.0); }
`;
