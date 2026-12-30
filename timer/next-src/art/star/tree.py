"""The tree beside the keeper. One skeleton for its whole life, stored as lines: the scene gives them their thickness, so the tree can grow."""
from __future__ import annotations

import math

import numpy as np
from kit import unit
from shapes import Geo

POINTS = 5                                  # of every branch


class Skeleton:
    """All branches of the grown tree: (points, thickness at start and end, how often it has divided)."""

    def __init__(self) -> None:
        self.rng, self.branches = np.random.default_rng(23), []
        trunk = np.array([(0, 0, 0), (.10, .55, .02), (-.10, 1.20, .06), (.08, 1.95, -.04), (.02, 2.45, 0)])
        self.branches.append((trunk, .36, .235, 0))
        for way, long, thick in (((-.24, 1.0, .05), 1.60, .170), ((.42, 1.0, -.20), 1.80, .165), ((.05, 1.0, .45), 1.45, .125), ((.95, .45, .20), 1.55, .120)):
            self.grow(trunk[-1] - [0, .08, 0], unit(np.array(way)), long, thick, 1)
        self.grow(trunk[3], unit(np.array([-.95, .50, .30])), .80, .075, 3)

    def grow(self, root: np.ndarray, way: np.ndarray, long: float, thick: float, depth: int) -> None:
        r = self.rng
        pts, d = [root], way
        for _ in range(POINTS - 1):
            d = unit(d + r.normal(0, .19, 3) + np.array([0, .10 if depth < 3 else -.05, 0]))
            pts.append(pts[-1] + d * long / 4)
        self.branches.append((np.array(pts), thick, thick * .60, depth))
        if depth == 6:
            return
        for k in range(3 if depth < 4 else 2):
            spread = unit(np.cross(d, r.normal(0, 1, 3)))
            at = pts[-1] if k < 2 else pts[2 + int(r.integers(0, 2))]
            self.grow(at, unit(d * r.uniform(.75, 1.2) + spread * r.uniform(.55, .95) + np.array([0, .12, 0])), long * r.uniform(.60, .76), thick * (.62 if k < 2 else .45), depth + 1)


def roots() -> list[tuple]:
    rng, out = np.random.default_rng(3), []
    for i in range(9):
        a, long = i * math.tau / 9 + rng.uniform(-.2, .2), rng.uniform(.65, 1.15)
        d = np.array([math.sin(a), 0, math.cos(a)])
        s = np.array([d[2], 0, -d[0]]) * rng.uniform(-.2, .2)
        out.append((np.array([[0, .55, 0] + d * .06, d * .20 + [0, .30, 0], d * .34 + [0, .13, 0], d * .30 + d * long * .5 + s + [0, .05, 0], d * .30 + d * long + s * 2 + [0, -.06, 0]]), .17, .03, 0))
    return out


def lines() -> tuple:
    """Every five points are one branch; second numbers: thickness there, and how often it has divided."""
    branches = Skeleton().branches + roots()
    pos = np.vstack([pts for pts, *_ in branches])
    uv = np.vstack([np.stack([np.linspace(a, b, POINTS), np.full(POINTS, float(depth))], -1) for _, a, b, depth in branches])
    first = np.arange(len(branches)) * POINTS
    return pos, np.zeros_like(pos), np.zeros((len(pos), 4)), np.stack([first, first + 1, first + 2], -1), uv


def leaf() -> Geo:
    """A pointed leaf folded along its middle."""
    side = ((.30, .10, .08), (.47, .16, .40), (.27, .08, .86))
    v = np.array([(0, 0, -.2), *side, (0, -.04, 1.30), *((-x, y, z) for x, y, z in reversed(side)), (0, 0, .42)])
    shade = np.array([.62, .92, 1, 1, .92, .90, .90, .84, .72])[:, None] * np.ones(3)
    return Geo().add(v, [[i, (i + 1) % 8, 8] for i in range(8)], shade)


def blossom() -> Geo:
    """Five petals, darker in the heart."""
    g = Geo()
    for k in range(5):
        a = k * math.tau / 5
        out = lambda b, r, y, a=a: np.array([math.sin(a + b) * r, y, math.cos(a + b) * r])
        g.add(np.array([[0, 0, 0], out(-.46, .74, .16), out(0, 1.0, .26), out(.46, .74, .16)]), [[0, 1, 2, 3]], np.array([(.62, .62, .62), (1, 1, 1), (1, 1, 1), (1, 1, 1)]), True)
    return g
