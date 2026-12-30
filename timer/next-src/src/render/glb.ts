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
  readonly index: Uint16Array | Uint32Array;
}

const MAGIC = 0x46546c67, HEADER = 12, CHUNK_HEADER = 8;
const SHORT_MAX = 32767;
const UINT32 = 5125;

interface Accessor { bufferView: number; componentType: number; count: number }
interface Document {
  nodes: { name: string; mesh: number; translation: [number, number, number]; scale: [number, number, number] }[];
  meshes: { primitives: [{ attributes: Record<string, number>; indices: number }]; extras?: { uvReach: number } }[];
  accessors: Accessor[];
  bufferViews: { byteOffset: number; byteLength: number }[];
}

export function readModels(file: ArrayBuffer): Map<string, Model> {
  const head = new DataView(file);
  if (file.byteLength < HEADER + CHUNK_HEADER || head.getUint32(0, true) !== MAGIC) throw new Error('This is not a model file');
  const jsonLength = head.getUint32(HEADER, true), jsonStart = HEADER + CHUNK_HEADER;
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(file, jsonStart, jsonLength))) as Document;
  const data = jsonStart + jsonLength + CHUNK_HEADER;

  const find = (id: number | undefined) => {
    const accessor = id === undefined ? undefined : doc.accessors[id];
    const view = accessor && doc.bufferViews[accessor.bufferView];
    if (!accessor || !view) throw new Error('The model file is incomplete');
    return { accessor, start: data + view.byteOffset, bytes: view.byteLength };
  };

  return new Map(doc.nodes.map(node => {
    const { primitives: [{ attributes, indices }], extras } = doc.meshes[node.mesh]!;
    const p = find(attributes.POSITION), n = find(attributes.NORMAL), c = find(attributes.COLOR_0), i = find(indices);
    const packed = new Int16Array(file, p.start, p.bytes / 2);
    const position = new Float32Array(p.accessor.count * 3);
    for (let v = 0; v < p.accessor.count; v++) for (let k = 0; k < 3; k++) {
      position[v * 3 + k] = packed[v * 4 + k]! / SHORT_MAX * node.scale[k]! + node.translation[k]!;
    }
    const uv = attributes.TEXCOORD_0 === undefined ? null : find(attributes.TEXCOORD_0);
    const light = attributes._LIGHT === undefined ? null : find(attributes._LIGHT);
    return [node.name, {
      position,
      normal: new Int8Array(file, n.start, n.bytes),
      color: new Uint8Array(file, c.start, c.bytes),
      uv: uv && Float32Array.from(new Int16Array(file, uv.start, uv.bytes / 2), v => v / SHORT_MAX * (extras?.uvReach ?? 1)),
      light: light && new Uint8Array(file, light.start, light.bytes),
      index: i.accessor.componentType === UINT32 ? new Uint32Array(file, i.start, i.bytes / 4) : new Uint16Array(file, i.start, i.bytes / 2),
    }];
  }));
}
