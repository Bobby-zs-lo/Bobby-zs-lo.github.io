"""Writes a small binary glTF file: positions in 16 bits, normals and colours in 8 bits.

A second coordinate pair is stored in 16 bits as a share of `uvReach`, which stands with the mesh. Light that was worked out
beforehand, from up to four lamps, is stored in 8 bits per lamp, as its square root, because the eye sees dark steps best."""
import json
import struct

import numpy as np

BYTE, UBYTE, SHORT, USHORT, UINT = 5120, 5121, 5122, 5123, 5125


def weld(pos, nrm, col, tri, uv=None, light=None, ordered=False):
    """Drop unused vertices and merge those that would be stored identically. `ordered` keeps every point in its place."""
    if not ordered:
        used, tri = np.unique(tri, return_inverse=True)
        tri = tri.reshape(-1, 3)
        pos, nrm, col, uv, light = pos[used], nrm[used], col[used], None if uv is None else uv[used], None if light is None else light[used]
    lo, hi = pos.min(0), pos.max(0)
    half = np.maximum((hi - lo) / 2, 1e-6)
    p = np.round((pos - (lo + hi) / 2) / half * 32767).astype(np.int16)
    n = np.round(nrm * 127).astype(np.int8)
    c = np.round(np.clip(col, 0, 1) * 255).astype(np.uint8)
    lit = None if light is None else np.round(np.sqrt(np.clip(light, 0, 1)) * 255).astype(np.uint8)
    if ordered:
        return p, n, c, np.asarray(tri), uv, lit, (lo + hi) / 2, half
    key = np.hstack([p, n, c] + ([np.round(uv * 512).astype(np.int32)] if uv is not None else []) + ([lit] if lit is not None else [])).astype(np.int32)
    _, first, inverse = np.unique(key, axis=0, return_index=True, return_inverse=True)
    t = inverse.reshape(-1)[tri]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    return p[first], n[first], c[first], t, (uv[first] if uv is not None else None), (lit[first] if lit is not None else None), (lo + hi) / 2, half


def write_glb(path, meshes, ordered=frozenset()):
    """meshes: name -> (positions, normals, colours rgba, triangles[, uv or None[, light]]). ordered: names of shapes that blend into each other, so their points must keep their order."""
    blob, views, accessors, nodes, out, known = bytearray(), [], [], [], [], {}

    def store(array, component, kind, stride=None, target=34962, bounds=False):
        same = (array.tobytes(), component, kind, stride, target)               # shapes that blend into each other share their triangles
        if same in known:
            return known[same]
        while len(blob) % 4:
            blob.append(0)
        view = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': array.nbytes, 'target': target}
        if stride:
            view['byteStride'] = stride
        blob.extend(array.tobytes())
        views.append(view)
        width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[kind]
        entry = {'bufferView': len(views) - 1, 'componentType': component, 'count': len(array) if kind != 'SCALAR' else array.size, 'type': kind}
        if component in (BYTE, UBYTE, SHORT) and target == 34962:
            entry['normalized'] = True
        if bounds:
            entry['min'], entry['max'] = array[:, :width].min(0).tolist(), array[:, :width].max(0).tolist()
        accessors.append(entry)
        known[same] = len(accessors) - 1
        return known[same]

    pad = lambda a: np.hstack([a, np.zeros((len(a), 1), a.dtype)])
    report = []
    for name, data in meshes.items():
        if not all(np.isfinite(part).all() for part in data if part is not None):
            raise ValueError(f'{name} has points without a place')
        p, n, c, t, uv, lit, centre, half = weld(*data, ordered=name in ordered)
        attributes = {'POSITION': store(pad(p), SHORT, 'VEC3', 8, bounds=True), 'NORMAL': store(pad(n), BYTE, 'VEC3', 4), 'COLOR_0': store(c, UBYTE, 'VEC4', 4)}
        if uv is not None:
            reach = max(float(np.abs(uv).max()), 1e-6)
            attributes['TEXCOORD_0'] = store(np.round(uv / reach * 32767).astype(np.int16), SHORT, 'VEC2', 4)
        if lit is not None:
            attributes['_LIGHT'] = store(lit, UBYTE, 'VEC4', 4)
        small = len(p) < 65536
        index = store(t.astype(np.uint16 if small else np.uint32).reshape(-1), USHORT if small else UINT, 'SCALAR', target=34963)
        out.append({'name': name, 'primitives': [{'attributes': attributes, 'indices': index}]} | ({} if uv is None else {'extras': {'uvReach': reach}}))
        nodes.append({'name': name, 'mesh': len(out) - 1, 'translation': centre.tolist(), 'scale': half.tolist()})
        report.append((name, len(p), len(t)))
    while len(blob) % 4:
        blob.append(0)
    doc = {'asset': {'version': '2.0', 'generator': 'pixel-timer art/glb.py'}, 'extensionsUsed': ['KHR_mesh_quantization'], 'extensionsRequired': ['KHR_mesh_quantization'],
           'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}], 'nodes': nodes, 'meshes': out, 'accessors': accessors, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
    text = json.dumps(doc, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(blob)))
        f.write(struct.pack('<I4s', len(text), b'JSON') + text)
        f.write(struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob))
    return report
