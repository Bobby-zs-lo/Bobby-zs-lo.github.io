// The bones of all mounts. The list is shared with Blender (art/rider/rig.py), which
// says for every point of a model on which bones it hangs. Front is +z, up is +y.
import type { Vec3 } from '../core/place.ts';
import { along, cross3, dot3, plus, scale3, sub3, unit3, type Joint, type Way } from '../core/rig.ts';
import file from './skeletons.json' with { type: 'json' };

export type Frame = keyof typeof file;
type Row = readonly [parent: string | null, at: Vec3, to: Vec3, radius: number];
export interface Bone { readonly name: string; /** -1: none. Parents always come first. */ readonly parent: number; readonly at: Vec3; readonly to: Vec3 }
export interface Skeleton { readonly bones: readonly Bone[]; /** Number of a bone; throws when there is none. */ readonly of: (name: string) => number; readonly size: number }

const flip = ([x, y, z]: Vec3, side: number, k: number): Vec3 => [x * side * k, y * k, z * k];
/** A star in a name stands for the left (+) and the right (-) of a pair. */
export function expand(size: number, rows: Readonly<Record<string, Row>>): Skeleton {
  const bones: Bone[] = [];
  for (const [key, [parent, at, to]] of Object.entries(rows)) for (const [mark, side] of key.endsWith('*') ? [['+', 1], ['-', -1]] as const : [['', 1]] as const) {
    const named = (s: string): string => s.replace('*', mark);
    bones.push({ name: named(key), parent: parent === null ? -1 : bones.findIndex(b => b.name === named(parent)), at: flip(at, side, size), to: flip(to, side, size) });
  }
  const numbers = new Map(bones.map((b, i) => [b.name, i]));
  return { bones, size, of: name => { const i = numbers.get(name); if (i === undefined) throw new Error(`There is no bone "${name}"`); return i; } };
}
export const SKELETONS = Object.fromEntries(Object.entries(file).map(([name, { size, bones }]) => [name, expand(size, bones as unknown as Record<string, Row>)])) as Readonly<Record<Frame, Skeleton>>;

const LEVEL: Way = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** What is said about a pose: where the root is, how some bones are turned, and where some of them sit. The others follow their parents. */
export interface Said { readonly root: Vec3; readonly ways: ReadonlyMap<number, Way>; readonly places?: ReadonlyMap<number, Vec3> }
export function posed({ bones }: Skeleton, { root, ways, places }: Said): readonly Joint[] {
  const out: Joint[] = [];
  bones.forEach((bone, i) => {
    const up = out[bone.parent], from = bones[bone.parent];
    out.push({ at: places?.get(i) ?? (up && from ? plus(up.at, along(up.way, sub3(bone.at, from.at)), 1) : root), way: ways.get(i) ?? up?.way ?? LEVEL, scale: 1 });
  });
  return out;
}

/** Three directions at right angles: along a bone, to its side, and across both. */
function frame(d: Vec3, side: Vec3): Way {
  const a = unit3(d), s = unit3(plus(side, a, -dot3(side, a)), [1, 0, 0]);
  return [s, a, cross3(s, a)];
}
const SIDE: Vec3 = [1, 0, 0];
/** How a bone is turned when its resting direction points somewhere else now. It does not twist. */
export function turnedTo(rest: Vec3, now: Vec3, side: Vec3 = SIDE): Way {
  const a = frame(rest, SIDE), b = frame(now, side), image = (i: 0 | 1 | 2): Vec3 => plus(plus(scale3(b[0], a[0][i]), b[1], a[1][i]), b[2], a[2][i]);
  return [image(0), image(1), image(2)];
}
/** Length and resting direction of a bone. */
export const spanOf = ({ at, to }: Bone): Vec3 => sub3(to, at);
/** The joint `inner` is given in the space of `outer`. */
export const carried = (inner: Joint, outer: Joint): Joint => ({
  at: plus(outer.at, along(outer.way, inner.at), outer.scale), scale: inner.scale * outer.scale,
  way: [along(outer.way, inner.way[0]), along(outer.way, inner.way[1]), along(outer.way, inner.way[2])],
});
