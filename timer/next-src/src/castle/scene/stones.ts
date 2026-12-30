// All 3,879 stones, drawn by the graphics chip in a handful of calls. Each
// stone knows when it lands; the shader works out where it is right now.
import { BufferAttribute, Group, InstancedBufferGeometry, Mesh } from 'three';
import type { CastlePlan, PileBlock, Stone, StoneKind } from '../plan.ts';
import { shadowMaterial, toyMaterial, type Dress, type Shared } from './materials.ts';
import { perCopy } from '../../render/models.ts';

export const FALL_MS = 420;
/** A fresh stone is pale. After this part of the timer it has dried to its own colour. */
const DRYING = 0.03;
const FRESH: Partial<Record<StoneKind, number>> = { stone: 0.5, roof: 0.42 };
const TAPER: Partial<Record<StoneKind, number>> = { roof: 0.8, finial: 0.2, flame: 0.25 };
const BEVEL: Partial<Record<StoneKind, number>> = { stone: 0.05 };

/** A box whose corners are cut: 8 corners with 3 points each, joined by 44 triangles. */
function boxShape(): { corner: Float32Array; axis: Float32Array; index: Uint16Array } {
  const signs = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => [x, y, z] as const)));
  const id = (s: readonly number[], a: number) => signs.findIndex(q => q.every((v, k) => v === s[k])) * 3 + a;
  const with3 = (a: number, b: number, c: number, x: number, y: number, z: number) => { const q = [0, 0, 0]; q[a] = x; q[b] = y; q[c] = z; return q; };
  const faces: number[][] = [];
  for (let a = 0; a < 3; a++) {
    const b = (a + 1) % 3, c = (a + 2) % 3;
    for (const s of [-1, 1]) faces.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => id(with3(a, b, c, s, u!, v!), a)));
    for (const u of [-1, 1]) for (const v of [-1, 1]) {
      const p = with3(a, b, c, -1, u, v), q = with3(a, b, c, 1, u, v);
      faces.push([id(p, b), id(q, b), id(q, c), id(p, c)]);
    }
  }
  signs.forEach((_, k) => faces.push([k * 3, k * 3 + 1, k * 3 + 2]));
  const corner = new Float32Array(signs.flatMap(s => [...s, ...s, ...s]));
  const axis = new Float32Array(signs.flatMap(() => [1, 0, 0, 0, 1, 0, 0, 0, 1]));
  const at = (i: number) => [0, 1, 2].map(k => corner[i * 3 + k]! * (axis[i * 3 + k]! ? 1 : 0.8));
  const outward = faces.map(f => {
    const [p, q, r] = [at(f[0]!), at(f[1]!), at(f[2]!)] as [number[], number[], number[]];
    const u = q.map((v, k) => v - p[k]!), w = r.map((v, k) => v - p[k]!);
    const n = [u[1]! * w[2]! - u[2]! * w[1]!, u[2]! * w[0]! - u[0]! * w[2]!, u[0]! * w[1]! - u[1]! * w[0]!];
    return n.reduce((sum, v, k) => sum + v * p[k]!, 0) > 0 ? f : f.toReversed();
  });
  return { corner, axis, index: new Uint16Array(outward.flatMap(f => f.length === 4 ? [f[0]!, f[1]!, f[2]!, f[0]!, f[2]!, f[3]!] : f)) };
}

const TOP = /* glsl */`
attribute vec3 aAxis, aAt, aHalf, aTint;
attribute float aTurn, aWhen;
#define DRYING ${DRYING.toFixed(4)}
uniform float uTaper, uBevel, uFresh;
varying vec3 vInside, vHalf, vTint;
float cTurn, sTurn;
vec3 turned(vec3 v) { return vec3(cTurn * v.x + sTurn * v.z, v.y, -sTurn * v.x + cTurn * v.z); }
`;
const NORMAL = /* glsl */`
cTurn = cos(aTurn); sTurn = sin(aTurn);
objectNormal = turned(position * aAxis);
`;
/** Falls, squashes a little when it lands, and comes to rest. */
const LANDING = /* glsl */`
{
  float age = (uProgress - aWhen) * uDuration;
  if (age > -${FALL_MS}.0) age += uSettle;
  float falling = clamp(-age / ${FALL_MS}.0, 0.0, 1.0);
  float landed = clamp(age / 420.0, 0.0, 1.0);
  float bounce = uMotion * step(0.0, age) * (1.0 - landed) * (1.0 - landed);
  vec3 half3 = aHalf * (age < -${FALL_MS}.0 ? 0.0 : mix(1.0, smoothstep(1.0, 0.7, falling), 1.0));
  half3.y *= 1.0 - 0.22 * bounce * sin(landed * 9.4);
  float cut = min(uBevel, min(half3.x, min(half3.y, half3.z)) * 0.45);
  vec3 inside = position * (half3 - cut * (1.0 - aAxis));
  if (position.y > 0.0) inside.xz *= uTaper;
  float dry = clamp(((uProgress - aWhen - DRYING * (1.0 - aWhen)) * uDuration + uSettle) / 1500.0, 0.0, 1.0);
  vInside = inside; vHalf = half3; vTint = mix(aTint, vec3(0.96, 0.95, 0.94), uFresh * (1.0 - dry));
  float drop = 1.0 - (1.0 - falling) * (1.0 - falling);
  transformed = turned(inside) + aAt;
  transformed.y += uMotion * (1.5 * drop + 0.09 * bounce * abs(sin(landed * 9.4)));
}
`;
/** A block of the pile waits, then is lifted off and gone. */
const LEAVING = /* glsl */`
{
  float gone = clamp(((uProgress - aWhen) * uDuration + 300.0) / 300.0, 0.0, 1.0);
  vec3 half3 = aHalf * (1.0 - gone * gone);
  float cut = min(uBevel, min(half3.x, min(half3.y, half3.z)) * 0.45);
  vec3 inside = position * (half3 - cut * (1.0 - aAxis));
  vInside = inside; vHalf = half3; vTint = aTint;
  transformed = turned(inside) + aAt;
  transformed.y += uMotion * gone * 0.7;
}
`;
/** Darker towards the edges, so that the joints between stones can be read. */
const COLOR = /* glsl */`
{
  vec3 e = vHalf - abs(vInside);
  float edge = max(min(e.x, e.y), min(max(e.x, e.y), e.z));
  float face = smoothstep(0.0, 0.06, edge);
  vec3 joint = mix(vec3(0.80, 0.66, 0.58), vec3(1.0), face);
  diffuseColor.rgb = vTint * mix(joint, vec3(1.0), uPlain) * (0.95 + 0.05 * smoothstep(-0.16, 0.16, vInside.y));
}
`;
const FRAGMENT_TOP = /* glsl */`
varying vec3 vInside, vHalf, vTint;
uniform float uPlain;
`;
const GLOWS: Partial<Record<StoneKind, string>> = {
  window: 'totalEmissiveRadiance += diffuseColor.rgb * (0.25 + 4.5 * uNight);',
  flame: 'totalEmissiveRadiance += diffuseColor.rgb * (1.2 + 5.0 * uNight) * (0.9 + 0.1 * sin(uTime * 11.0 + vInside.y * 20.0));',
  gold: 'totalEmissiveRadiance += diffuseColor.rgb * 0.12;',
  finial: 'totalEmissiveRadiance += diffuseColor.rgb * 0.12;',
};
/** A soft highlight on glazed roof tiles. */
const GLAZE = /* glsl */`
{
  vec3 toEye = normalize(vViewPosition);
  vec3 up = normalize((viewMatrix * vec4(-0.45, 0.80, 0.55, 0.0)).xyz);
  float shine = pow(saturate(dot(normal, normalize(toEye + up))), 26.0);
  totalEmissiveRadiance += vec3(0.16, 0.17, 0.18) * shine * (1.0 - 0.7 * uNight);
}
`;

type Item = Pick<Stone, 'at' | 'size' | 'color' | 'turn'>;

function stoneGeometry<T extends Item>(box: ReturnType<typeof boxShape>, items: readonly T[], when: (item: T) => number): InstancedBufferGeometry {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new BufferAttribute(box.corner, 3));
  g.setAttribute('normal', new BufferAttribute(box.axis, 3));
  g.setAttribute('aAxis', new BufferAttribute(box.axis, 3));
  g.setIndex(new BufferAttribute(box.index, 1));
  g.setAttribute('aAt', perCopy(items, 3, s => s.at));
  g.setAttribute('aHalf', perCopy(items, 3, s => s.size.map(v => v / 2)));
  g.setAttribute('aTint', perCopy(items, 3, s => s.color));
  g.setAttribute('aTurn', perCopy(items, 1, s => s.turn));
  g.setAttribute('aWhen', perCopy(items, 1, when));
  g.instanceCount = 0;
  return g;
}

export interface StoneWork {
  readonly group: Group;
  /** Draws only the stones that have been placed or are falling. */
  update(progress: number, durationMs: number): void;
}

export function createStones(plan: CastlePlan, shared: Shared): StoneWork {
  const box = boxShape(), group = new Group();
  const build = <T extends Item>(name: string, shape: string, items: readonly T[], when: (item: T) => number, kind: StoneKind) => {
    const flat = kind === 'window' || kind === 'flame' || kind === 'cloth';
    const dress: Dress = {
      name, vertexTop: TOP, normal: NORMAL, shape, fragmentTop: FRAGMENT_TOP, color: COLOR, glow: kind === 'roof' ? GLAZE : GLOWS[kind] ?? '',
      uniforms: { uFresh: { value: FRESH[kind] ?? 0 }, uTaper: { value: TAPER[kind] ?? 1 }, uBevel: { value: BEVEL[kind] ?? 0.03 }, uPlain: { value: flat ? 1 : kind === 'roof' ? 0.25 : 0 } },
    };
    const mesh = new Mesh(stoneGeometry(box, items, when), toyMaterial(shared, dress, { vertexColors: false }));
    mesh.castShadow = kind !== 'flame'; mesh.receiveShadow = true; mesh.frustumCulled = false;
    mesh.customDepthMaterial = shadowMaterial(shared, dress);
    group.add(mesh);
    return mesh.geometry;
  };

  const kinds = [...new Set(plan.stones.map(s => s.kind))];
  const layers = kinds.map(kind => {
    const items = plan.stones.filter(s => s.kind === kind);
    return { births: items.map(s => s.birth), geometry: build(`stone-${kind}`, LANDING, items, s => s.birth, kind) };
  });
  const blocks: readonly PileBlock[] = plan.pile.toReversed();         // the last to go comes last, so the front of the list can be skipped
  const pile = build('stone-pile', LEAVING, blocks.toReversed(), b => b.gone, 'stone');
  const goneTimes = blocks.toReversed().map(b => b.gone);              // falling: the first block stays longest

  return {
    group,
    update(progress, durationMs) {
      const until = progress + FALL_MS / durationMs;
      for (const { births, geometry } of layers) geometry.instanceCount = countUntil(births, until);
      pile.instanceCount = goneTimes.filter(g => g > progress).length;
    },
  };
}

/** How many of the rising values are at or below the limit. */
export function countUntil(rising: readonly number[], limit: number): number {
  let low = 0, high = rising.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (rising[middle]! <= limit) low = middle + 1; else high = middle;
  }
  return low;
}
