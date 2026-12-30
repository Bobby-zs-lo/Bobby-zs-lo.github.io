// The skeleton of the tree, as it is kept in the model file: every five points
// are one branch, with its thickness and how often it has divided from the trunk.
import { Vector3 } from 'three';
import type { Model } from '../../render/glb.ts';

const POINTS = 5, ROOTS = 9;
/** Height of the foot of the trunk over the ground, in the measure of the grown tree. */
const FOOT = 0.233;
/** The first branches start a little below the top of the trunk, as in art/star/tree.py. */
const SUNK = 0.08;
export interface Branch { readonly line: readonly Vector3[]; readonly from: number; readonly to: number; readonly depth: number; /** How thick the wood is out of whose end it grows, or 0. */ readonly foot: number }
export function readBranches({ position, uv }: Model): readonly Branch[] {
  const count = position.length / 3 / POINTS, ends = new Map<string, number>(), key = (point: number, down = 0): string => [0, 1, 2].map(k => Math.round((position[point * 3 + k]! + (k === 1 ? down : 0)) * 1e3)).join(' ');
  for (let b = 0; b < count; b++) ends.set(key(b * POINTS + POINTS - 1), uv![(b * POINTS + POINTS - 1) * 2]!);
  return Array.from({ length: count }, (_, b) => {
    const first = b * POINTS, lift = b < count - ROOTS ? FOOT : 0, line = Array.from({ length: POINTS }, (_, i) => new Vector3().fromArray(position, (first + i) * 3).add(new Vector3(0, lift, 0)));
    return { line, from: uv![first * 2]!, to: uv![(first + POINTS - 1) * 2]!, depth: Math.round(uv![first * 2 + 1]!), foot: ends.get(key(first)) ?? ends.get(key(first, SUNK)) ?? 0 };
  });
}
/** Shared by wood and leaves, so that they move together. `at` is measured from the foot of the tree. */
export const SWAY = /* glsl */`
uniform float uSize, uDepth;
vec3 sway(vec3 at) { float h = max(0.0, at.y - 0.9); return h * vec3(sin(uTime * 0.9 + at.y * 0.6) * 0.011 + sin(uTime * 1.9 + at.x * 2.1 + at.z) * 0.006, sin(uTime * 1.6 + at.x * 1.7) * 0.004, cos(uTime * 0.8 + at.z * 0.8) * 0.007); }
/** How far a branch has grown: it starts when the one that carries it is complete. */
float grown(float depth) { return clamp(uDepth - depth + 1.0, 0.0, 1.0); }
`;
