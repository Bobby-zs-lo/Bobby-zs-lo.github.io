"""Tools for figures that fight: shapes sorted by surface, and curved plates with a raised edge. y-up, front is +z."""
from __future__ import annotations

import math
from collections.abc import Callable

import numpy as np
from geo import hx, mix
from shapes import Geo, cut, spline, sweep

GOLD, BRASS = hx('#f2b84a'), hx('#c98a3c')


def unit(v: np.ndarray) -> np.ndarray:
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


def basis(up: np.ndarray, front: np.ndarray) -> np.ndarray:
    """Rows: the sideways, upward and forward direction of a part."""
    y = unit(up)
    x = unit(np.cross(y, np.asarray(front, float)))
    return np.stack([x, y, np.cross(x, y)])


def turn(pitch: float = 0, yaw: float = 0, roll: float = 0) -> np.ndarray:
    """Turn around the own joint: pitch nods forward, yaw turns, roll tilts to the side."""
    c, s = math.cos, math.sin
    rx = np.array([[1, 0, 0], [0, c(pitch), s(pitch)], [0, -s(pitch), c(pitch)]])
    ry = np.array([[c(yaw), 0, -s(yaw)], [0, 1, 0], [s(yaw), 0, c(yaw)]])
    rz = np.array([[c(roll), s(roll), 0], [-s(roll), c(roll), 0], [0, 0, 1]])
    return rz @ rx @ ry


class Kit(dict):
    """Shapes by surface: cloth, gold, iron, light and so on."""

    def __missing__(self, key: str) -> Geo:
        self[key] = Geo()
        return self[key]

    def put(self, other: Kit, at: tuple = (0, 0, 0), way: np.ndarray | None = None, scale: float = 1, flip: bool = False) -> Kit:
        """Adds another set at a joint. way: its three directions. flip: mirrored from left to right."""
        way, sign = np.eye(3) if way is None else way, np.array([-1, 1, 1]) if flip else np.ones(3)
        for key, g in other.items():
            mine = self[key]
            for v, c in zip(g.v, g.c, strict=True):
                mine.v.append((v * sign * scale) @ way + np.asarray(at, float))
                mine.c.append(c)
            mine.f += [[i + mine.n for i in (f[::-1] if flip else f)] for f in g.f]
            mine.smooth += g.smooth
            mine.n += g.n
        return self


def mirrored(k: Kit) -> Kit:
    return Kit().put(k, flip=True)


def grid(g: Geo, p: np.ndarray, colour: np.ndarray, back: bool = False) -> None:
    """Sheet through a grid of points (m, n, 3)."""
    m, n = p.shape[:2]
    f = [[i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1] for i in range(m - 1) for j in range(n - 1)]
    g.add(p.reshape(-1, 3), [q[::-1] for q in f] if back else f, np.broadcast_to(colour, p.shape).reshape(-1, 3), True)


def plate(k: Kit, shape: Callable, tones: tuple, trim: float = .03, thick: float = .05, surface: str = 'iron', edge: np.ndarray = GOLD, n: int = 16, back: bool = True) -> None:
    """Curved plate. shape(u -1..1, v 0..1 downwards) gives its points, seen from the front. A bead runs around it."""
    n = cut(n, 5)
    u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(0, 1, n))
    p = np.stack(np.broadcast_arrays(*shape(u, v)), -1)
    out = unit(np.cross(np.gradient(p, axis=0), np.gradient(p, axis=1)))
    c = mix(tones[0], tones[1], np.clip(1.1 - v, 0, 1)[..., None])
    grid(k[surface], p, c)
    if back:
        grid(k[surface], (p - out * thick)[::2, ::2], (c * .5)[::2, ::2], True)
    if trim:
        ring = np.vstack([p[0, ::2], p[1::2, -1], p[-1, ::-2], p[::-2, 0][1:-1]])
        sweep(k['gold'], np.vstack([ring, ring[:1]]), np.full(len(ring) + 1, trim), edge, 1, 5)


def shield(w: float, h: float, bulge: float, point: float = .35, ridge: float = .12, top: float = .8, flare: float = 0) -> Callable:
    """Shape of a plate that is broad at the top and ends in a point, with a ridge down the middle."""
    def at(u: np.ndarray, v: np.ndarray) -> tuple:
        wide = w * (top + (1 - top) * np.sin(np.clip(v * 2.2, 0, 1) * math.pi / 2)) * (1 - .72 * np.clip((v - .45) / .55, 0, 1) ** 1.6)
        y = -h * v * (1 - point * np.abs(u) ** 1.3) + h * .10 * np.abs(u) ** 1.5 * (1 - v)
        return u * wide, y, bulge * (1 - np.abs(u) ** 2.0) + ridge * np.clip(1 - np.abs(u) * 4, 0, 1) + flare * v ** 2
    return at


def column(g: Geo, rings: list, colour: np.ndarray, p: float = 2.3, seg: int = 28, sub: int = 4, foot: np.ndarray | None = None, paint: Callable | None = None) -> None:
    """Upright form. rings: (height, half width, half depth, middle x, middle z) from the top down. paint(points) may give the colours."""
    seg, sub = cut(seg, 8), cut(sub, 2)
    s = spline([(*r, *(0, 0)[:5 - len(r)]) if len(r) < 5 else r for r in rings], sub)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    x, z = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (2 / p), np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / p)
    v = np.vstack([np.stack([cx + x * max(rx, .001), np.full(seg, y), cz + z * max(rz, .001)], -1) for y, rx, rz, cx, cz in s])
    t = np.repeat(np.linspace(0, 1, len(s)), seg)[:, None]
    f = [[i * seg + j, (i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg] for i in range(len(s) - 1) for j in range(seg)]
    f += [list(range(seg)), [(len(s) - 1) * seg + j for j in range(seg)][::-1]]
    g.add(v, f, paint(v) if paint else mix(colour, colour if foot is None else foot, t), True)


def hoop(g: Geo, y: float, rx: float, rz: float, r: float, colour: np.ndarray = GOLD, at: tuple = (0, 0), p: float = 2.3) -> None:
    """Band around an upright form."""
    n = cut(28, 12) + 1
    a = np.linspace(0, math.tau, n)
    x, z = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (2 / p), np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / p)
    sweep(g, np.stack([at[0] + x * rx, np.full(n, y), at[1] + z * rz], -1), np.full(n, r), colour, 1, 6)


def spike(g: Geo, root: tuple, tip: tuple, r: float, colour: np.ndarray, end: np.ndarray | None = None, bow: tuple = (0, 0, 0), seg: int = 8, sub: int = 3) -> None:
    """Horn, claw, thorn or lock of hair. bow: how far its middle leans to a side."""
    root, tip = np.asarray(root, float), np.asarray(tip, float)
    a, b = np.asarray(colour), np.asarray(colour if end is None else end)
    mid = (root + tip) / 2 + np.asarray(bow, float)
    sweep(g, [root, (root + mid) / 2 + np.asarray(bow, float) * .25, mid, tip], (r, r * .92, r * .66, .001), a, sub, seg, lambda t, ring: np.tile(mix(a, b, t ** 1.4), (len(ring), 1)))
