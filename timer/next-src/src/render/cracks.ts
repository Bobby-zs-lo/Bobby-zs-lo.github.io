// One small picture of cracked stone or ice, made once in memory, for the shaders of the worlds.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RedFormat, RepeatWrapping } from 'three';
import { randomAt } from '../core/rng.ts';

const CRACK_SIZE = 256, CELLS = 8;
/** The largest distance that is kept, in cells. */
const CRACK_REACH = 0.25;
/** A picture of cracked stone that repeats: how far every point is from the nearest crack. */
export function createCracks(): DataTexture {
  const data = new Uint8Array(CRACK_SIZE * CRACK_SIZE), spot = (x: number, y: number, k: number): number => randomAt(23, (((y + CELLS) % CELLS) * CELLS + (x + CELLS) % CELLS) * 2 + k), round = 2 * Math.PI / CELLS;
  for (let i = 0; i < data.length; i++) {
    const u = (i % CRACK_SIZE + 0.5) / CRACK_SIZE * CELLS, v = (Math.floor(i / CRACK_SIZE) + 0.5) / CRACK_SIZE * CELLS;
    const x = u + 0.16 * Math.sin(v * round * 3 + 1) + 0.07 * Math.sin(u * round * 7 + v * round * 5), y = v + 0.16 * Math.sin(u * round * 4 + 2) + 0.07 * Math.sin(v * round * 9 - u * round * 4), cx = Math.floor(x), cy = Math.floor(y);
    let near = { far: 9, x: 0, y: 0 };
    const all: { far: number; x: number; y: number }[] = [];
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const px = cx + dx + spot(cx + dx, cy + dy, 0) - x, py = cy + dy + spot(cx + dx, cy + dy, 1) - y, one = { far: Math.hypot(px, py), x: px, y: py };
      all.push(one); if (one.far < near.far) near = one;
    }
    const edge = all.reduce((least, p) => { const nx = p.x - near.x, ny = p.y - near.y, l = Math.hypot(nx, ny); return l < 1e-6 ? least : Math.min(least, ((p.x + near.x) * nx + (p.y + near.y) * ny) / (2 * l)); }, 9);
    data[i] = Math.min(1, edge / CRACK_REACH) * 255;
  }
  const cracks = new DataTexture(data, CRACK_SIZE, CRACK_SIZE, RedFormat);
  cracks.wrapS = cracks.wrapT = RepeatWrapping; cracks.magFilter = LinearFilter; cracks.minFilter = LinearMipmapLinearFilter; cracks.generateMipmaps = true; cracks.needsUpdate = true;
  return cracks;
}
/** `crackAway(p)`: how far a place is from the nearest crack; both are measured in cells. */
export const CRACK_AWAY = /* glsl */`
uniform sampler2D uCracks;
float crackAway(vec2 p) { return texture2D(uCracks, p / ${CELLS}.0).r * ${CRACK_REACH.toFixed(2)}; }
`;
