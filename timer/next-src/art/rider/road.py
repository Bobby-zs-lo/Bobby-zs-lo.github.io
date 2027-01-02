"""The road through time: a stone for every fifth part of a second, a star on every fifth stone, golden gates like clock faces, and the round
stone at the end. Tones of stone and light are mixed in the scene, because every age has its own."""
from __future__ import annotations

import math

import numpy as np
from rider.stock import GOLD, Stock, mix, pole, quads, slab
from shapes import Geo, sweep

STEP, WIDE = 1.72, 4.4
WHITE = np.ones(3)
# Surfaces of the road, in uv.x: gold, stone in the colour of the age, light in the colour of the age.
SURFACES = {'gold': (118, 0), 'road': (64, 1), 'edge': (255, 2)}


def _flat(k: Stock, name: str, x: float, z: float, w: float, d: float, y: float, tone: np.ndarray = WHITE) -> None:
    """An inlay that lies in the stone."""
    quads(k[name], np.array([[[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]]]), tone)


def _circle(k: Stock, name: str, r: float, wide: float, y: float, tone: np.ndarray, seg: int = 24) -> None:
    a = np.linspace(0, math.tau, seg + 1)
    d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1)
    i, lift = np.arange(seg), np.array([0, y, 0])
    quads(k[name], np.stack([d[i] * (r + wide) + lift, d[i + 1] * (r + wide) + lift, d[i + 1] * (r - wide) + lift, d[i] * (r - wide) + lift], 1), tone)


def _star(k: Stock, r: float, inner: float, y: float, points: int = 8) -> None:
    for i in range(points):
        b = i * math.tau / points
        d, n = np.array([math.sin(b), 0, math.cos(b)]), np.array([math.cos(b), 0, -math.sin(b)])
        k['edge'].add([d * (r if i % 2 == 0 else r * .58) + [0, y, 0], n * inner + [0, y, 0], -n * inner + [0, y, 0]], [[0, 1, 2]], WHITE)


def stone(k: Stock, rank: int) -> None:
    """rank: 0 plain, 1 with a star."""
    w, l = WIDE / 2, STEP * .485
    k['road'].box((0, -.11, 0), (w * 2, .22, l * 2), WHITE, bevel=.035)
    for y, share, tone in ((-.40, .93, .7), (-.56, .74, .5)):
        slab(k['road'], (0, y, 0), (w * 2 * share, .18, l * 2 * (share - .02)), WHITE * tone, lid=False)
    for s in (-1, 1):
        slab(k['gold'], (s * (w - .10), .0, 0), (.08, .022, l * 2 - .06), GOLD)
        _flat(k, 'gold', s * (w - .25), 0, .026, l * 2 - .06, .004, GOLD)
        slab(k['gold'], (s * w, -.135, 0), (.03, .05, l * 2 - .04), GOLD)
        slab(k['edge'], (s * w * .935, -.235, 0), (.06, .040, l * 2 - .05), WHITE)
        for j in range(rank + 1):
            _flat(k, 'gold', 0, s * (l - .07 - .07 * j), w * 2 - .56, .022, .004, GOLD)
    if rank:
        _circle(k, 'gold', .67, .018, .005, GOLD, 28); _circle(k, 'gold', .58, .008, .005, GOLD, 28)
        _star(k, .55, .075, .008)
    else:
        _circle(k, 'gold', .20, .011, .005, GOLD, 14)


def gate(k: Stock, r: float = 3.7) -> None:
    """A great ring like the face of a clock, without hands. He rides through it as an age ends."""
    a = np.linspace(0, math.tau, 61)
    ring = lambda q, z: np.stack([np.sin(a) * q, np.cos(a) * q, np.full(61, z)], -1)
    sweep(k['gold'], ring(r, 0), np.full(61, .17), GOLD, 1, 8)
    sweep(k['gold'], ring(r * .86, 0), np.full(61, .07), GOLD, 1, 5)
    sweep(k['edge'], ring(r * .93, 0), np.full(61, .040), WHITE, 1, 4)
    for i in range(12):
        b = i * math.tau / 12
        d, n = np.array([math.sin(b), math.cos(b), 0]), np.array([math.cos(b), -math.sin(b), 0])
        k['gold'].tube(d * r * .84, d * r * 1.02, .07, .10, GOLD, 6)
        pole(k['gold'], tuple(d * r), tuple(d * r * (1.26 if i % 3 == 0 else 1.12)), .13, .004, mix(GOLD, 1, .3), 6)
        if i % 3 == 0:
            for s in (-1, 1):
                q = np.array([d * r * 1.07, d * r + n * .20, d * r * .93, d * r - n * .20]) + [0, 0, .2 * s]
                quads(k['edge'], np.array([q[::-s]]), WHITE)


def face(k: Stock, r: float = 3.5) -> None:
    """The stone at the end of the road: a clock that lies on its back."""
    a = np.linspace(0, math.tau, 49)
    for y0, y1, q0, q1, tone in ((-.24, 0, r, r, 1), (-.46, -.24, r * .84, r * .94, .7), (-.66, -.46, r * .60, r * .80, .5)):
        p = np.stack([np.stack([np.sin(a) * q, np.full(49, y), np.cos(a) * q], -1) for q, y in ((q0, y0), (q1, y1))])
        i = np.arange(48)
        quads(k['road'], np.stack([p[0, i], p[0, i + 1], p[1, i + 1], p[1, i]], 1), WHITE * tone)
    k['road'].add(np.stack([np.sin(a[:-1]) * r, 0 * a[:-1], np.cos(a[:-1]) * r], -1), [list(range(48))], WHITE)
    for q, w in ((r * .965, .05), (r * .70, .03), (r * .30, .03)):
        _circle(k, 'gold', q, w, .006, GOLD, 48)
    _circle(k, 'edge', r * .90, .035, .008, WHITE, 48)
    for i in range(60):
        b = i * math.tau / 60
        d, n = np.array([math.sin(b), 0, math.cos(b)]), np.array([math.cos(b), 0, -math.sin(b)])
        big = i % 5 == 0
        q0, q1, w = (r * .74, r * .87, .055 if i % 15 else .10) if big else (r * .83, r * .87, .014)
        up = np.array([0, .007, 0])
        quads(k['gold'], np.array([[d * q1 - n * w + up, d * q1 + n * w + up, d * q0 + n * w + up, d * q0 - n * w + up]])[:, ::-1], GOLD)
    _star(k, r * .62, .30, .009, 16)


def told(k: Stock) -> tuple:
    """One mesh; uv.x says which of the three surfaces a point belongs to."""
    out, tris, n = [], [], 0
    for s, g in k.items():
        pos, nrm, col, tri = g.arrays() if isinstance(g, Geo) else g
        code, which = SURFACES[s]
        out.append((pos, nrm, np.hstack([np.clip(col[:, :3], 0, 1), np.full((len(pos), 1), code / 255)]), np.stack([np.full(len(pos), which / 4), 0 * pos[:, 0]], -1))); tris.append(tri + n); n += len(pos)
    return (*(np.vstack([r[i] for r in out]) for i in range(3)), np.vstack(tris), np.vstack([r[3] for r in out]))


PARTS = {'stone': lambda k: stone(k, 0), 'starstone': lambda k: stone(k, 1), 'gate': gate, 'face': face}
