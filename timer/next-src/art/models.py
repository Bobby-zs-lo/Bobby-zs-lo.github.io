"""Shared by the builders of the worlds: how a surface shines, and dropping what no camera can see."""
from __future__ import annotations

import math
from collections.abc import Mapping, Sequence

import numpy as np
from bake import merged
from geo import Geo

Mesh = tuple                                # positions, normals, colours rgba, triangles[, second coordinates]


def finished(mesh: Mesh | Geo, code: int) -> Mesh:
    """The fourth colour channel says how a surface shines: below 128 gloss, from 128 light of its own. render/shine.ts reads it."""
    pos, nrm, col, tri = mesh if isinstance(mesh, tuple) else mesh.arrays()
    col = col.copy(); col[:, 3] = code / 255
    return pos, nrm, col, tri


def join(finish: Mapping[str, int], parts: Mapping[str, Mesh | Geo]) -> Mesh:
    """One mesh from shapes by surface."""
    return merged([finished(g, finish[s]) for s, g in parts.items() if isinstance(g, tuple) or g.n])


def seen(mesh: Mesh, cameras: Sequence[tuple[float, float, float]], spread: float = 3.0) -> Mesh:
    """Drops triangles that face away from every place the camera can be. cameras: height of the target, elevation, distance."""
    pos, nrm, col, tri, *rest = mesh
    a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    out, middle = np.cross(b - a, c - a), (a + b + c) / 3
    out /= np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-12)
    keep = np.zeros(len(tri), bool)
    for y, elevation, far in cameras:
        for turn in (-1.1, 1.1):
            for lift in (-.5, .5):
                e, t = math.radians(elevation + lift), math.radians(turn)
                eye = np.array([math.sin(t) * math.cos(e) * far, y + math.sin(e) * far, math.cos(t) * math.cos(e) * far])
                way = eye - middle
                keep |= (out * way).sum(1) > -math.sin(math.radians(spread)) * np.linalg.norm(way, axis=1)
    return (pos, nrm, col, tri[keep], *rest)
