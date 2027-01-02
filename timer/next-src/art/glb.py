"""Writes a small binary glTF file: positions in 16 bits, normals and colours in 8 bits.

A second coordinate pair is stored in 16 bits as a share of `uvReach`, which stands with the mesh. Light that was worked out
beforehand, from up to four lamps, is stored in 8 bits per lamp, as its square root, because the eye sees dark steps best. A body that
bends gives every point up to four bones with their shares (art/rider/rig.py), in 8 bits each."""
import json
import struct
from collections.abc import Collection, Mapping
from typing import Any

import numpy as np

BYTE, UBYTE, SHORT, USHORT, UINT = 5120, 5121, 5122, 5123, 5125
POINTS, CORNERS = 34962, 34963             # what an array is for
USHORT_END = 65536


def weld(pos: np.ndarray, nrm: np.ndarray, col: np.ndarray, tri: np.ndarray, uv: np.ndarray | None = None, light: np.ndarray | None = None, hung: np.ndarray | None = None,
         ordered: bool = False, coarse: int = 1) -> tuple[np.ndarray | None, ...]:
    """Drop unused vertices and merge those that would be stored identically. `ordered` keeps every point, also those that look alike; a packed file still sorts them by first use.
    hung: (n, 8) whole numbers, four bones and their shares of 255. coarse: places are kept in steps of so many of the 65535, and ways
    in steps of 4: nobody sees it, and the file gets much smaller when it is packed."""
    if not ordered:
        used, tri = np.unique(tri, return_inverse=True)
        tri = tri.reshape(-1, 3)
        pos, nrm, col = pos[used], nrm[used], col[used]
        uv, light, hung = (None if a is None else a[used] for a in (uv, light, hung))
    lo, hi = pos.min(0), pos.max(0)
    half = np.maximum((hi - lo) / 2, 1e-6)
    p = np.round((pos - (lo + hi) / 2) / half * 32767).astype(np.int16)
    n = np.round(nrm * 127).astype(np.int8)
    if coarse > 1:
        p, n = (np.clip(np.round(a / step) * step, -top, top).astype(a.dtype) for a, step, top in ((p, coarse, 32767), (n, 4, 127)))
    c = np.round(np.clip(col, 0, 1) * 255).astype(np.uint8)
    lit = None if light is None else np.round(np.sqrt(np.clip(light, 0, 1)) * 255).astype(np.uint8)
    if ordered:
        return p, n, c, np.asarray(tri), uv, lit, hung, (lo + hi) / 2, half
    key = np.hstack([p, n, c] + ([np.round(uv * 512).astype(np.int32)] if uv is not None else []) + ([lit] if lit is not None else []) + ([hung] if hung is not None else [])).astype(np.int32)
    _, first, inverse = np.unique(key, axis=0, return_index=True, return_inverse=True)
    t = inverse.reshape(-1)[tri]
    t = t[(t[:, 0] != t[:, 1]) & (t[:, 1] != t[:, 2]) & (t[:, 0] != t[:, 2])]
    return p[first], n[first], c[first], t, *(None if a is None else a[first] for a in (uv, lit, hung)), (lo + hi) / 2, half


PACKED = 'PIXELTIMER_packed'                  # says that only src/render/glb.ts can read the file


def planes(a: np.ndarray) -> np.ndarray:
    """Every number as its difference to the one before it in its column, first all low bytes, then all high ones: that zips well."""
    steps = np.diff(a, axis=0, prepend=np.zeros((1, a.shape[1]), a.dtype)).T.reshape(-1)
    return steps.view(np.uint8).reshape(-1, a.itemsize).T.reshape(-1).copy()


def by_first_use(t: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Order of the points in which the triangles ask for them, and the triangles told as steps back from the newest point. Points without a triangle are left out."""
    flat = t.reshape(-1)
    points, first, place = np.unique(flat, return_index=True, return_inverse=True)
    rank = np.empty(len(points), np.int64)
    rank[np.argsort(first)] = np.arange(len(points))
    new = rank[place.reshape(-1)]
    newest = np.concatenate([[0], np.maximum.accumulate(new)[:-1] + 1])
    return points[np.argsort(first)], newest - new


class Store:
    """The binary part of the file, and the two lists that say where everything lies in it."""

    def __init__(self) -> None:
        self.blob = bytearray()
        self.views: list[dict[str, Any]] = []
        self.accessors: list[dict[str, Any]] = []
        self.known: dict[tuple[Any, ...], int] = {}

    def pad(self) -> None:
        self.blob.extend(bytes(-len(self.blob) % 4))

    def add(self, array: np.ndarray, component: int, kind: str, stride: int | None = None, target: int = POINTS, bounds: bool = False, whole: bool = False) -> int:
        """Puts an array into the file and gives back its number. Shapes that blend into each other share their triangles."""
        same = (array.tobytes(), component, kind, stride, target, whole)
        if same in self.known:
            return self.known[same]
        self.pad()
        self.views.append({'buffer': 0, 'byteOffset': len(self.blob), 'byteLength': array.nbytes, 'target': target} | ({'byteStride': stride} if stride else {}))
        self.blob.extend(array.tobytes())
        width = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[kind]
        entry: dict[str, Any] = {'bufferView': len(self.views) - 1, 'componentType': component, 'count': len(array) if kind != 'SCALAR' else array.size, 'type': kind}
        if component in (BYTE, UBYTE, SHORT) and target == POINTS and not whole:
            entry['normalized'] = True
        if bounds:
            entry['min'], entry['max'] = array[:, :width].min(0).tolist(), array[:, :width].max(0).tolist()
        self.accessors.append(entry)
        self.known[same] = len(self.accessors) - 1
        return self.known[same]


def widened(a: np.ndarray) -> np.ndarray:
    return np.hstack([a, np.zeros((len(a), 1), a.dtype)])


def add_mesh(store: Store, name: str, parts: tuple[np.ndarray | None, ...], packed: bool) -> tuple[dict[str, Any], int]:
    """The entry of one mesh, and how many points it has. parts: places, normals, colours, triangles, uv, light, bones."""
    p, n, c, t, uv, lit, hung = parts
    if packed:
        first, back = by_first_use(t)
        p, n, c, uv, lit, hung = (None if part is None else part[first] for part in (p, n, c, uv, lit, hung))
        if len(p) >= USHORT_END:
            raise ValueError(f'{name} has too many points to be packed')
        attributes = {'POSITION': store.add(planes(p), UBYTE, 'SCALAR', whole=True), 'NORMAL': store.add(planes(n), UBYTE, 'SCALAR', whole=True)}
    else:
        attributes = {'POSITION': store.add(widened(p), SHORT, 'VEC3', 8, bounds=True), 'NORMAL': store.add(widened(n), BYTE, 'VEC3', 4)}
    attributes['COLOR_0'] = store.add(c, UBYTE, 'VEC4', 4)
    reach = 0.0 if uv is None else max(float(np.abs(uv).max()), 1e-6)
    if uv is not None:
        attributes['TEXCOORD_0'] = store.add(np.round(uv / reach * 32767).astype(np.int16), SHORT, 'VEC2', 4)
    if lit is not None:
        attributes['_LIGHT'] = store.add(lit, UBYTE, 'VEC4', 4)
    if hung is not None:
        attributes['JOINTS_0'] = store.add(hung[:, :4].astype(np.uint8), UBYTE, 'VEC4', 4, whole=True)
        attributes['WEIGHTS_0'] = store.add(hung[:, 4:].astype(np.uint8), UBYTE, 'VEC4', 4)
    small = len(p) < USHORT_END
    if packed:
        index = store.add(back.astype(np.uint16).view(np.uint8).reshape(-1, 2).T.reshape(-1).copy(), UBYTE, 'SCALAR', target=CORNERS)
    else:
        index = store.add(t.astype(np.uint16 if small else np.uint32).reshape(-1), USHORT if small else UINT, 'SCALAR', target=CORNERS)
    return {'name': name, 'primitives': [{'attributes': attributes, 'indices': index}]} | ({} if uv is None else {'extras': {'uvReach': reach}}), len(p)


def write_file(path: str, store: Store, meshes: list[dict[str, Any]], nodes: list[dict[str, Any]], packed: bool) -> None:
    store.pad()
    needs = ['KHR_mesh_quantization'] + ([PACKED] if packed else [])
    doc = {'asset': {'version': '2.0', 'generator': 'pixel-timer art/glb.py'}, 'extensionsUsed': needs, 'extensionsRequired': needs, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}],
           'nodes': nodes, 'meshes': meshes, 'accessors': store.accessors, 'bufferViews': store.views, 'buffers': [{'byteLength': len(store.blob)}]}
    text = json.dumps(doc, separators=(',', ':')).encode()
    text += b' ' * (-len(text) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(text) + len(store.blob)))
        f.write(struct.pack('<I4s', len(text), b'JSON') + text)
        f.write(struct.pack('<I4s', len(store.blob), b'BIN\0') + bytes(store.blob))


def write_glb(path: str, meshes: Mapping[str, tuple[np.ndarray | None, ...]], ordered: Collection[str] = frozenset(), coarse: Mapping[str, int] | None = None, packed: bool = False) -> list[tuple[str, int, int]]:
    """meshes: name -> (positions, normals, colours rgba, triangles[, uv or None[, light or None[, bones]]]). ordered: names of shapes that blend into each other, so no point of theirs may be merged away.
    coarse: name -> step in which its places are kept. packed: half as large when it is sent, but only src/render/glb.ts can read it. Gives back names, points and triangles."""
    store, nodes, out, report = Store(), [], [], []
    for name, data in meshes.items():
        if not all(np.isfinite(part).all() for part in data if part is not None):
            raise ValueError(f'{name} has points without a place')
        *parts, centre, half = weld(*data, ordered=name in ordered, coarse=(coarse or {}).get(name, 1))
        mesh, points = add_mesh(store, name, tuple(parts), packed)
        out.append(mesh)
        nodes.append({'name': name, 'mesh': len(out) - 1, 'translation': centre.tolist(), 'scale': half.tolist()})
        report.append((name, points, len(parts[3])))
    write_file(path, store, out, nodes, packed)
    return report
