// Reads the model file made by the art/build_*.py scripts. A small reader for exactly
// what art/glb.py writes, instead of a general glTF library.
export interface Model {
  readonly position: Float32Array;
  /** Four bytes per point; the fourth is padding. */
  readonly normal: Int8Array;
  /** Linear rgb, plus one value for the world's own use. */
  readonly color: Uint8Array;
  readonly uv: Float32Array | null;
  /** The square root of the light from up to four lamps, four bytes per point. */
  readonly light: Uint8Array | null;
  /** A body that bends: four bones per point, and their shares of 255. */
  readonly bones?: Uint8Array; readonly shares?: Uint8Array;
  readonly index: Uint16Array | Uint32Array;
}

const MAGIC = 0x46546c67, HEADER = 12, CHUNK_HEADER = 8;
const SHORT_MAX = 32767;
const UINT32 = 5125;

interface Accessor { bufferView: number; componentType: number; count: number }
interface Document {
  extensionsRequired?: string[];
  nodes: { name: string; mesh: number; translation: [number, number, number]; scale: [number, number, number] }[];
  meshes: { primitives: [{ attributes: Record<string, number>; indices: number }]; extras?: { uvReach: number } }[];
  accessors: Accessor[];
  bufferViews: { byteOffset: number; byteLength: number }[];
}

/** Four numbers per point; the fourth is padding. */
function placesOf(steps: Int16Array, count: number, { scale, translation }: Document['nodes'][number]): Float32Array {
  const out = new Float32Array(count * 3);
  for (let v = 0; v < count; v++) for (let k = 0; k < 3; k++) out[v * 3 + k] = steps[v * 4 + k]! / SHORT_MAX * scale[k]! + translation[k]!;
  return out;
}

// ── packed files ────────────────────────────────────────────────────────────
const PACKED = 'PIXELTIMER_packed';
/** Places: steps from point to point, all low bytes first, then all high ones; one axis after the other. */
function unpackPlaces(bytes: Uint8Array, scale: readonly number[], middle: readonly number[]): Float32Array {
  const all = bytes.length / 2, count = all / 3, out = new Float32Array(all);
  for (let axis = 0; axis < 3; axis++) for (let v = 0, at = 0; v < count; v++) { const i = axis * count + v; at = (at + bytes[i]! + (bytes[all + i]! << 8)) << 16 >> 16; out[v * 3 + axis] = at / SHORT_MAX * scale[axis]! + middle[axis]!; }
  return out;
}
function unpackNormals(bytes: Uint8Array): Int8Array {
  const count = bytes.length / 3, out = new Int8Array(count * 4);
  for (let axis = 0; axis < 3; axis++) for (let v = 0, at = 0; v < count; v++) { at = (at + bytes[axis * count + v]!) << 24 >> 24; out[v * 4 + axis] = at; }
  return out;
}
/** Every corner tells how far it lies behind the newest point so far; nothing behind it means: a new point. */
function unpackIndex(bytes: Uint8Array): Uint16Array {
  const count = bytes.length / 2, out = new Uint16Array(count);
  for (let i = 0, newest = 0; i < count; i++) { const back = bytes[i]! + (bytes[count + i]! << 8); out[i] = newest - back; if (!back) newest++; }
  return out;
}

export function readModels(file: ArrayBuffer): Map<string, Model> {
  const head = new DataView(file);
  if (file.byteLength < HEADER + CHUNK_HEADER || head.getUint32(0, true) !== MAGIC) throw new Error('This is not a model file');
  const jsonLength = head.getUint32(HEADER, true), jsonStart = HEADER + CHUNK_HEADER;
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(file, jsonStart, jsonLength))) as Document;
  const data = jsonStart + jsonLength + CHUNK_HEADER, isPacked = doc.extensionsRequired?.includes(PACKED) ?? false;

  const find = (id: number | undefined) => {
    const accessor = id === undefined ? undefined : doc.accessors[id];
    const view = accessor && doc.bufferViews[accessor.bufferView];
    if (!accessor || !view) throw new Error('The model file is incomplete');
    return { accessor, start: data + view.byteOffset, bytes: view.byteLength };
  };

  return new Map(doc.nodes.map(node => {
    const { primitives: [{ attributes, indices }], extras } = doc.meshes[node.mesh]!;
    const p = find(attributes.POSITION), n = find(attributes.NORMAL), c = find(attributes.COLOR_0), i = find(indices);
    const bytesOf = ({ start, bytes }: { readonly start: number; readonly bytes: number }): Uint8Array => new Uint8Array(file, start, bytes);
    const position = isPacked ? unpackPlaces(bytesOf(p), node.scale, node.translation) : placesOf(new Int16Array(file, p.start, p.bytes / 2), p.accessor.count, node);
    const uv = attributes.TEXCOORD_0 === undefined ? null : find(attributes.TEXCOORD_0);
    const light = attributes._LIGHT === undefined ? null : find(attributes._LIGHT);
    const bones = attributes.JOINTS_0 === undefined ? null : find(attributes.JOINTS_0), shares = attributes.WEIGHTS_0 === undefined ? null : find(attributes.WEIGHTS_0);
    return [node.name, {
      position,
      normal: isPacked ? unpackNormals(bytesOf(n)) : new Int8Array(file, n.start, n.bytes),
      color: new Uint8Array(file, c.start, c.bytes),
      uv: uv && Float32Array.from(new Int16Array(file, uv.start, uv.bytes / 2), v => v / SHORT_MAX * (extras?.uvReach ?? 1)),
      light: light && new Uint8Array(file, light.start, light.bytes),
      ...(bones && shares && { bones: new Uint8Array(file, bones.start, bones.bytes), shares: new Uint8Array(file, shares.start, shares.bytes) }),
      index: isPacked ? unpackIndex(bytesOf(i)) : i.accessor.componentType === UINT32 ? new Uint32Array(file, i.start, i.bytes / 4) : new Uint16Array(file, i.start, i.bytes / 2),
    }];
  }));
}
