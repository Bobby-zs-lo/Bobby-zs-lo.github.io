"""Building with sheets: every sheet is smooth in itself and has hard edges to its neighbours, as mouldings of stone do."""
from __future__ import annotations

import math
from collections.abc import Callable, Sequence

import numpy as np
from geo import hx
from plan import RADIUS, SLOPE

# What a surface is, kept in the fourth colour channel. src/hall/scene/surface.ts reads it.
KIND = {'stone': 0, 'blocks': 1, 'paving': 2, 'gold': 3, 'iron': 4, 'cloth': 5, 'glass': 6, 'light': 7, 'leaf': 8, 'dark': 9, 'vault': 10}
INDIGO, DEEP, PALE = hx('#6a6fb0'), hx('#30356e'), hx('#a9a6d2')
GILT = hx('#f0b850')
Points = np.ndarray


def unit(v: Points) -> Points:
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


class Build:
    """Collects sheets. `look`: a point from which their front must be seen."""

    def __init__(self, look: Sequence[float] = (0, 8, 0)) -> None:
        self.parts: list[tuple[Points, ...]] = []
        self.look = np.asarray(look, float)

    def sheet(self, p: Points, color: Points, kind: str = 'stone', uv: Points | None = None, look: Sequence[float] | None = None) -> Build:
        """p: rows x columns x 3."""
        n, m = p.shape[:2]
        normal = unit(np.cross(np.gradient(p, axis=0), np.gradient(p, axis=1)))
        faces = np.array([[i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1] for i in range(n - 1) for j in range(m - 1)])
        towards = ((self.look if look is None else np.asarray(look, float)) - p.mean((0, 1)))
        if (normal.reshape(-1, 3) @ towards).mean() < 0:
            normal, faces = -normal, faces[:, ::-1]
        tri = np.vstack([faces[:, [0, 1, 2]], faces[:, [0, 2, 3]]])
        rgb = np.broadcast_to(np.asarray(color, float), (n, m, 3)).reshape(-1, 3)
        self._keep(p.reshape(-1, 3), normal.reshape(-1, 3), rgb, tri, kind, np.zeros((n * m, 2)) if uv is None else uv.reshape(-1, 2))
        return self

    def _keep(self, p: Points, n: Points, rgb: Points, tri: Points, kind: str, uv: Points) -> None:
        a, b, c = p[tri[:, 0]], p[tri[:, 1]], p[tri[:, 2]]
        tri = tri[np.linalg.norm(np.cross(b - a, c - a), axis=1) > 1e-10]
        self.parts.append((p, n, np.hstack([rgb, np.full((len(p), 1), KIND[kind] / 255)]), tri, uv))

    def shape(self, g: object, kind: str) -> Build:
        """Adds a shape of the older kits (art/geo.py)."""
        p, n, c, t = g.arrays()
        self._keep(p, n, c[:, :3], t, kind, np.zeros((len(p), 2)))
        return self

    def rod(self, path: Points, thick: float | Points, color: Points = GILT, kind: str = 'gold', around: int = 7, closed: bool = False) -> Build:
        """A round bar along a path."""
        path = np.asarray(path, float)
        way = unit(np.roll(path, -1, 0) - np.roll(path, 1, 0)) if closed else unit(np.gradient(path, axis=0))
        side = np.cross(way, [0, 1, 0]) if np.abs(way[:, 1]).max() < .95 else np.cross(way, unit(np.array([.3, .1, 1.0])))
        side = unit(side)
        up, a = np.cross(side, way), np.linspace(0, math.tau, around + 1)
        r = np.broadcast_to(thick, (len(path),))[:, None, None]
        out = np.cos(a)[None, :, None] * side[:, None] + np.sin(a)[None, :, None] * up[:, None]
        p, n = path[:, None] + out * r, out
        if closed:
            p, n = np.concatenate([p, p[:1]]), np.concatenate([n, n[:1]])
        rows, m = p.shape[:2]
        f = np.array([[i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j] for i in range(rows - 1) for j in range(m - 1)])
        q = p.reshape(-1, 3)
        if np.dot(np.cross(q[f[0, 1]] - q[f[0, 0]], q[f[0, 2]] - q[f[0, 0]]), n.reshape(-1, 3)[f[0, 0]]) < 0:
            f = f[:, ::-1]
        self._keep(q, n.reshape(-1, 3), np.broadcast_to(np.asarray(color, float), (rows, m, 3)).reshape(-1, 3), np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), kind, np.zeros((rows * m, 2)))
        return self

    def cut(self, profile: Sequence[tuple[float, float]], at: Sequence[float], color: Points, kind: str = 'stone', sides: int = 8, rows: int = 1) -> Build:
        """As if cut with flat sides. Every side and every band has hard edges; rows: into how many a band is divided, for the light."""
        x0, y0, z0 = at
        for (r0, h0), (r1, h1) in zip(profile, profile[1:]):
            t = np.linspace(0, 1, rows + 1)
            r, h = r0 + (r1 - r0) * t, h0 + (h1 - h0) * t
            for k in range(sides):
                a, k5 = math.tau * k / sides + np.array([-.5, .5]) * math.tau / sides, np.linspace(0, 1, 4)[None]
                ends = [np.stack([x0 + r / math.cos(math.pi / sides) * math.sin(q), y0 + h, z0 + r / math.cos(math.pi / sides) * math.cos(q)], -1)[:, None] for q in a]
                p = ends[0] * (1 - k5[..., None]) + ends[1] * k5[..., None]
                mid, far = math.tau * k / sides, 60.0
                level = 60.0 * np.sign(r0 - r1) * (1 if h1 >= h0 else -1) if abs(r1 - r0) > abs(h1 - h0) else 0
                self.sheet(p, color, kind, look=(x0 + far * math.sin(mid) * (abs(h1 - h0) > 1e-6), float(p[..., 1].mean()) + level, z0 + far * math.cos(mid) * (abs(h1 - h0) > 1e-6)))
        return self

    def turned(self, profile: Sequence[tuple[float, float]], at: Sequence[float], color: Points, kind: str = 'stone', around: int = 16, waves: tuple[int, float] = (0, 0.0), soft: bool = True) -> Build:
        """Turned on a lathe: pairs of radius and height. waves: number and depth of hollows around it, as in a fluted column."""
        a = np.linspace(0, math.tau, around + 1)
        r, y = np.array(profile, float).T
        ring = lambda k: np.stack([np.sin(a) * r[k] * (1 - waves[1] * np.abs(np.sin(a * waves[0] / 2))), np.full(around + 1, y[k]), np.cos(a) * r[k] * (1 - waves[1] * np.abs(np.sin(a * waves[0] / 2)))], -1) + np.asarray(at, float)
        far = np.asarray(at, float) + [0, float(y.mean()), 0]
        bands = [range(len(r))] if soft else [(k, k + 1) for k in range(len(r) - 1)]
        for band in bands:
            p = np.stack([ring(k) for k in band])
            self._outward(p, color, kind, far)
        return self

    def _outward(self, p: Points, color: Points, kind: str, middle: Points) -> None:
        n, m = p.shape[:2]
        normal = unit(np.cross(np.gradient(p, axis=0), np.gradient(p, axis=1)))
        normal[:, 0] = normal[:, -1] = unit(normal[:, 0] + normal[:, -1])
        f = np.array([[i * m + j, (i + 1) * m + j, (i + 1) * m + j + 1, i * m + j + 1] for i in range(n - 1) for j in range(m - 1)])
        flat = (p - middle) * [1, 0, 1]
        if (normal * flat).sum(-1).mean() + 1e-6 * (normal[..., 1] * (p[..., 1] - middle[1])).mean() < 0:
            normal, f = -normal, f[:, ::-1]
        rgb = np.broadcast_to(np.asarray(color, float), (n, m, 3)).reshape(-1, 3)
        self._keep(p.reshape(-1, 3), normal.reshape(-1, 3), rgb, np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]), kind, np.zeros((n * m, 2)))

    def put(self, other: Build, move: Callable[[Points], Points]) -> Build:
        """A copy of another build that was moved and turned, but not bent."""
        zero = move(np.zeros((1, 3)))
        for p, n, c, t, uv in other.parts:
            self.parts.append((move(p), unit(move(n) - zero), c, t, uv))
        return self

    def split(self) -> tuple[Build, Build]:
        """What is lit by lamps, and what shines by itself."""
        matt, bright = Build(self.look), Build(self.look)
        for part in self.parts:
            (bright if round(part[2][0, 3] * 255) in (KIND['light'], KIND['glass'], KIND['dark']) else matt).parts.append(part)
        return matt, bright

    def mesh(self) -> tuple[Points, ...]:
        """Positions, normals, colours, triangles, second coordinates."""
        offset, tris = 0, []
        for part in self.parts:
            tris.append(part[3] + offset); offset += len(part[0])
        return (*(np.vstack([part[k] for part in self.parts]) for k in range(3)), np.vstack(tris), np.vstack([part[4] for part in self.parts]))


def turned_by(angle: float, at: Sequence[float] = (0, 0, 0), size: float = 1.0) -> Callable[[Points], Points]:
    """Turns around the upright axis (above 0: +z goes to +x), then moves."""
    c, s, shift = math.cos(angle), math.sin(angle), np.asarray(at, float)
    return lambda v: np.stack([(v[:, 0] * c + v[:, 2] * s) * size, v[:, 1] * size, (-v[:, 0] * s + v[:, 2] * c) * size], -1) + shift


# ── the wall of one bay: across from -1 to 1, up in metres, and out of the wall towards the middle of the hall ──
def on_wall(x: Points, y: Points, out: Points) -> Points:
    x, y, out = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float), np.asarray(out, float))
    return np.stack([x, y, -(RADIUS - out)], -1)


def ledge(b: Build, profile: Sequence[tuple[float, float]], colors: Sequence[tuple[Points, str]], steps: int = 15) -> None:
    """A moulding along the whole bay. profile: pairs of (out of the wall, height); every part between two pairs has its own colour."""
    across = np.linspace(-1, 1, steps)
    for (o0, y0), (o1, y1), (color, kind) in zip(profile, profile[1:], colors):
        o, y = np.array([o0, o1]), np.array([y0, y1])
        b.sheet(on_wall(across[:, None] * (RADIUS - o)[None] * SLOPE, y[None].repeat(steps, 0), o[None].repeat(steps, 0)), color, kind)


def band(b: Build, rings: Sequence[tuple[Points, float]], colors: Sequence[tuple[Points, str]], origin: float = 0.0) -> None:
    """Steps of an opening: between every two outlines (points of x and y, and how far out of the wall) lies one sheet."""
    for (p0, o0), (p1, o1), (color, kind) in zip(rings, rings[1:], colors):
        if o0 == o1:
            color = np.asarray(color) * .92
        p, o = np.stack([p0, p1], 1), np.stack([np.full(len(p0), o0), np.full(len(p1), o1)], 1)
        b.sheet(on_wall(p[..., 0], p[..., 1] + origin, o), color, kind)
