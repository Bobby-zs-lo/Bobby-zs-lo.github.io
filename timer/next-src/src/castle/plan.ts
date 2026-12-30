// The castle as a list of stones in building order. Pure data: nothing here draws.
// Up is +y and the front wall faces +z.
import { createRng, type Rng } from '../core/rng.ts';
import { groundY } from './ground.ts';
import { visibleAreas } from './visible.ts';
import { FLAG_GOLD, FLAG_RED, LAMP_COLORS, STONE, WHITE, mix, shade, type Rgb } from './palette.ts';

export type Vec3 = readonly [number, number, number];
export type StoneKind = 'stone' | 'roof' | 'finial' | 'gold' | 'window' | 'flame' | 'cloth';

export interface Stone {
  readonly at: Vec3;
  readonly size: Vec3;
  readonly color: Rgb;
  /** Rotation about the upright axis. */
  readonly turn: number;
  readonly kind: StoneKind;
  /** The part of the timer, 0 to 1, at which it lands. */
  readonly birth: number;
}
export interface Chapter { readonly name: string; readonly start: number }
export interface PileBlock { readonly at: Vec3; readonly size: Vec3; readonly color: Rgb; readonly turn: number; readonly gone: number }
export interface Lamp { readonly at: Vec3; readonly color: Rgb; readonly birth: number }
export interface Flag { readonly at: Vec3; readonly scale: number; readonly color: Rgb; readonly birth: number }
export interface CastlePlan {
  readonly stones: readonly Stone[];
  readonly chapters: readonly Chapter[];
  readonly pile: readonly PileBlock[];
  readonly torches: readonly Vec3[];
  readonly lamps: readonly Lamp[];
  readonly flags: readonly Flag[];
}

/** The last stone lands here. The rest of the time belongs to the lamps. */
export const BUILT_AT = 0.985;
export const COURSE = 0.34;           // height of one row of stones
export const HALF = 4.5;              // half the length of a wall
const KEEP_X = -0.7, KEEP_Z = -0.7, KEEP_HALF = 1.75;
const SEED = 11;
const TAU = Math.PI * 2;
const GAP = 0.018;

type Loose = Omit<Stone, 'birth'>;
type Line = readonly [x0: number, z0: number, x1: number, z1: number];
type Skip = (along: number, y: number) => boolean;

const TOWERS: readonly (readonly [number, number])[] = [[HALF, HALF], [-HALF, HALF], [HALF, -HALF], [-HALF, -HALF]];
const TURRETS: readonly (readonly [number, number])[] = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => [KEEP_X + (a ?? 0) * KEEP_HALF, KEEP_Z + (b ?? 0) * KEEP_HALF] as const);
const FRONT: Line = [HALF, HALF, -HALF, HALF];
const SIDES: readonly Line[] = [[HALF, HALF, HALF, -HALF], [-HALF, HALF, -HALF, -HALF], [HALF, -HALF, -HALF, -HALF]];

/** Lays walls, rings and roofs, and collects the stones they are made of. */
function createMason(rng: Rng) {
  const stones: Loose[] = [];
  const vary = (c: Rgb, amount: number) => shade(c, 1 + (rng.next() - 0.5) * amount);
  const put = (at: Vec3, size: Vec3, color: Rgb, turn = 0, kind: StoneKind = 'stone') => { stones.push({ at, size, color, turn, kind }); };

  function wall([x0, z0, x1, z1]: Line, y0: number, height: number, thick: number, color: Rgb, skip?: Skip) {
    const length = Math.hypot(x1 - x0, z1 - z0);
    const ux = (x1 - x0) / length, uz = (z1 - z0) / length;
    const n = Math.round(length / 0.62);
    for (let row = 0; row * COURSE < height - 0.01; row++) {
      const y = y0 + row * COURSE + COURSE / 2;
      const shift = row % 2 ? 0 : 0.5;
      for (let i = 0; i <= n; i++) {
        const from = Math.max(0, (i - shift) / n), to = Math.min(1, (i + 1 - shift) / n);
        const along = (from + to) / 2 * length;
        if (to - from < 0.004 || skip?.(along - length / 2, y)) continue;
        const mossy = row < 2 && rng.next() < 0.3 ? mix(color, STONE.moss, 0.35) : color;
        const deep = thick + (rng.next() < 0.16 ? 0.08 : 0);
        put([x0 + ux * along, y, z0 + uz * along], [(to - from) * length - 0.02, COURSE - GAP, deep], vary(mossy, 0.15), -Math.atan2(uz, ux));
      }
    }
  }

  function merlons([x0, z0, x1, z1]: Line, y: number, thick: number, color: Rgb) {
    const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.9);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      put([x0 + (x1 - x0) * t, y + 0.23, z0 + (z1 - z0) * t], [0.52, 0.46, thick], vary(color, 0.1), -Math.atan2(z1 - z0, x1 - x0));
    }
  }

  function ring(x: number, z: number, radius: number, y0: number, height: number, color: Rgb, n: number) {
    for (let row = 0; row * COURSE < height - 0.01; row++) {
      for (let i = 0; i < n; i++) {
        const a = (i + (row % 2) * 0.5) / n * TAU;
        put([x + Math.cos(a) * radius, y0 + row * COURSE + COURSE / 2, z + Math.sin(a) * radius],
          [0.42 + (rng.next() < 0.14 ? 0.07 : 0), COURSE - GAP, TAU * radius / n * 1.05], vary(color, 0.14), -a);
      }
    }
  }

  function crown(x: number, z: number, radius: number, y: number, color: Rgb, n: number) {
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU;
      put([x + Math.cos(a) * radius, y + 0.1, z + Math.sin(a) * radius], [0.5, 0.2, TAU * radius / n * 1.06], vary(STONE.trim, 0.1), -a);
    }
    for (let i = 0; i < n; i += 2) {
      const a = i / n * TAU;
      put([x + Math.cos(a) * radius, y + 0.4, z + Math.sin(a) * radius], [0.34, 0.42, TAU * radius / n], vary(color, 0.1), -a);
    }
  }

  function cone(x: number, z: number, radius: number, y: number, height: number, color: Rgb, rows: number, n: number) {
    const rowHeight = height / rows;
    for (let row = 0; row < rows; row++) {
      const t = row / rows, r = radius * (1 - t) ** 1.08 + 0.02;
      for (let i = 0; i < n; i++) {
        const a = (i + (row % 2) * 0.5) / n * TAU;
        put([x + Math.cos(a) * r * 0.72, y + height * t + rowHeight * 0.5, z + Math.sin(a) * r * 0.72],
          [r * 0.72 + 0.1, rowHeight * 1.2, TAU * r / n * 1.02 + 0.02], vary(row % 3 === 2 ? mix(color, WHITE, 0.12) : color, 0.16), -a, 'roof');
      }
    }
    put([x, y + height + 0.18, z], [0.16, 0.5, 0.16], STONE.gold, 0, 'finial');
  }

  function keepWalls(y: number, height: number) {
    const x1 = KEEP_X + KEEP_HALF, z1 = KEEP_Z + KEEP_HALF, x0 = KEEP_X - KEEP_HALF, z0 = KEEP_Z - KEEP_HALF;
    for (const line of [[x1, z1, x0, z1], [x1, z1, x1, z0], [x0, z1, x0, z0], [x1, z0, x0, z0]] as const) wall(line, y, height, 0.5, STONE.keep);
  }

  function window(x: number, y: number, z: number, turn: number, scale = 1) {
    put([x, y, z], [0.52 * scale, 0.76 * scale, 0.12], STONE.trim, turn);
    put([x + Math.sin(turn) * 0.06, y, z + Math.cos(turn) * 0.06], [0.32 * scale, 0.54 * scale, 0.12], STONE.gold, turn, 'window');
  }

  return { stones, put, wall, merlons, ring, crown, cone, keepWalls, window };
}
type Mason = ReturnType<typeof createMason>;

const BASE = COURSE * 2;              // the foundations are two rows high
const isGate: Skip = (along, y) => Math.abs(along) < 0.95 - Math.max(0, y - 1.5) * 0.9 && y < 2.5;

function gatehouse(m: Mason) {
  for (const x of [-1.55, 1.55]) {
    m.ring(x, HALF + 0.35, 0.62, 0, 4.4, STONE.tower, 9);
    m.crown(x, HALF + 0.35, 0.72, 4.42, STONE.tower, 10);
  }
  m.wall([1.1, HALF + 0.3, -1.1, HALF + 0.3], 3.06, 1, 0.5, STONE.tower);
  m.merlons([1, HALF + 0.3, -1, HALF + 0.3], 4.08, 0.4, STONE.tower);
}

function frontWall(m: Mason) {
  m.wall(FRONT, BASE, 2.7, 0.62, STONE.wall, isGate);
  for (let i = -2; i <= 2; i++) m.put([i * 0.36, 1.15, HALF - 0.05], [0.09, 2.3, 0.09], STONE.dark);      // the gate
  for (let i = 0; i < 4; i++) m.put([0, 0.4 + i * 0.55, HALF - 0.05], [1.75, 0.08, 0.08], STONE.dark);
}

function roofs(m: Mason) {
  m.cone(KEEP_X, KEEP_Z, 2.15, 8.1, 3.6, STONE.roofRed, 11, 16);
  for (const [x, z] of TURRETS) m.cone(x, z, 0.74, 9.9, 1.8, STONE.roof, 6, 9);
  for (const [x, z] of TOWERS) m.cone(x, z, 1.48, 6.2, 2.7, STONE.roof, 8, 14);
}

const TORCHES: readonly Vec3[] = [
  [-1.55, 2.3, HALF + 1.12], [1.55, 2.3, HALF + 1.12], [HALF + 0.5, 2.2, 1.6], [HALF + 0.5, 2.2, -1.6], [2.9, 2.2, HALF + 0.5], [-2.9, 2.2, HALF + 0.5],
];

function lampsAndBanners(m: Mason) {
  const QUARTER = Math.PI / 2;
  for (const y of [2.6, 4.4, 6.2, 7.4]) for (const o of [-0.8, 0.8]) {
    m.window(KEEP_X + o, y, KEEP_Z + KEEP_HALF + 0.27, 0);
    m.window(KEEP_X + KEEP_HALF + 0.27, y, KEEP_Z + o, QUARTER);
  }
  for (const [x, z] of TOWERS.slice(0, 3)) {
    m.window(x, 4.2, z + 1.3, 0, 0.9);
    m.window(x + 1.3, 4.2, z, QUARTER, 0.9);
  }
  for (const [x, y, z] of TORCHES) {
    m.put([x, y - 0.2, z], [0.11, 0.5, 0.11], STONE.wood);
    m.put([x, y + 0.22, z], [0.2, 0.36, 0.2], STONE.gold, 0, 'flame');
  }
  for (const x of [-2.35, 2.35]) {
    m.put([x, 2.3, HALF + 0.42], [0.72, 1.6, 0.06], STONE.roofRed, 0, 'cloth');
    m.put([x, 2.4, HALF + 0.46], [0.26, 0.5, 0.06], STONE.gold, 0, 'gold');
  }
  for (const z of [-2.6, 2.6]) {
    m.put([HALF + 0.42, 2.3, z], [0.06, 1.6, 0.72], STONE.roof, 0, 'cloth');
    m.put([HALF + 0.46, 2.4, z], [0.06, 0.5, 0.26], STONE.gold, 0, 'gold');
  }
}

const CHAPTERS: readonly { name: string; build: (m: Mason) => void }[] = [
  { name: 'Foundations', build: m => {
    m.wall(FRONT, 0, BASE, 0.95, STONE.base, along => Math.abs(along) < 0.95);
    for (const line of SIDES) m.wall(line, 0, BASE, 0.95, STONE.base);
    for (const [x, z] of TOWERS) m.ring(x, z, 1.18, 0, BASE, STONE.base, 14);
  } },
  { name: 'Front wall', build: frontWall },
  { name: 'Side walls', build: m => { for (const line of SIDES) m.wall(line, BASE, 2.7, 0.62, STONE.wall); } },
  { name: 'Gatehouse', build: gatehouse },
  { name: 'Corner towers', build: m => { for (const [x, z] of TOWERS) m.ring(x, z, 1.08, BASE, 5.1, STONE.tower, 14); } },
  { name: 'Battlements', build: m => {
    for (const line of [FRONT, ...SIDES]) m.merlons(line, 3.4, 0.5, STONE.wall);
    for (const [x, z] of TOWERS) m.crown(x, z, 1.24, 5.78, STONE.tower, 16);
  } },
  { name: 'The keep', build: m => m.keepWalls(0, 4.76) },
  { name: 'The high keep', build: m => {
    m.keepWalls(4.76, 3.4);
    for (const [x, z] of TURRETS) { m.ring(x, z, 0.5, 6.4, 3.1, STONE.tower, 8); m.crown(x, z, 0.58, 9.5, STONE.tower, 8); }
  } },
  { name: 'Roofs', build: roofs },
  { name: 'Lamps and banners', build: lampsAndBanners },
];

/** Tall pieces count from their foot, because everything else is fixed to them. */
const startOf = ({ at, size }: Loose) => size[1] > 1 ? at[1] - size[1] / 2 : at[1];

/** Bottom to top, slightly shuffled within a row so that the work moves around the castle. */
function inBuildingOrder(stones: readonly Loose[], rng: Rng, isLast: boolean): Loose[] {
  return stones
    .map((stone, i) => ({ stone, height: startOf(stone) + rng.next() * 0.12 + (isLast ? i * 0.05 : 0) }))
    .toSorted((a, b) => a.height - b.height)
    .map(x => x.stone);
}

/** Time that even a hidden stone gets, compared with a visible area in square units. */
const HIDDEN = 0.01;
/** Windows, torches and banners are small but catch the eye. */
const DETAIL = 1.45;

/** Gives every stone as much time as it adds to the picture. */
function landingTimes(stones: readonly Loose[]): number[] {
  const weights = visibleAreas(stones).map((area, i) => (HIDDEN + area) * (stones[i]!.kind === 'stone' || stones[i]!.kind === 'roof' ? 1 : DETAIL));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let passed = 0;
  return weights.map(w => {
    const landing = (passed + w / 2) / total * BUILT_AT;
    passed += w;
    return landing;
  });
}

const PILE_ROWS = 6, PILE_DEEP = 4;

function stonePile(rng: Rng): PileBlock[] {
  const slots = Array.from({ length: PILE_ROWS }, (_, row) =>
    Array.from({ length: PILE_DEEP }, (_, back) => Array.from({ length: 7 - row % 2 }, (_, i) => ({ row, back, i }))).flat()).flat();
  const floor = groundY(3.6, 9);
  return slots.map(({ row, back, i }, k) => ({
    at: [2.55 + (i + (row % 2) * 0.5) * 0.54, floor + 0.19 + row * 0.335, 8.35 + back * 0.4],
    size: [0.51, 0.32, 0.375],
    color: shade(STONE.cut, 1 + (rng.next() - 0.5) * 0.16),
    turn: (rng.next() - 0.5) * 0.1,
    gone: BUILT_AT * (slots.length - k) / slots.length,
  }));
}

const LAMP_COUNT = 72;
const LAMP_STRINGS: readonly (readonly [Vec3, Vec3])[] = [
  [[-3.4, 4.2, 5.3], [-2, 4.2, 5.5]], [[-0.95, 4, 5.6], [0.95, 4, 5.6]], [[2, 4.2, 5.5], [3.4, 4.2, 5.3]],
  [[5.3, 4.2, 3.3], [5.05, 4, 0]], [[5.05, 4, 0], [5.3, 4.2, -3.3]],
];

/** A point on a hanging string, t from 0 to 1. */
export function onString([a, b]: readonly [Vec3, Vec3], t: number): Vec3 {
  const at = (k: 0 | 1 | 2) => a[k] + (b[k] - a[k]) * t;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  return [at(0), at(1) - Math.sin(t * Math.PI) * 0.16 * length ** 0.7, at(2)];
}
export { LAMP_STRINGS };

function lampStrings(): Lamp[] {
  const lengths = LAMP_STRINGS.map(([a, b]) => Math.hypot(b[0] - a[0], b[2] - a[2]));
  const total = lengths.reduce((s, l) => s + l, 0);
  const spots = LAMP_STRINGS.flatMap((line, k) => {
    const n = Math.round(LAMP_COUNT * (lengths[k] ?? 0) / total);
    return Array.from({ length: n }, (_, i) => onString(line, (i + 0.5) / n));
  });
  return spots.map(([x, y, z], i) => ({
    at: [x, y - 0.09, z],
    color: LAMP_COLORS[i % LAMP_COLORS.length] ?? WHITE,
    birth: BUILT_AT + (1 - BUILT_AT) * (i + 0.5) / spots.length,
  }));
}

const FLAGS: readonly Flag[] = [
  { at: [-HALF, 9.3, -HALF], scale: 1.1, color: FLAG_GOLD, birth: 0.952 },
  { at: [-HALF, 9.3, HALF], scale: 1.1, color: FLAG_GOLD, birth: 0.960 },
  { at: [HALF, 9.3, -HALF], scale: 1.1, color: FLAG_GOLD, birth: 0.968 },
  { at: [HALF, 9.3, HALF], scale: 1.1, color: FLAG_GOLD, birth: 0.976 },
  { at: [KEEP_X, 12.2, KEEP_Z], scale: 1.5, color: FLAG_RED, birth: 0.988 },
];

export function castlePlan(): CastlePlan {
  const rng = createRng(SEED);
  const parts = CHAPTERS.map(({ build }, k) => {
    const mason = createMason(rng);
    build(mason);
    return inBuildingOrder(mason.stones, rng, k === CHAPTERS.length - 1);
  });
  const loose = parts.flat(), births = landingTimes(loose);
  const first = parts.map((_, k) => parts.slice(0, k).reduce((sum, part) => sum + part.length, 0));
  return {
    stones: loose.map((stone, i) => ({ ...stone, birth: births[i]! })),
    chapters: CHAPTERS.map(({ name }, k) => ({ name, start: k === 0 ? 0 : (births[first[k]! - 1]! + births[first[k]!]!) / 2 })),
    pile: stonePile(rng),
    torches: TORCHES,
    lamps: lampStrings(),
    flags: FLAGS,
  };
}
