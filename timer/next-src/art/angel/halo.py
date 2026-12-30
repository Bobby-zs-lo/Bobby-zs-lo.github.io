"""The halo: a great ring of light behind the crystal. It carries 300 marks, one for every second of a five-minute timer, clockwise
from the top, and ten jewels. Second coordinates tell the scene which mark (from 1) and which jewel (from 1) a point belongs to."""
from __future__ import annotations

import math

import numpy as np
from bake import merged
from duel.kit import GOLD
from geo import hx
from models import Mesh, finished
from shapes import Geo

from .hard import IRON2, NAVY, WHITE

RADIUS, MARKS, JEWELS = 4.10, 300, 10
SECTION = [(-.30, .10), (-.22, .26), (.10, .26), (.20, .10), (.20, -.16), (-.30, -.16)]  # outline of the ring: outwards, to the front
FINISH = {'armor': 88, 'trim': 118, 'iron': 84, 'dark': 60, 'gem': 100}


def band(g: Geo, r: float, section: list, a0: float, a1: float, colour: np.ndarray, n: int) -> None:
    """Part of a ring with flat sides, from angle a0 to a1 (0 is at the top, clockwise)."""
    a, s = np.linspace(a0, a1, n), np.array(section, float)
    v = np.stack([np.sin(a)[:, None] * (r + s[None, :, 0]), np.cos(a)[:, None] * (r + s[None, :, 0]), np.broadcast_to(s[None, :, 1], (n, len(s)))], -1)
    m = len(s)
    f = [[i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j] for i in range(n - 1) for j in range(m)]
    f += [list(range(m))[::-1], [(n - 1) * m + j for j in range(m)]]
    g.add(v.reshape(-1, 3), f, colour)


def frame() -> dict[str, Geo]:
    """Everything that does not change."""
    k, tenth = {q: Geo() for q in ('armor', 'trim', 'iron')}, math.tau / JEWELS
    for i in range(JEWELS):
        a = i * tenth
        band(k['armor'], RADIUS, SECTION, a + .045, a + tenth - .045, WHITE, 18)
        band(k['trim'], RADIUS, [(.19, .14), (.27, .06), (.27, -.12), (.19, -.18)], a + .03, a + tenth - .03, GOLD, 18)
        band(k['iron'], RADIUS, [(-.27, .06), (-.27, .20), (.17, .06), (.17, -.12), (-.27, -.12)], a - .05, a + .05, IRON2, 4)
        way, aside = np.array([math.sin(a), math.cos(a), 0]), np.array([math.cos(a), -math.sin(a), 0])
        k['trim'].ball(way * RADIUS + [0, 0, .20], (.15, .15, .10), GOLD, 10, 6)
        for q in (-1, 1):                                                      # short rays beside each jewel
            k['trim'].tube(way * (RADIUS + .22) + aside * q * .10, way * (RADIUS + .62) + aside * q * .10, .035, .004, GOLD, 5)
    return k


def told(g: Geo, code: int, mark: int = 0, jewel: int = 0) -> tuple[Mesh, np.ndarray]:
    m = finished(g, code)
    return m, np.tile([float(mark), float(jewel)], (len(m[0]), 1))


def ring() -> Mesh:
    """The ring around the origin, facing +z."""
    parts, step = [told(g, FINISH[key]) for key, g in frame().items()], math.tau / MARKS
    for i in range(JEWELS):
        a = i * math.tau / JEWELS
        parts.append(told(Geo().ball((math.sin(a) * RADIUS, math.cos(a) * RADIUS, .27), (.095, .095, .06), NAVY, 12, 8), FINISH['gem'], jewel=i + 1))
    for i in range(MARKS):
        a, out, g = (i + .5) * step, .36 if i % 10 == 9 else .27, Geo()
        band(g, RADIUS - .34, [(-out + .06, -.03), (-out + .06, .07), (0, .07), (0, -.03)], a - step * .30, a + step * .30, hx('#2a3870') * .6, 2)
        parts.append(told(g, FINISH['dark'], mark=i + 1))
    return (*merged([m for m, _ in parts]), np.vstack([uv for _, uv in parts]))


def note(pair: bool) -> Geo:
    """A note as on paper, one high: single, or two tied together."""
    g, white, high = Geo(), np.ones(3), .46
    for x in (0, .30) if pair else (0,):
        up = .06 * (x > 0)
        g.ball((x, up, 0), (.092, .066, .05), white, 10, 6, tilt=(0, .42))
        g.tube((x + .078, .02, 0), (x + .078, high + up, 0), .013, .013, white, 5, False)
    if pair:
        return g.tube((.078, high, 0), (.378, high + .06, 0), .030, .030, white, 6)
    top = np.array([.078, high, 0])
    for a, b, r0, r1 in (((0, 0, 0), (.07, -.10, 0), .026, .024), ((.07, -.10, 0), (.13, -.17, 0), .024, .016), ((.13, -.17, 0), (.10, -.28, 0), .016, .003)):
        g.tube(top + a, top + b, r0, r1, white, 5)
    return g
