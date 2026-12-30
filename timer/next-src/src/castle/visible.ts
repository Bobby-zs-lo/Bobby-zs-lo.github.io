// How much of each stone can be seen when it lands. The plan gives a stone as
// much time as it adds to the picture, so progress looks even: stones behind a
// wall go fast, stones in full view get their moment.
import { VIEW_ANGLE } from './ground.ts';
import type { Rgb } from './palette.ts';

type Vec = readonly [number, number, number];
export interface Block { readonly at: Vec; readonly size: Vec; readonly turn: number; readonly color: Rgb }

/** Height of the camera in degrees, and how much it counts. Things are smallest on a phone held sideways. */
const VIEWS = [[18, 0.7], [27, 0.3]] as const;
const CELL = 0.09;                     // the picture is divided into squares of this size
const WIDE = 220, TALL = 220;          // squares
const NEARER = 0.03;                   // must be this much closer to count as in front
const FACE_LIGHT = [0.55, 1, 0.8];     // brightness of faces toward x, up and z
const DIFFERENT = 0.07;                // smallest change of brightness that the eye notices

const dot = (p: Vec, q: Vec) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];

function seenFrom(blocks: readonly Block[], elevation: number): number[] {
  const e = elevation * Math.PI / 180, s = Math.sin(VIEW_ANGLE), c = Math.cos(VIEW_ANGLE);
  const right: Vec = [c, 0, -s], up: Vec = [-s * Math.sin(e), Math.cos(e), -c * Math.sin(e)], toEye: Vec = [s * Math.cos(e), Math.sin(e), c * Math.cos(e)];
  const depth = new Float32Array(WIDE * TALL).fill(-Infinity), light = new Float32Array(WIDE * TALL);

  return blocks.map(({ at, size, turn, color }) => {
    const axes: readonly Vec[] = [[Math.cos(turn), 0, -Math.sin(turn)], [0, 1, 0], [Math.sin(turn), 0, Math.cos(turn)]];
    const bright = Math.sqrt((color[0] + color[1] + color[2]) / 3);
    let changed = 0;
    axes.forEach((axis, k) => {
      const i = (k + 1) % 3, j = (k + 2) % 3, a = axes[i]!, b = axes[j]!;
      const out = Math.sign(dot(axis, toEye)) * size[k]! / 2, tone = bright * FACE_LIGHT[k]!;
      const stepsA = Math.max(1, Math.ceil(size[i]! / (CELL * 0.7))), stepsB = Math.max(1, Math.ceil(size[j]! / (CELL * 0.7)));
      const along = (w: Vec) => [dot(at, w) + dot(axis, w) * out, dot(a, w) * size[i]!, dot(b, w) * size[j]!] as const;
      const [x0, xa, xb] = along(right), [y0, ya, yb] = along(up), [d0, da, db] = along(toEye);
      for (let p = 0; p < stepsA; p++) for (let q = 0; q < stepsB; q++) {
        const u = (p + 0.5) / stepsA - 0.5, v = (q + 0.5) / stepsB - 0.5, d = d0 + da * u + db * v;
        const id = Math.round((y0 + ya * u + yb * v) / CELL + 40) * WIDE + Math.round((x0 + xa * u + xb * v) / CELL + WIDE / 2);
        const before = depth[id];
        if (before === undefined || d < before + NEARER) continue;
        if (before === -Infinity || Math.abs(tone - light[id]!) > DIFFERENT) changed++;
        depth[id] = d; light[id] = tone;
      }
    });
    return changed * CELL * CELL;
  });
}

/** For each block, in building order: the area of the picture it changes, in square units. */
export function visibleAreas(blocks: readonly Block[]): number[] {
  const views = VIEWS.map(([elevation, share]) => ({ share, areas: seenFrom(blocks, elevation) }));
  return blocks.map((_, i) => views.reduce((sum, v) => sum + v.areas[i]! * v.share, 0));
}
