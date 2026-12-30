// Figures made of rigid parts: all parts of a figure are one mesh, and every
// point knows the joint it hangs on. So a figure costs one drawing, however many
// joints it has.
import { BufferAttribute, BufferGeometry } from 'three';
import type { Model } from './glb.ts';
import { toGeometry } from './models.ts';
import type { Joint } from '../core/rig.ts';

/** One mesh from many parts; each says which joint carries it. */
export function hangParts(models: ReadonlyMap<string, Model>, parts: readonly (readonly [model: string, bone: number])[]): BufferGeometry {
  const list = parts.map(([name, bone]) => { const m = models.get(name); if (!m) throw new Error(`There is no model "${name}"`); return { g: toGeometry(m), bone, points: m.position.length / 3, index: m.index }; });
  const points = list.reduce((n, p) => n + p.points, 0), corners = list.reduce((n, p) => n + p.index.length, 0);
  const position = new Float32Array(points * 3), normal = new Int8Array(points * 3), color = new Uint8Array(points * 4), uv = new Float32Array(points * 2), bones = new Float32Array(points), index = new Uint32Array(corners);
  let v = 0, i = 0;
  for (const { g, bone, points: n, index: from } of list) {
    position.set(g.getAttribute('position').array, v * 3); normal.set(g.getAttribute('normal').array, v * 3); color.set(g.getAttribute('color').array, v * 4);
    const told = g.getAttribute('uv'); if (told) uv.set(told.array, v * 2);
    bones.fill(bone, v, v + n);
    for (let k = 0; k < from.length; k++) index[i + k] = from[k]! + v;
    v += n; i += from.length;
  }
  const all = new BufferGeometry();
  all.setAttribute('position', new BufferAttribute(position, 3)); all.setAttribute('normal', new BufferAttribute(normal, 3, true)); all.setAttribute('color', new BufferAttribute(color, 4, true));
  all.setAttribute('uv', new BufferAttribute(uv, 2)); all.setAttribute('aBone', new BufferAttribute(bones, 1)); all.setIndex(new BufferAttribute(index, 1));
  return all;
}

/** The same part for the other side of a figure. */
export function mirrored(m: Model): Model {
  return { ...m, position: m.position.map((v, i) => i % 3 === 0 ? -v : v), normal: m.normal.map((v, i) => i % 4 === 0 ? -v : v), index: m.index.map((_, i, all) => all[i % 3 === 0 ? i : i % 3 === 1 ? i + 1 : i - 1]!) };
}

/** The places of all joints, as rows for the shader. */
export function createBones(count: number) {
  const rows = new Float32Array(count * 12);
  return {
    uniform: { value: rows },
    set(k: number, { at, way: [x, y, z], scale: s }: Joint): void {
      const o = k * 12;
      for (let r = 0; r < 3; r++) { rows[o + r * 4] = x[r]! * s; rows[o + r * 4 + 1] = y[r]! * s; rows[o + r * 4 + 2] = z[r]! * s; rows[o + r * 4 + 3] = at[r]!; }
    },
  };
}
export const bonesTop = (count: number): string => /* glsl */`
attribute float aBone; uniform vec4 uBones[${count * 3}];
varying vec3 vLocal, vTurn; varying float vKind;
vec3 hung(vec3 p, float w) { int b = int(aBone + 0.5) * 3; vec4 q = vec4(p, w); return vec3(dot(uBones[b], q), dot(uBones[b + 1], q), dot(uBones[b + 2], q)); }
`;
/** The second coordinates say what kind of surface it is; the numbers belong to the world, as in its art/build_*.py. */
export const BONES_NORMAL = 'vTurn = objectNormal; vKind = uv.x * 6.0; objectNormal = normalize(hung(objectNormal, 0.0));';
export const BONES_SHAPE = 'vLocal = transformed; transformed = hung(transformed, 1.0);';
export const KIND_TOP = /* glsl */`
varying vec3 vLocal, vTurn; varying float vKind;
bool isKind(float k) { return abs(vKind - k) < 0.4; }
`;
