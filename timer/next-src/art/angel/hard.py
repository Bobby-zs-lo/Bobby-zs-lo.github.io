"""Hard armour for machines: plates cut from an outline, square limbs, and fine lines between panels. Front is +z."""
from __future__ import annotations

import math
from collections.abc import Sequence

import numpy as np
from duel.kit import GOLD, Kit, unit
from geo import hx, mix
from shapes import Geo

WHITE, GREY, NAVY, NAVY2 = hx('#f4f1ee'), hx('#8f97b4'), hx('#2b3a9a'), hx('#101640')
IRON, IRON2, AQUA, SONG = hx('#4a5570'), hx('#161c2e'), hx('#5cecff'), hx('#ffd27a')
Points = Sequence[tuple[float, float]]


def loft(g: Geo, rings: list, colours: list) -> None:
    """Flat sides through rings with the same number of corners, closed at both ends."""
    r = [np.asarray(q, float) for q in rings]
    n = len(r[0])
    v, c = np.vstack(r), np.vstack([np.tile(q, (n, 1)) for q in colours])
    f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(len(r) - 1) for j in range(n)]
    f += [list(range(n))[::-1], [(len(r) - 1) * n + j for j in range(n)]]
    a, b = r[0].mean(0), r[-1].mean(0)
    if np.cross(r[0][1] - r[0][0], b - a) @ (r[0][0] - a) < 0:                 # sides must look outwards
        f = [q[::-1] for q in f]
    g.add(v, f, c)


def grown(outline: np.ndarray, by: float) -> np.ndarray:
    """The outline moved outwards (or inwards) by the same width all around."""
    o = np.asarray(outline, float)
    before, after = o - np.roll(o, 1, 0), np.roll(o, -1, 0) - o
    turn = 1 if np.sum(o[:, 0] * np.roll(o[:, 1], -1) - np.roll(o[:, 0], -1) * o[:, 1]) > 0 else -1
    na, nb = (unit(np.stack([q[:, 1], -q[:, 0]], -1)) * turn for q in (before, after))
    m = unit(na + nb)
    return o + m * (by / np.maximum((m * na).sum(1), .45))[:, None]


def slab(k: Kit, key: str, outline: Points | np.ndarray, z: tuple[float, float], colour: np.ndarray, lean: tuple[float, float] = (0, 0), cut: float = .10, lines: Sequence[Points] = (), dark: np.ndarray | None = None, mirror: bool = False) -> None:
    """A plate cut from an outline in x and y, from z[0] to z[1], with a slanted rim. lean: how its front falls away sideways and upwards."""
    o = np.asarray(outline, float)
    if mirror:
        o = (o * [-1, 1])[::-1]
        lines, lean = [[(-x, y) for x, y in q] for q in lines], (-lean[0], lean[1])
    mid = o.mean(0)

    def front(q: np.ndarray) -> np.ndarray:
        return z[1] + (np.asarray(q, float) - mid) @ np.asarray(lean, float)

    low = GREY * colour / max(colour.max(), .2) * .6 if dark is None else dark
    inner = grown(o, -cut)
    loft(k[key], [np.column_stack([o, np.full(len(o), z[0])]), np.column_stack([o, front(o) - cut * .8]), np.column_stack([inner, front(inner)])], [low, colour, colour])
    for q in lines:
        for a, b in zip(q, q[1:], strict=False):
            groove(k, (*a, front(a)), (*b, front(b)))


def groove(k: Kit, a: tuple, b: tuple, wide: float = .015) -> None:
    """A fine dark line between two panels: a flat strip that lies on the plate."""
    p, q = np.asarray(a, float), np.asarray(b, float)
    side = unit(np.cross(q - p, [0, 0, 1])) * wide
    up = np.array([0, 0, .006])
    k['groove'].add(np.stack([p - side + up, q - side + up, q + side + up, p + side + up]), [[3, 2, 1, 0]], IRON2 * .5)
    k['groove'].face([0, 0, 1])


def armour(k: Kit, key: str, outline: Points | np.ndarray, z: tuple[float, float], colour: np.ndarray, edge: float = .042, **form: object) -> None:
    """A plate with a golden plate a little larger beneath it."""
    slab(k, 'trim', grown(np.asarray(outline, float), edge), (z[0], z[1] - .07), GOLD, **{q: w for q, w in form.items() if q in ('lean', 'mirror')}, cut=.05, dark=GOLD * .5)
    slab(k, key, outline, z, colour, **form)


def limb(k: Kit, key: str, rings: list, colour: np.ndarray, low: np.ndarray | None = None, corner: float = .34) -> None:
    """Square limb with cut corners along y. rings: (height, half width, half depth, middle x, middle z)."""
    out = []
    for r in rings:
        y, a, b, cx, cz = (*r, 0, 0)[:5]
        c = min(a, b) * corner
        out.append([(cx + x, y, cz + z) for x, z in ((a, -b + c), (a, b - c), (a - c, b), (-a + c, b), (-a, b - c), (-a, -b + c), (-a + c, -b), (a - c, -b))])
    loft(k[key], out, [mix(colour, colour * .55 if low is None else low, q) for q in np.linspace(0, 1, len(rings))])


def fin(k: Kit, key: str, root: tuple, tip: tuple, wide: float, thick: float, colour: np.ndarray, face: tuple = (0, 0, 1), end: np.ndarray | None = None) -> None:
    """A straight blade with a ridge."""
    root, tip = np.asarray(root, float), np.asarray(tip, float)
    way = unit(tip - root)
    f = np.asarray(face, float); f = unit(f - way * (f @ way))
    side, long, stops = np.cross(f, way), np.linalg.norm(tip - root), ((0, .55), (.10, 1), (.55, .82), (.86, .42), (1, .02))
    rings = [[at + side * wide * w, at + f * thick * w, at - side * wide * w, at - f * thick * w] for at, w in ((root + way * long * t, w) for t, w in stops)]
    loft(k[key], rings, [mix(colour, colour if end is None else end, t) for t, _ in stops])


def disc(k: Kit, x: float, r: float) -> None:
    """Round joint at the origin, seen from the side."""
    k['iron'].tube((-x, 0, 0), (x, 0, 0), r, r, IRON, 12)
    for s in (-1, 1):
        k['trim'].tube((s * x, 0, 0), (s * (x + .035), 0, 0), r * .72, r * .62, GOLD, 12)
        k['gem'].tube((s * (x + .02), 0, 0), (s * (x + .05), 0, 0), r * .30, r * .26, AQUA, 8)


def circle(r: float, sides: int, turn: float = 0) -> np.ndarray:
    a = np.linspace(0, math.tau, sides, endpoint=False) + turn
    return np.stack([np.sin(a) * r, np.cos(a) * r], -1)
