import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedMesh, Mesh, type Material } from 'three';
import type { Model } from './glb.ts';

export function toGeometry(m: Model): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(m.position, 3));
  g.setAttribute('normal', new BufferAttribute(threes(m.normal), 3, true));
  g.setAttribute('color', new BufferAttribute(m.color, 4, true));
  if (m.uv) g.setAttribute('uv', new BufferAttribute(m.uv, 2));
  if (m.light) g.setAttribute('light', new BufferAttribute(m.light, 4, true));
  g.setIndex(new BufferAttribute(m.index, 1));
  return g;
}

function threes(padded: Int8Array): Int8Array {
  const out = new Int8Array(padded.length / 4 * 3);
  for (let i = 0, k = 0; i < padded.length; i += 4) { out[k++] = padded[i]!; out[k++] = padded[i + 1]!; out[k++] = padded[i + 2]!; }
  return out;
}

export interface ShadowRole { readonly casts?: boolean; readonly receives?: boolean; readonly shape?: Material }

export function place(geometry: BufferGeometry, material: Material, { casts = false, receives = false, shape }: ShadowRole = {}): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.castShadow = casts; mesh.receiveShadow = receives;
  if (shape) mesh.customDepthMaterial = shape;
  return mesh;
}

export function placeMany(geometry: BufferGeometry, material: Material, count: number, { casts = false, receives = false, shape }: ShadowRole = {}): InstancedMesh {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.castShadow = casts; mesh.receiveShadow = receives; mesh.frustumCulled = false;
  if (shape) mesh.customDepthMaterial = shape;
  return mesh;
}

/** One value per copy, from a list of things. */
export function perCopy<T>(list: readonly T[], size: number, read: (item: T) => readonly number[] | number): InstancedBufferAttribute {
  const array = new Float32Array(list.length * size);
  list.forEach((item, i) => { const v = read(item); array.set(typeof v === 'number' ? [v] : v, i * size); });
  return new InstancedBufferAttribute(array, size);
}
