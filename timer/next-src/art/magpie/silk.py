"""Lanterns of silk over dark wire, as at a lantern festival: every shape is a puffed outline that glows from within.

x right, y up, z to us. Drawn for phones: a wire is a flat ribbon, and silk has its points where its colour changes, near the rim.
Every point also keeps a `way`: where it goes in a second pose, or what else the scene must know about it. It becomes the second coordinates of the model."""
from __future__ import annotations

import math
from collections.abc import Callable, Sequence

import geo
import numpy as np
from geo import hx, mix, noise2, rot_y, tilt_x, tilt_z
from mathutils.geometry import delaunay_2d_cdt
from numpy.typing import ArrayLike
from shapes import Geo, cut, spline, sweep

Points = Sequence[tuple]                    # (x, y) or (x, y, 1) for a sharp corner
Paint = Callable[[np.ndarray, np.ndarray, np.ndarray], np.ndarray]
WIRE = hx('#241034')
RICH = 1.28                                 # silk colours are pushed this far away from grey
THICK = 1.0
RIM = (.09, .30)                            # rows of points inside the edge, as shares of the depth


class Silk(Geo):
    """Glowing silk and its wires in one shape. `code` goes to the fourth colour channel of everything that is added."""

    def __init__(self) -> None:
        super().__init__()
        self.way: list[np.ndarray] = []
        self.code: float | Callable[[np.ndarray], np.ndarray] = 1.0
        self.ink = WIRE

    def sheet(self, verts: ArrayLike, faces: list, color: ArrayLike, way: np.ndarray | None = None) -> Silk:
        """Adds an open piece as it is, with soft shading."""
        verts, color = np.asarray(verts, float), np.atleast_2d(np.asarray(color, float))
        code = self.code(verts) if callable(self.code) else np.full(len(verts), self.code)
        geo.Geo.add(self, verts, faces, np.column_stack([np.broadcast_to(color[:, :3], (len(verts), 3)), code]), True)
        self.way.append(np.zeros((len(verts), 2)) if way is None else way)
        return self

    def add(self, verts: ArrayLike, faces: list, color: ArrayLike, smooth: bool = False) -> Silk:
        """For balls and tubes of the shared kit."""
        verts, color = np.asarray(verts, float), np.atleast_2d(np.asarray(color, float))
        code = self.code(verts) if callable(self.code) else np.full(len(verts), self.code)
        super().add(verts, faces, np.column_stack([np.broadcast_to(color[:, :3], (len(verts), 3)), code]), smooth)
        self.way.append(np.zeros((len(verts), 2)))
        return self

    def put(self, other: Silk, at: tuple = (0, 0, 0), turn: float = 0.0, scale: float = 1.0, flip: bool = False, yaw: float = 0.0, pitch: float = 0.0) -> Silk:
        """Places a copy. turn: in the picture, against the clock. flip: mirrored left to right."""
        for v, c, w in zip(other.v, other.c, other.way):
            q = v * [-1, 1, 1] if flip else v
            self.v.append(rot_y(tilt_x(tilt_z(q * scale, turn), pitch), yaw) + np.asarray(at, float))
            self.c.append(c); self.way.append(w * scale)
        self.f += [[i + self.n for i in (f[::-1] if flip else f)] for f in other.f]
        self.smooth += other.smooth
        self.n += other.n
        return self

    def mesh(self) -> tuple:
        """Positions, normals, colours and triangles, and the ways as second coordinates."""
        pos, nrm, col, tri = self.arrays()
        flat = [i for f, s in zip(self.f, self.smooth) if not s for k in range(1, len(f) - 1) for i in (f[0], f[k], f[k + 1])]
        way = np.vstack(self.way)
        return pos, nrm, col, tri, np.vstack([way, way[flat]]) if flat else way


# ── outlines ─────────────────────────────────────────────────────────────────
def outline(points: Points, sub: int = 5) -> np.ndarray:
    """Smooth closed curve through points. A third value marks a sharp corner."""
    sub = cut(sub, 2)
    xy = np.array([p[:2] for p in points], float)
    corners = [i for i, p in enumerate(points) if len(p) > 2]
    n = len(xy)
    if not corners:
        q = np.vstack([xy[-1], xy, xy[:2]])
        t = np.linspace(0, 1, sub, endpoint=False)[:, None]
        return np.vstack([.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(q[:-3], q[1:-2], q[2:-1], q[3:])])
    parts = []
    for a, b in zip(corners, corners[1:] + [corners[0] + n]):
        parts.append(spline([xy[i % n] for i in range(a, b + 1)], sub if b - a > 1 else 2)[:-1])
    return np.vstack(parts)


def signed_area(line: np.ndarray) -> float:
    after = np.roll(line, -1, 0)
    return float(np.sum(line[:, 0] * after[:, 1] - after[:, 0] * line[:, 1])) / 2


def away(p: np.ndarray, edge: np.ndarray) -> np.ndarray:
    """Distance from points to a closed curve."""
    a, ab = edge, np.roll(edge, -1, 0) - edge
    w = p[:, None] - a[None]
    t = np.clip((w * ab).sum(2) / ((ab * ab).sum(1) + 1e-12), 0, 1)
    return np.hypot(*np.moveaxis(w - t[..., None] * ab, 2, 0)).min(1)


def inside(p: np.ndarray, edge: np.ndarray) -> np.ndarray:
    a, b = edge, np.roll(edge, -1, 0)
    x, y = p[:, :1], p[:, 1:]
    crossed = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / (b[:, 1] - a[:, 1] + 1e-15) + a[:, 0])
    return crossed.sum(1) % 2 == 1


def carried(p: np.ndarray, line: np.ndarray, moved: np.ndarray) -> np.ndarray:
    """Where points inside a curve go when the curve is bent into another one (mean value coordinates)."""
    if not len(p):
        return p
    s = line[None] - p[:, None]
    r = np.maximum(np.hypot(s[..., 0], s[..., 1]), 1e-9)
    q, rq = np.roll(s, -1, 1), np.roll(r, -1, 1)
    half = np.tan(np.arctan2(s[..., 0] * q[..., 1] - s[..., 1] * q[..., 0], (s * q).sum(2)) / 2)
    w = (half + np.roll(half, 1, 1)) / r
    out = (w / w.sum(1, keepdims=True)) @ moved
    on = r.min(1) < 1e-5
    out[on] = moved[r[on].argmin(1)]
    return out


# ── colours ──────────────────────────────────────────────────────────────────
def rich(c: np.ndarray, most: float = 1.0) -> np.ndarray:
    grey = (c @ np.array([.30, .59, .11]))[:, None]
    return np.clip(grey + (c - grey) * RICH, 0, most)


def dye(low: str, high: str | None = None, way: tuple = (0, 1), span: tuple = (0, 1), rim: str | None = None, bulbs: float = .35, seed: int = 0, core: float = .20) -> Paint:
    """Colours of one piece of silk: a blend along a direction, a deeper rim and warm spots where the bulbs sit."""
    a, b, r = hx(low), hx(high or low), hx(rim or low)

    def paint(x: np.ndarray, y: np.ndarray, t: np.ndarray) -> np.ndarray:
        k = np.clip((x * way[0] + y * way[1] - span[0]) / (span[1] - span[0]), 0, 1)
        c = mix(a, b, (k * k * (3 - 2 * k))[:, None])
        c = mix(mix(r, c, .35) * .62, c, np.clip(t * 1.5, 0, 1)[:, None])
        spot = noise2(x * .85 + 11 * seed, y * .85 + 5 * seed, seed)
        c = c * (1 - bulbs * .45 + bulbs * 1.6 * spot * np.clip(t * 1.4, 0, 1))[:, None]
        return rich(mix(c, [1, .97, .88], (core * np.clip(t - .35, 0, 1) * (.35 + spot))[:, None]))
    return paint


# ── pieces ───────────────────────────────────────────────────────────────────
def wire(out: Silk, line: np.ndarray, width: ArrayLike, color: np.ndarray | None = None, way: np.ndarray | None = None) -> Silk:
    """Flat dark line that faces us. line: points in space. A closed line ends where it begins."""
    line = np.asarray(line, float)
    if len(line) < 2:
        return out
    closed = np.allclose(line[0], line[-1])
    d = np.gradient(line[:, :2], axis=0)
    if closed:
        d[0] = d[-1] = line[1, :2] - line[-2, :2]
    side = np.column_stack([-d[:, 1], d[:, 0]]) / np.maximum(np.hypot(*d.T), 1e-9)[:, None] * (np.broadcast_to(width, len(line)) * THICK)[:, None]
    m = len(line)
    rows = np.vstack([np.column_stack([line[:, :2] - side, line[:, 2]]), np.column_stack([line[:, :2] + side, line[:, 2]])])
    return out.sheet(rows, [[i, i + 1, m + i + 1, m + i] for i in range(m - 1)], out.ink if color is None else color, None if way is None else np.vstack([way, way]))


def _points_in(line: np.ndarray, grain: float | None) -> np.ndarray:
    """Points inside an outline: two rows along the rim, and a loose grid in the middle."""
    lo, hi = line.min(0), line.max(0)
    step = (grain or max(math.sqrt(signed_area(line)) / 5.5, .03)) / cut(100, 1) * 100
    gx, gy = np.meshgrid(np.arange(lo[0] + step / 2, hi[0], step), np.arange(lo[1] + step / 2, hi[1], step * .87))
    gx = gx + (np.arange(gx.shape[0]) % 2)[:, None] * step / 2
    p = np.stack([gx.ravel(), gy.ravel()], -1)
    p = p[inside(p, line)] if len(p) else p
    d = away(p, line) if len(p) else np.zeros(0)
    reach = max(float(d.max()) if len(d) else 0, math.sqrt(signed_area(line)) * .18)
    way = np.roll(line, -1, 0) - np.roll(line, 1, 0)
    inward = np.column_stack([-way[:, 1], way[:, 0]]) / np.maximum(np.hypot(*way.T), 1e-9)[:, None]
    rows = []
    for k, share in enumerate(RIM):
        q = (line + inward * reach * share)[:: 1 if k == 0 else 2]
        q = q[inside(q, line)]
        rows.append(q[away(q, line) > reach * share * .8] if len(q) else q)
    keep = d > max(reach * RIM[1] * 1.35, step * .30)
    return np.vstack([*rows, p[keep]])


def course(points: Sequence) -> np.ndarray:
    """The points of a seam."""
    return spline(np.array(points, float), cut(4, 2)) if len(points) > 2 else np.linspace(points[0], points[1], cut(4, 3))


def pillow(out: Silk, points: Points, paint: Paint, puff: float = .22, z: float = 0.0, seams: Sequence = (), wires: float = .016, soft: float | None = None, grain: float | None = None, sub: int = 5, to: Points | None = None, seams_to: Sequence | None = None) -> Silk:
    """One piece of silk stretched over an outline. seams: wires across it, as lists of points. to, seams_to: the same in the second pose."""
    line, goal = outline(points, sub), outline(to, sub) if to is not None else None
    if signed_area(line) < 0:
        line, goal = line[::-1], None if goal is None else goal[::-1]
    p, n = _points_in(line, grain), len(line)
    v, _, f, *_ = delaunay_2d_cdt([tuple(q) for q in np.vstack([line, p])], [], [list(range(n))], 1, 1e-7)
    v = np.array([tuple(q) for q in v])
    deep = away(p, line).max() if len(p) else .01
    reach = max(min(deep, soft or 1e9), 1e-4)

    def lift(q: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        t = np.clip(away(q, line) / reach, 0, 1)
        return t, z + puff * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1))
    moved = (lambda q: None) if goal is None else (lambda q: carried(q, line, goal) - q)
    t, h = lift(v)
    out.sheet(np.column_stack([v, h]), [list(q) for q in f], paint(v[:, 0], v[:, 1], t), moved(v))
    if not wires:
        return out
    ring = np.vstack([line, line[:1]])
    wire(out, np.column_stack([ring, np.full(n + 1, z + .012)]), wires * 1.25, way=moved(ring))
    for k, s in enumerate(seams):
        q = course(s)
        within = inside(q, line)
        if within.sum() < 2:
            continue
        way = None if goal is None else (course(seams_to[k]) if seams_to is not None else carried(q, line, goal))[within] - q[within]
        wire(out, np.column_stack([q[within], lift(q[within])[1] + .012]), wires * .75, way=way)
    return out


def band(out: Silk, points: Sequence, widths: Sequence, low: str, high: str, z: float = 0.0, wires: float = .013, twist: float = 0.0, seed: int = 0, sub: int = 6, to: Sequence | None = None, deep: float = .22) -> Silk:
    """Long silk ribbon. It narrows where it turns its edge to us."""
    sub = cut(sub, 2)
    p = spline(np.column_stack([np.array(points, float), widths]), sub)
    way = None if to is None else spline(np.array(to, float), sub) - p[:, :2]
    m = len(p)
    u = np.linspace(0, 1, m)
    d = np.gradient(p[:, :2], axis=0)
    side = np.stack([-d[:, 1], d[:, 0]], -1) / (np.linalg.norm(d, axis=1)[:, None] + 1e-9)
    w = p[:, 2] * (1 - twist * np.sin(u * 9 + seed) ** 8)
    high_z = z + deep * np.sin(u * 7 + seed)
    rows = [np.column_stack([p[:, :2] + side * (w * k)[:, None], high_z + .10 * (1 - k * k)]) for k in (-1, 0, 1)]
    c = mix(hx(low), hx(high), u[:, None])
    folds = .78 + .34 * np.sin(u * 17 + seed) ** 2
    cols = [np.clip(c * (folds * (1.12 - .42 * abs(k)))[:, None], 0, 1) for k in (-1, 0, 1)]
    out.sheet(np.vstack(rows), [[a * m + i, a * m + i + 1, (a + 1) * m + i + 1, (a + 1) * m + i] for a in range(2) for i in range(m - 1)], np.vstack(cols), None if way is None else np.vstack([way] * 3))
    for r in (rows[0], rows[-1]):
        wire(out, r + [0, 0, .012], wires, way=way)
    return out


def rod(out: Silk, points: Sequence, radii: Sequence, low: str, high: str, rings: int = 0, wires: float = .013, z: float = 0.0, sub: int = 6, seg: int = 9) -> Silk:
    """Round silk tube, for trunks, horns and loops of hair. rings: wires around it."""
    p = np.array([(*q, z) if len(q) == 2 else q for q in points], float)
    a, b = hx(low), hx(high)
    glow = lambda t, n: np.clip(mix(a, b, t) * (.55 + .60 * np.clip(n[:, 2], 0, 1))[:, None], 0, 1)
    sweep(out, p, radii, a, sub, seg, glow)
    s = spline(np.column_stack([p, radii]), cut(sub, 2))
    for i in np.linspace(0, len(s) - 1, rings + 2).astype(int)[1:-1] if rings else ():
        way = s[min(i + 1, len(s) - 1), :3] - s[max(i - 1, 0), :3]
        n = np.cross(way, [0, 0, 1]); n /= np.linalg.norm(n) + 1e-9
        t = np.cross([0, 0, 1.], n); q = np.linspace(-1, 1, 3)[:, None]
        half = wires * THICK
        ring = s[i, :3] + q * n * s[i, 3] * .98 + (1 - q * q) * np.array([0, 0, s[i, 3] * 1.03 + .01])
        out.sheet(np.vstack([ring - t * half, ring + t * half]), [[0, 1, 4, 3], [1, 2, 5, 4]], out.ink)
    return out


def line3(out: Silk, points: Sequence, widths: Sequence | float, z: float, colour: str, sub: int = 5) -> Silk:
    """Painted line: for eyes, lips, curls and needles."""
    q = np.array([(x, y) for x, y in points], float)
    w = np.broadcast_to(np.asarray(widths, float), len(q))
    s = spline(np.column_stack([q, w]), cut(sub, 1)) if len(q) > 2 else np.column_stack([q, w])
    return wire(out, np.column_stack([s[:, :2], np.full(len(s), z)]), np.maximum(s[:, 2], .001), hx(colour))


def swirl(out: Silk, x: float, y: float, r: float, z: float, way: int, colour: str, turns: float = 1.6) -> Silk:
    """Painted curl, as on old clouds and waves."""
    t = np.linspace(0, 1, cut(20, 10))
    a = way * t * turns * math.tau + (0 if way > 0 else math.pi)
    q = r * (1 - t) ** .8
    return wire(out, np.column_stack([x + q * np.cos(a), y + q * np.sin(a), np.full(len(t), z)]), .020 + .022 * r * np.sin(np.pi * np.clip(t + .1, 0, 1)), hx(colour))


def oval(x: float, y: float, rx: float, ry: float, turn: float = 0.0, n: int = 8) -> list[tuple[float, float]]:
    a = np.linspace(0, math.tau, n, endpoint=False)
    c, s = math.cos(turn), math.sin(turn)
    return [(x + rx * math.cos(q) * c - ry * math.sin(q) * s, y + rx * math.cos(q) * s + ry * math.sin(q) * c) for q in a]
