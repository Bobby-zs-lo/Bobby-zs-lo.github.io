"""Shapes of the approved drawing, with adjustable detail: a phone draws them sixty times per second. World space is y-up."""
from __future__ import annotations

import math
from collections.abc import Callable, Iterator, Sequence
from contextlib import contextmanager

import geo
import numpy as np
from geo import hx, mix, rot_y, tilt_x, tilt_z
from numpy.typing import ArrayLike

_detail = [1.0]


@contextmanager
def detail(share: float) -> Iterator[None]:
    """Inside this block every round shape gets this share of its points."""
    _detail.append(share)
    try:
        yield
    finally:
        _detail.pop()


def cut(count: int, least: int) -> int:
    return max(least, round(count * _detail[-1]))


def grid_faces(rows: int, cols: int) -> list[list[int]]:
    """Faces of a sheet of rows x cols points, row by row."""
    return [[i * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j] for i in range(rows - 1) for j in range(cols - 1)]


def inside_out(v: np.ndarray, faces: list) -> bool:
    """True for a closed shape whose faces look inward."""
    t = np.array([(f[0], f[k], f[k + 1]) for f in faces for k in range(1, len(f) - 1)])
    edges = np.sort(np.vstack([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), axis=1)
    _, count = np.unique(edges, axis=0, return_counts=True)
    if (count == 1).mean() > .12:
        return False
    q = v - v.mean(0)
    return float((q[t[:, 0]] * np.cross(q[t[:, 1]], q[t[:, 2]])).sum()) < 0


class Geo(geo.Geo):
    """The kit of the castle, with the detail of the moment. Closed shapes always get their outside on the outside."""

    def add(self, verts: ArrayLike, faces: list, color: ArrayLike, smooth: bool = False) -> Geo:
        verts = np.asarray(verts, float)
        return super().add(verts, [f[::-1] for f in faces] if inside_out(verts, faces) else faces, color, smooth) or self

    def face(self, outward: ArrayLike) -> Geo:
        """Turns the shape that was added last, an open one, towards a direction per point."""
        v, first = self.v[-1], self.n - len(self.v[-1])
        last = next((i for i in range(len(self.f), 0, -1) if min(self.f[i - 1]) < first), 0)
        mine = [[i - first for i in f] for f in self.f[last:]]
        sum_ = sum(np.dot(np.cross(v[f[1]] - v[f[0]], v[f[2]] - v[f[0]]), np.broadcast_to(outward, v.shape)[f[0]]) for f in mine)
        if sum_ < 0:
            self.f[last:] = [f[::-1] for f in self.f[last:]]
        return self

    def ball(self, p: ArrayLike, radii: ArrayLike, color: ArrayLike, seg: int = 20, rows: int = 14, *more: object, **named: object) -> Geo:
        return super().ball(p, radii, color, cut(seg, 5), cut(rows, 4), *more, **named) or self

    def tube(self, a: ArrayLike, b: ArrayLike, ra: float, rb: float, color: ArrayLike, seg: int = 12, *more: object, **named: object) -> Geo:
        return super().tube(a, b, ra, rb, color, cut(seg, 4), *more, **named) or self

    def torus(self, p: ArrayLike, R: float, r: float, color: ArrayLike, seg: int = 28, sides: int = 10, *more: object, **named: object) -> Geo:
        return super().torus(p, R, r, color, cut(seg, 8), cut(sides, 4), *more, **named) or self


def posed(g: geo.Geo, at: ArrayLike = (0, 0, 0), yaw: float = 0.0, pitch: float = 0.0, roll: float = 0.0, scale: float = 1.0) -> Geo:
    """A turned copy. pitch > 0 nods down, yaw > 0 turns to the viewer's right."""
    out = Geo()
    out.v = [rot_y(tilt_x(tilt_z(v * scale, roll), pitch), yaw) + np.asarray(at, float) for v in g.v]
    out.c, out.f, out.smooth, out.n = list(g.c), list(g.f), list(g.smooth), g.n
    return out


def spline(points: ArrayLike, sub: int = 10) -> np.ndarray:
    """Smooth curve through points of any dimension."""
    p = np.asarray(points, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(q) - 2):
        for t in np.linspace(0, 1, sub, endpoint=False):
            a, b, c, d = q[i - 1:i + 3]
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.vstack([out, p[-1]])


def sweep(g: Geo, points: ArrayLike, radii: ArrayLike, color: ArrayLike, sub: int = 10, seg: int = 28, paint: Callable[[float, np.ndarray], np.ndarray] | None = None) -> Geo:
    """Closed tube along a curve with changing thickness. paint(t, normals) may return colours."""
    sub, seg = cut(sub, 2) if sub > 1 else 1, cut(seg, 4)
    line = spline(np.column_stack([np.asarray(points, float), radii]), sub)
    c, r = line[:, :3], np.maximum(line[:, 3], .004)
    d = np.gradient(c, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
    n = np.cross(d[0], [0, 1, 0] if abs(d[0][1]) < .9 else [1, 0, 0]); n /= np.linalg.norm(n)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    v, col = [], []
    for i in range(len(c)):
        n = n - d[i] * np.dot(n, d[i]); n /= np.linalg.norm(n)
        ring = np.cos(a)[:, None] * n + np.sin(a)[:, None] * np.cross(d[i], n)
        v.append(c[i] + ring * r[i])
        col.append(np.broadcast_to(color, (seg, 3)) if paint is None else paint(i / (len(c) - 1), ring))
    m = len(c)
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(m - 1) for j in range(seg)]
    f += [[m * seg, (j + 1) % seg, j] for j in range(seg)] + [[m * seg + 1, (m - 1) * seg + j, (m - 1) * seg + (j + 1) % seg] for j in range(seg)]
    g.add(np.vstack([*v, c[0], c[-1]]), f, np.vstack([*col, col[0].mean(0), col[-1].mean(0)]), True)
    return g


def lathe(g: Geo, profile: Sequence[tuple[float, float]], color: ArrayLike, seg: int = 28, at: ArrayLike = (0, 0, 0), smooth: bool = True) -> Geo:
    """Turned shape from (radius, height) pairs. color: one, or one per pair."""
    seg = cut(seg, 6)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    cols = np.asarray(color, float)
    v = np.vstack([np.stack([np.sin(a) * r, np.full(seg, y), np.cos(a) * r], -1) for r, y in profile]) + np.asarray(at, float)
    c = np.vstack([np.tile(cols if cols.ndim == 1 else cols[k], (seg, 1)) for k in range(len(profile))])
    f = [[k * seg + i, k * seg + (i + 1) % seg, (k + 1) * seg + (i + 1) % seg, (k + 1) * seg + i] for k in range(len(profile) - 1) for i in range(seg)]
    g.add(v, f, c, smooth)
    return g


def scatter(g: Geo, template: Geo, at: np.ndarray, up: np.ndarray, spin: np.ndarray, size: ArrayLike, tint: ArrayLike) -> Geo:
    """Many copies of one small shape. up: direction of each copy's top."""
    tv, tc = np.vstack(template.v), np.vstack(template.c)
    up = up / np.linalg.norm(up, axis=1)[:, None]
    side = np.cross(np.stack([np.cos(spin), np.zeros(len(spin)), np.sin(spin)], -1), up); side /= np.linalg.norm(side, axis=1)[:, None]
    m = np.stack([side, up, np.cross(side, up)], 1)
    v = np.einsum('mk,nkj->nmj', tv, m) * np.asarray(size, float)[:, None, None] + at[:, None, :]
    c = np.clip(tc[None] * np.asarray(tint, float)[:, None, None], 0, 1)
    k = len(tv)
    f = [[i + n * k for i in face] for n in range(len(at)) for face in template.f]
    g.add(v.reshape(-1, 3), f, c.reshape(-1, tc.shape[1]), template.smooth[0])
    return g


__all__ = ['Geo', 'cut', 'detail', 'grid_faces', 'hx', 'lathe', 'mix', 'posed', 'scatter', 'spline', 'sweep']
