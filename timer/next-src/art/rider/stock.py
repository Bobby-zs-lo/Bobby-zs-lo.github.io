"""Tools for what stands on the land: shapes by surface, leaves with soft light, plain blocks. Everything is drawn many times over, so every
triangle counts. y-up, front is +z, the foot at height 0 (and a little below it, because the ground is uneven)."""
from __future__ import annotations

import math
from collections.abc import Callable

import numpy as np
from duel.kit import GOLD, Kit, unit
from geo import hx, mix, noise2
from shapes import Geo, grid_faces, sweep

# What src/rider/scene/props.ts must know about a surface; stands in uv.x. uv.y: a place along something that flows or burns.
KIND = {'plain': 0, 'windows': 1, 'brick': 2, 'leaf': 3, 'fall': 4, 'lava': 5, 'ice': 6, 'cloth': 7, 'stone': 8, 'tile': 9, 'smoke': 10, 'jelly': 11}
KINDS = 12
ACROSS = .3                                    # a leaf also tells where its edges are: -1 to 1, hidden in the same number as the kind
SURFACE = {'plain': (16, 'plain'), 'windows': (70, 'windows'), 'brick': (14, 'brick'), 'leaf': (20, 'leaf'), 'fall': (200, 'fall'), 'lava': (26, 'lava'), 'ice': (112, 'ice'), 'cloth': (12, 'cloth'), 'stone': (18, 'stone'),
           'tile': (48, 'tile'), 'smoke': (8, 'smoke'), 'jelly': (190, 'jelly'), 'gold': (118, 'plain'), 'metal': (80, 'plain'), 'wood': (22, 'plain'), 'skin': (40, 'plain'), 'lamp': (255, 'plain'), 'glow': (200, 'plain'), 'fire': (255, 'fall')}
BASE = -2.0                                    # so far everything reaches below the ground


class Stock(Kit):
    """Shapes by surface, and meshes that bring their own normals."""

    def __init__(self) -> None:
        super().__init__()
        self.rows: list[tuple[str, tuple, np.ndarray | float, np.ndarray | float]] = []

    def own(self, surface: str, mesh: tuple, along: np.ndarray | float = 0, across: np.ndarray | float = 0) -> None:
        self.rows.append((surface, mesh, along, across))

    def leaves(self, surface: str, at: np.ndarray, way: np.ndarray, out: np.ndarray, long: np.ndarray, wide: np.ndarray, foot: np.ndarray, tip: np.ndarray, droop: float = .15) -> None:
        """Pointed leaves of two triangles, folded along the middle. out: the light falls on them as on a round crown."""
        n = len(at)
        way, out = unit(way), unit(np.broadcast_to(out, (n, 3)))
        side = unit(np.cross(way, out))
        long, wide = np.broadcast_to(long, n)[:, None], np.broadcast_to(wide, n)[:, None]
        mid = at + way * long * .42
        v = np.stack([at, mid + side * wide, at + way * long - out * long * droop, mid - side * wide], 1)
        nrm = unit(np.stack([out, out + side * .5, out + way * .4, out - side * .5], 1))
        foot, tip = (np.broadcast_to(c, (n, 3)) for c in (foot, tip))
        c = np.stack([foot * .75, mix(foot, tip, .45), tip, mix(foot, tip, .45)], 1)
        tri = (np.array([[0, 1, 2], [0, 2, 3]])[None] + np.arange(n)[:, None, None] * 4).reshape(-1, 3)
        self.own(surface, (v.reshape(-1, 3), nrm.reshape(-1, 3), np.hstack([c.reshape(-1, 3), np.zeros((n * 4, 1))]), tri), np.tile([.01, .42, 1., .42], n), np.tile([0., 1, 0, -1], n))

    def done(self) -> tuple:
        """One mesh for art/glb.py."""
        rows = [(s, g.arrays(), 0, 0) for s, g in self.items() if g.n] + self.rows
        out, tris, n = [], [], 0
        for s, (pos, nrm, col, tri), along, across in rows:
            code, kind = SURFACE[s]
            uv = np.stack([(KIND[kind] + ACROSS * np.broadcast_to(across, len(pos))) / KINDS, np.broadcast_to(along, len(pos))], -1)
            out.append((pos, nrm, np.hstack([np.clip(col[:, :3], 0, 1), np.full((len(pos), 1), code / 255)]), uv)); tris.append(tri + n); n += len(pos)
        pos, nrm, col, uv = (np.vstack([r[i] for r in out]) for i in range(4))
        return pos, nrm, col, np.vstack(tris), uv


_TOP, _SIDES = [[4, 5, 6, 7]], [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]


def slab(g: Geo, at: tuple, size: tuple, tone: np.ndarray, top: np.ndarray | None = None, taper: float = 1, yaw: float = 0, lid: bool = True) -> None:
    """A plain block that stands at a place: ten triangles."""
    x, z = size[0] / 2, size[2] / 2
    q = np.array([[-x, -z], [-x, z], [x, z], [x, -z]])
    v = np.vstack([np.column_stack([q[:, 0], np.zeros(4), q[:, 1]]), np.column_stack([q[:, 0] * taper, np.full(4, size[1]), q[:, 1] * taper])])
    c, s = math.cos(yaw), math.sin(yaw)
    v = np.stack([c * v[:, 0] + s * v[:, 2], v[:, 1], c * v[:, 2] - s * v[:, 0]], -1) + np.asarray(at, float)
    tone = np.asarray(tone)
    Geo.__mro__[1].add(g, v, _SIDES + (_TOP if lid else []), np.vstack([np.tile(tone, (4, 1)), np.tile(tone if top is None else top, (4, 1))]))


def quads(g: Geo, points: np.ndarray, tone: np.ndarray) -> None:
    """Flat four-sided faces (n, 4, 3), seen from the side on which they run against the clock."""
    n = len(points)
    Geo.__mro__[1].add(g, np.asarray(points, float).reshape(-1, 3), [[i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3] for i in range(n)], np.broadcast_to(np.asarray(tone)[..., None, :] if np.ndim(tone) > 1 else tone, (n, 4, 3)).reshape(-1, 3))


def surface(k: Stock, name: str, p: np.ndarray, tone: np.ndarray, along: np.ndarray | float = 0, back: bool = False) -> None:
    """A smooth sheet through a grid of points (m, n, 3)."""
    g = Geo()
    f = grid_faces(*p.shape[:2])
    Geo.__mro__[1].add(g, p.reshape(-1, 3), [q[::-1] for q in f] if back else f, np.broadcast_to(tone, p.shape).reshape(-1, 3), True)
    k.own(name, g.arrays(), np.broadcast_to(along, p.shape[:2]).reshape(-1))


def turned(k: Stock, name: str, profile: list, tone: np.ndarray, seg: int = 10, at: tuple = (0, 0, 0), smooth: bool = True, along: bool = False) -> None:
    """A turned shape from (radius, height[, colour]) rows, open at both ends."""
    a = np.linspace(0, math.tau, seg, endpoint=False)
    r, y = np.array([q[0] for q in profile]), np.array([q[1] for q in profile])
    c = np.array([q[2] if len(q) > 2 else tone for q in profile])
    v = np.stack([np.sin(a)[None] * r[:, None], np.broadcast_to(y[:, None], (len(r), seg)), np.cos(a)[None] * r[:, None]], -1) + np.asarray(at, float)
    g = Geo()
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(len(r) - 1) for j in range(seg)]
    Geo.__mro__[1].add(g, v.reshape(-1, 3), f, np.repeat(c, seg, 0), smooth)
    mesh = g.arrays()
    k.own(name, mesh, (mesh[0][:, 1] - y.min()) / (np.ptp(y) + 1e-9) if along else 0)


def heart(k: Stock, name: str, at: tuple, radii: tuple, tone: np.ndarray, seg: int = 8, rows: int = 5, lumps: float = .2, seed: int = 0) -> None:
    """A round lump."""
    g = Geo(); g.ball(at, radii, tone, seg, rows, lumps=lumps, seed=seed)
    k.own(name, g.arrays())


def crown(k: Stock, rng: np.random.Generator, at: tuple, radii: tuple, n: int, tones: tuple, size: float = .42, name: str = 'leaf', lift: float = .35) -> None:
    """A dome of pointed leaves over a dark heart. tones: dark, middle, light, tip."""
    at, radii = np.asarray(at, float), np.asarray(radii, float)
    heart(k, name, tuple(at), tuple(radii * .74), np.asarray(tones[0]) * .55, 7, 4)
    i = np.arange(n)
    y = 1 - (i + .5) / n * (1.55 - .2)                                         # even over the dome, few below
    a = i * 2.399963 + rng.uniform(-.3, .3, n)
    d = np.stack([np.cos(a) * np.sqrt(np.clip(1 - y * y, 0, 1)), y, np.sin(a) * np.sqrt(np.clip(1 - y * y, 0, 1))], -1)
    bulge = .86 + .22 * np.sin(d[:, 0] * 6 + 1) * np.sin(d[:, 2] * 6)
    way = unit(d * [1, .25, 1] + rng.normal(0, .30, (n, 3)) + [0, lift - .6, 0])
    t = np.clip(d[:, 1:2] * .5 + .45 + rng.uniform(-.28, .28, (n, 1)), 0, 1)
    long = size * radii.mean() * rng.uniform(.75, 1.3, n)
    k.leaves(name, at + d * radii * bulge[:, None] * .86, way, d + [0, .25, 0], long, long * .36, mix(tones[0], tones[2], t), mix(tones[1], tones[3], t))


def rock(k: Stock, name: str, rows: list, tones: tuple, seg: int = 9, rough: float = .25, seed: int = 0, at: tuple = (0, 0, 0), smooth: bool = False, along: Callable | None = None) -> None:
    """Broken stone from (radius, height) rows, open below. tones: low and high."""
    a = np.linspace(0, math.tau, seg, endpoint=False)
    r, y = np.array([q[0] for q in rows])[:, None], np.array([q[1] for q in rows])[:, None]
    wild = 1 + rough * 2 * (noise2(np.cos(a)[None] * 1.7 + 9 + seed, np.sin(a)[None] * 1.7 + y * .37 + seed * 3, seed) - .5)
    t = (y - y.min()) / (np.ptp(y) + 1e-9)
    p = np.stack([np.sin(a)[None] * r * wild, y + rough * .5 * r * (wild - 1) * (t < 1), np.cos(a)[None] * r * wild], -1) + np.asarray(at, float)
    c = mix(tones[0], tones[1], np.clip(t + (wild - 1) * 1.2, 0, 1)[..., None])
    g = Geo()
    n = len(rows)
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(n - 1) for j in range(seg)] + [[(n - 1) * seg + j for j in range(seg)]]
    Geo.__mro__[1].add(g, p.reshape(-1, 3), f, c.reshape(-1, 3), smooth)
    k.own(name, g.arrays())


def ring(g: Geo, y: float, r: float, thick: float, tone: np.ndarray = GOLD, seg: int = 16, at: tuple = (0, 0), sides: int = 4) -> None:
    a = np.linspace(0, math.tau, seg + 1)
    sweep(g, np.stack([at[0] + np.sin(a) * r, np.full(seg + 1, y), at[1] + np.cos(a) * r], -1), np.full(seg + 1, thick), tone, 1, sides)


def pole(g: Geo, a: tuple, b: tuple, ra: float, rb: float, tone: np.ndarray, seg: int = 5) -> None:
    g.tube(a, b, ra, rb, tone, seg, False)


def arch(k: Stock, name: str, x: tuple, y: tuple, deep: float, tone: np.ndarray, pier: float, n: int = 8, z: float = 0) -> None:
    """A piece of wall with a round opening."""
    x0, x1, half = x[0], x[1], (x[1] - x[0]) / 2 - pier
    mid, spring = (x0 + x1) / 2, y[1] - half - pier * .8
    a = np.linspace(math.pi, 0, n + 1)
    inner = np.vstack([[[mid - half, y[0]]], np.stack([mid + np.cos(a) * half, spring + np.sin(a) * half], -1), [[mid + half, y[0]]]])
    outer = np.vstack([[[x0, y[0]]], [[x0, spring]], np.stack([np.linspace(x0, x1, n - 1), np.full(n - 1, y[1])], -1), [[x1, spring]], [[x1, y[0]]]])
    lay = lambda q, s: np.column_stack([q, np.full(len(q), z + s * deep / 2)])
    fr_i, fr_o, ba_i, ba_o = lay(inner, 1), lay(outer, 1), lay(inner, -1), lay(outer, -1)
    i = np.arange(len(inner) - 1)
    quads(k[name], np.stack([fr_i[i], fr_i[i + 1], fr_o[i + 1], fr_o[i]], 1), tone)
    quads(k[name], np.stack([ba_i[i + 1], ba_i[i], ba_o[i], ba_o[i + 1]], 1), tone)
    quads(k[name], np.stack([fr_i[i + 1], fr_i[i], ba_i[i], ba_i[i + 1]], 1), np.asarray(tone) * .6)
    quads(k[name], np.array([[[x0, y[1], deep / 2 + z], [x1, y[1], deep / 2 + z], [x1, y[1], z - deep / 2], [x0, y[1], z - deep / 2]]]), tone)


__all__ = ['BASE', 'GOLD', 'KIND', 'KINDS', 'SURFACE', 'Stock', 'arch', 'crown', 'heart', 'hx', 'mix', 'noise2', 'pole', 'quads', 'ring', 'rock', 'slab', 'surface', 'turned', 'unit']
