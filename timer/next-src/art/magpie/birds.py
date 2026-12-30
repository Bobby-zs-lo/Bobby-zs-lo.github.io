"""Magpies as silk lanterns: coloured shoulders, fans of white feathers, long tails. They face right, about 3.4 long.

The wings stand upright in the file. Their second coordinates say how far out along the wing a point lies (below 0: on the far wing) and how far above it. scene/flock.ts turns them."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from shapes import detail
from silk import Silk, dye, oval, pillow, wire

COATS = {'blue': ('#1746c8', '#6ac8ff', '#0c2a8a'), 'violet': ('#6a22c8', '#dc8aff', '#3c1080'), 'teal': ('#0a7c9a', '#7affe0', '#0a4470'), 'rose': ('#d02a86', '#ffa8cc', '#7a1060')}
ROOT, FEATHERS = (.14, .10), 7


def feather(o: Silk, angle: float, length: float, width: float, z: float) -> None:
    """One long white feather. Only its upper side and tip carry a wire."""
    c, s = math.cos(angle), math.sin(angle)
    u = np.array([.10, .45, .78, .95, 1.0, .95, .78, .45, .10])
    v = np.array([.35, .85, 1.0, .62, 0, -.62, -1.0, -.85, -.35]) * width
    line = np.column_stack([ROOT[0] + u * length * c - v * s, ROOT[1] + u * length * s + v * c])
    mid = np.column_stack([ROOT[0] + np.array([.45, .82]) * length * c, ROOT[1] + np.array([.45, .82]) * length * s])
    p = np.vstack([line, mid])
    white, root = hx('#ffffff'), hx('#ffdf9c')
    k = np.append(u, [.45, .82])[:, None]
    shade = np.append(np.full(9, .80), [1.0, 1.0])[:, None]
    col = np.clip((root + (white - root) * np.clip(k * 1.5, 0, 1)) * shade, 0, 1)
    faces = [[0, 9, 1], [1, 9, 10], [1, 10, 2], [2, 10, 3], [3, 10, 4], [4, 10, 5], [5, 10, 6], [6, 10, 7], [7, 10, 9], [7, 9, 8], [8, 9, 0]]
    o.sheet(np.column_stack([p, np.append(np.full(9, z), [z + .05, z + .05])]), [f[::-1] for f in faces], col)
    wire(o, np.column_stack([line[1:7], np.full(6, z + .015)]), .014)


def wing(coat: tuple, angle: float, spread: float, length: float) -> Silk:
    """A fan of white feathers under a coloured shoulder with a dark, scalloped edge. Flat, at z 0."""
    o = Silk()
    for i in range(FEATHERS):
        q = i / (FEATHERS - 1)
        feather(o, angle + (q - .30) * spread, length * (1.62 - .62 * q ** 1.3), .165, .015 * (FEATHERS - i))
    fan = lambda r, a: (ROOT[0] + r * math.cos(a), ROOT[1] + r * math.sin(a))
    tip = [fan(length * (.98 - .34 * i / 4), angle + (i / 4 - .34) * spread * 1.05) for i in range(5)]
    near, back = [fan(.30, angle - .62 * spread)], [fan(.34, angle + .95 * spread), fan(-.10, angle)]
    c, s = math.cos(angle), math.sin(angle)
    base = ROOT[0] * c + ROOT[1] * s
    grown = [(ROOT[0] + (x - ROOT[0]) * 1.12, ROOT[1] + (y - ROOT[1]) * 1.12) for x, y in near + tip]
    with detail(.6):
        pillow(o, grown + back, dye(coat[2], bulbs=.1, core=0), .02, .12, wires=.012)
        ribs = [[fan(.2, b), fan(length * .8, b)] for b in (angle - .15 * spread, angle + .10 * spread, angle + .38 * spread)]
        pillow(o, near + tip + back, dye(coat[0], coat[1], (c, s), (base + .1, base + length), coat[2], .5), .12, .15, ribs, wires=.012)
    return o


def hinged(flat: Silk, side: int) -> Silk:
    """Tells every point how far out on the wing it lies and how far above it."""
    for v, w in zip(flat.v, flat.way):
        w[:] = np.column_stack([np.maximum(v[:, 1] - ROOT[1], .01) * side, v[:, 2]])
    return flat


def body(coat: tuple) -> Silk:
    o = Silk()
    for i, (dy, ln) in enumerate(((-.10, 1.75), (.06, 1.95), (-.02, 2.15))):                   # long tail
        pts = [(-.55, .02), (-1.1, .10 + dy * .5), (-ln, -.12 + dy * 1.6), (-ln - .08, -.24 + dy * 1.6), (-1.1, -.16 + dy * .5), (-.55, -.16)]
        pillow(o, pts, dye(coat[1], coat[0], (-1, 0), (.5, 2.0), coat[2], .4), .07, -.10 + .05 * i, [[(-.7, -.07), (-ln + .1, -.18 + dy * 1.6)]], wires=.012, sub=3)
    pillow(o, [(.95, .52), (.60, .42), (.10, .30), (-.45, .14), (-.85, -.04), (-.50, -.28), (.05, -.42), (.55, -.34), (.88, -.06), (1.10, .10)], dye('#ffdf9c', '#ffffff', (0, 1), (-.4, .3), '#e0a060', .3), .30, 0, [[(-.4, -.18), (.1, -.24), (.6, -.12)]], wires=.013, sub=3)
    pillow(o, [(.95, .52), (.60, .44), (.10, .32), (-.45, .16), (-.88, -.02), (-.40, -.08), (.12, .02), (.55, .04), (.78, .12)], dye(coat[0], coat[1], (1, .2), (-.8, .9), coat[2], .4), .20, .16, wires=.012, sub=3)
    pillow(o, [(1.18, .44, 1), (1.62, .30, 1), (1.16, .22, 1)], dye('#ff7a2a', '#ffd060', (1, 0), (1.1, 1.6)), .08, .10, [[(1.18, .32), (1.55, .30)]], wires=.012)
    pillow(o, oval(.93, .34, .34, .31, 0, 9), dye(coat[0], coat[1], (.3, 1), (0, .9), coat[2], .45), .26, .20, wires=.013, sub=3)
    pillow(o, oval(1.06, .24, .11, .085, 0, 6), dye('#ff8aa8', '#ffd0dc'), .05, .44, wires=0, sub=2)
    o.ball((1.03, .41, .47), (.055, .068, .03), hx('#160a24'), 8, 5)
    o.ball((1.05, .435, .495), (.022, .026, .012), hx('#ffffff'), 5, 4)
    return o


def magpie(coat: str) -> Silk:
    c = COATS[coat]
    with detail(.8):
        o = Silk().put(hinged(wing(c, 1.42, .82, .95), -1))
        o.put(body(c))
        return o.put(hinged(wing(c, 1.72, .92, 1.02), 1))


def petal() -> Silk:
    """One small petal for the shower at the end."""
    return pillow(Silk(), [(0, -.5, 1), (.30, -.05), (.20, .42), (0, .34), (-.20, .42), (-.30, -.05)], dye('#ff5a9a', '#ffe0ee', (0, 1), (-.5, .4)), .10, wires=.02, sub=2)


def models() -> dict[str, Silk]:
    return {f'magpie-{coat}': magpie(coat) for coat in COATS} | {'petal': petal()}
