// Six wings. Bones and feathers lie between a folded and a spread wing, so a wing
// opens as far as it should at any moment. Numbers of the drawing (wings.py);
// written for the left side, the right one is its mirror picture.
import { lerp, smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { cross3, plus, unit3 } from '../core/rig.ts';

type Line = readonly [Vec3, Vec3, Vec3, Vec3];
interface Wing {
  readonly root: Vec3; readonly fold: Line; readonly wide: Line;
  /** Direction of the feathers in degrees and their length: near the body and at the tip, folded and spread. */
  readonly turn: readonly [readonly [number, number], readonly [number, number]]; readonly long: readonly [readonly [number, number], readonly [number, number]];
  readonly count: number; readonly broad: number; /** Where on the bone the first feather sits. */ readonly first: number;
}
/** In the order of `Pose.open`: at the hips, the middle pair, the great pair. */
export const WINGS: readonly [hip: Wing, middle: Wing, great: Wing] = [
  { root: [0.55, 5.95, -0.75], fold: [[0, 0, 0], [0.25, -0.05, 0], [0.45, -0.15, 0.05], [0.60, -0.30, 0.10]], wide: [[0, 0, 0], [0.45, 0, -0.10], [0.85, -0.10, -0.10], [1.20, -0.30, 0]], turn: [[-84, -92], [-92, -36]], long: [[1.4, 2.0], [1.4, 2.5]], count: 6, broad: 0.17, first: 0.12 },
  { root: [0.70, 7.75, -1.10], fold: [[0, 0, 0], [0.45, -0.05, 0], [0.80, -0.15, 0.05], [1.05, -0.35, 0.10]], wide: [[0, 0, 0], [0.70, 0.10, -0.10], [1.35, 0.15, -0.10], [1.95, 0.05, 0]], turn: [[-80, -90], [-84, -14]], long: [[1.8, 2.8], [1.7, 3.1]], count: 8, broad: 0.21, first: 0.12 },
  { root: [0.55, 8.15, -1.05], fold: [[0, 0, 0], [0.85, 0.75, -0.15], [1.40, 1.95, -0.10], [1.95, 2.85, 0.05]], wide: [[0, 0, 0], [1.15, 0.70, -0.25], [2.35, 2.15, -0.30], [3.45, 3.85, -0.10]], turn: [[-72, -93], [-46, 45]], long: [[2.6, 7.0], [1.9, 5.0]], count: 15, broad: 0.30, first: 0.30 },
];
const HIP = 0, GREAT = 2, SIDES = 2;
/** Three layers of feathers: how long, how wide, how far in front, and how much of a feather they are shifted. */
const LAYERS = [{ size: 1, wide: 1, lift: 0, shift: 0 }, { size: 0.60, wide: 0.92, lift: 0.11, shift: 0.5 }, { size: 0.34, wide: 0.80, lift: 0.20, shift: 0 }] as const;

/** A smooth line through the four points; `s` from 0 to 1. */
function onLine(p: Line, s: number): Vec3 {
  const at = Math.min(1, Math.max(0, s)) * 3, k = Math.min(2, Math.floor(at)), t = at - k, a = p[Math.max(0, k - 1)]!, b = p[k]!, c = p[k + 1]!, d = p[Math.min(3, k + 2)]!;
  const on = (i: 0 | 1 | 2): number => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3);
  return [on(0), on(1), on(2)];
}
const spreadOf = (open: number): number => smoothstep(0, 1, open);
/** A place on the bone of a wing, from its root (0) to its tip (1). */
export function boneAt(wing: 0 | 1 | 2, open: number, s: number): Vec3 {
  const { root, fold, wide } = WINGS[wing], e = spreadOf(open), line = fold.map((p, i) => mix3(p, wide[i]!, e)) as unknown as Line;
  return plus(root, onLine(line, s), 1);
}

// ── feathers ────────────────────────────────────────────────────────────────
interface Spec { readonly wing: 0 | 1 | 2; readonly layer: 0 | 1 | 2; readonly q: number; readonly i: number }
const SPECS: readonly Spec[] = WINGS.flatMap(({ count }, wing) => LAYERS.flatMap(({ shift }, layer) => Array.from({ length: count }, (_, i): Spec => ({ wing: wing as 0 | 1 | 2, layer: layer as 0 | 1 | 2, q: (i + shift) / (count - 1), i })).filter(f => f.q <= 1)));
/** Feathers on both sides. */
export const FEATHERS = SPECS.length * SIDES;
export interface Feather { readonly root: Vec3; /** Where it points, and where its flat side looks. */ readonly way: Vec3; readonly face: Vec3; readonly long: number; readonly wide: number; /** How far its tip bends aside; to the other side on the right. */ readonly bow: number; /** 0 to 2: from the longest to the shortest. */ readonly layer: number }

const RAD = Math.PI / 180;
/** Angle of the feather at `q`, in radians: 0 points to the side, a quarter turn up. */
function angleAt(wing: Wing, e: number, q: number): number { const [near, far] = [lerp(wing.turn[0][0], wing.turn[1][0], e), lerp(wing.turn[0][1], wing.turn[1][1], e)]; return (near + (far - near) * q ** (1 + 0.25 * e)) * RAD; }
const longAt = (wing: Wing, e: number, q: number): number => { const [near, far] = [lerp(wing.long[0][0], wing.long[1][0], e), lerp(wing.long[0][1], wing.long[1][1], e)]; return near + (far - near) * Math.sin(q * Math.PI / 2) ** 1.5; };

/** One feather of the left side. `seconds` lets it stir a little. */
function featherOf({ wing: k, layer, q, i }: Spec, open: Vec3, seconds: number): Feather {
  const wing = WINGS[k], { size, wide, lift } = LAYERS[layer], e = spreadOf(open[k]), stir = 0.018 * Math.sin(seconds * 1.1 - i * 0.45 + k) * (0.3 + q), a = angleAt(wing, e, q) + stir, way = unit3([Math.cos(a), Math.sin(a), 0.05 - 0.16 * (1 - q)]);
  const root = plus(boneAt(k, open[k], wing.first + (1 - wing.first) * q), [0, 0, 1], lift + 0.014 * i - 0.10);
  return { root, way, face: unit3(plus([0, 0, 1], way, -way[2])), long: longAt(wing, e, q) * size * (1 + 0.04 * Math.sin(i * 2.4)), wide: wing.broad * wide * (1.08 - 0.12 * q), bow: 0.10 + 0.12 * e, layer };
}
const other = ([x, y, z]: Vec3): Vec3 => [-x, y, z];
/** All feathers: first the left side, then the same on the right. */
export function feathersAt(open: Vec3, seconds: number): readonly Feather[] {
  const left = SPECS.map(s => featherOf(s, open, seconds));
  return [...left, ...left.map((f): Feather => ({ ...f, root: other(f.root), way: other(f.way), face: other(f.face), bow: -f.bow }))];
}

/** Strings of light through a great wing that is wide open, as on a harp. */
const STRINGS = 8, STRINGS_FROM = 0.6;
export function stringsAt(open: number): readonly { readonly from: Vec3; readonly to: Vec3; readonly power: number }[] {
  const power = smoothstep(STRINGS_FROM, 1, open), wing = WINGS[GREAT], e = spreadOf(open);
  if (power <= 0) return [];
  return Array.from({ length: STRINGS }, (_, i) => {
    const q = 0.20 + 0.76 * i / (STRINGS - 1), a = angleAt(wing, e, q), from = plus(boneAt(GREAT, open, wing.first + (1 - wing.first) * q), [0, 0, 1], 0.34), long = longAt(wing, e, 1) * LAYERS[2].size * (0.45 + 0.35 * q);
    return { from, to: plus(from, [Math.cos(a), Math.sin(a), 0], long * power), power };
  });
}

// ── arms of the wings ───────────────────────────────────────────────────────
/** Where the round joint and the wrist of a great wing are on its bone. */
const JOINT = 0.30, WRIST = 0.66;
export interface WingArm { readonly from: Vec3; readonly to: Vec3; /** Where its front looks. */ readonly front: Vec3 }
export const WING_ARMS = ['link', 'inner', 'outer', 'middle', 'hip'] as const;
export type WingArmName = typeof WING_ARMS[number];
/** The parts that carry the feathers, on the left side. */
export function wingArms(open: Vec3): Readonly<Record<WingArmName, WingArm>> {
  const great = (s: number): Vec3 => boneAt(GREAT, open[GREAT], s), joint = great(JOINT), wrist = great(WRIST), small = (wing: 0 | 1): WingArm => { const lift: Vec3 = [0, 0, 0.24], from = plus(boneAt(wing, open[wing], 0), lift, 1), to = plus(boneAt(wing, open[wing], 1), lift, 1); return { from, to, front: [0, 0, 1] }; };
  const part = (from: Vec3, to: Vec3): WingArm => { const d = unit3(plus(to, from, -1)); return { from, to, front: cross3(cross3(d, [0, 0, 1]), d) }; };
  return { link: part(great(0), joint), inner: part(joint, wrist), outer: part(wrist, great(1)), middle: small(1), hip: small(HIP) };
}
