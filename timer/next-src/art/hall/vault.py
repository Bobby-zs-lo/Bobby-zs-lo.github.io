"""The painted vault: ribs that fan out from every bundle of columns, golden stars where they meet, and the round opening in the crown."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from mesh import DEEP, GILT, INDIGO, PALE, Build, unit
from plan import BAYS, CROWN, CROWN_RADIUS, RADIUS, RECESS, RIBS, STEP

START = RADIUS / math.cos(STEP / 2) - .55             # where the main ribs leave the columns, from the middle of the hall


def point(s: float | np.ndarray, t: float | np.ndarray) -> np.ndarray:
    """A place on the vault. s: from column to column, -1 to 1; t: from the wall to the crown, 0 to 1."""
    s, t = np.broadcast_arrays(np.asarray(s, float), np.asarray(t, float))
    a = t * math.pi / 2
    wall = np.where(np.abs(s) > .86, START, (RADIUS + RECESS - .02) / np.cos(s * STEP / 2))
    far = START - (START - CROWN_RADIUS) * np.sin(a) ** 2.15 + (wall - START) * np.clip(1 - t * 5, 0, 1) ** 1.4
    lift = 5.6 * (1 - np.abs(s) ** 1.7) * (1 - np.sin(a)) ** 1.15                # over the windows it begins higher
    return np.stack([far * np.sin(s * STEP / 2), RIBS + (CROWN - RIBS) * np.sin(a) + lift, -far * np.cos(s * STEP / 2)], -1)


def ribs(b: Build, s: np.ndarray, t: np.ndarray, thick: float, kind: str = 'gold') -> None:
    line = point(s, t)
    towards = unit(np.array([0, 14.0, 0]) - line)
    b.rod(line + towards * thick * .7, thick, GILT if kind == 'gold' else PALE, kind, 7)


def star(b: Build, at: np.ndarray, size: float) -> None:
    """A golden star with eight points hangs under a crossing."""
    down = unit(np.array([0, 10.0, 0]) - at)
    side = unit(np.cross(down, [0, 1, 0]) if abs(down[1]) < .98 else np.array([1.0, 0, 0]))
    up, a = np.cross(side, down), np.linspace(0, math.tau, 33)
    r = size * (.42 + .58 * np.abs(np.cos(a * 2)) ** 3)
    ring = at + down * .16 + (np.sin(a)[:, None] * side + np.cos(a)[:, None] * up) * r[:, None]
    tip = np.broadcast_to(at + down * (.16 + size * .42), ring.shape)
    b.sheet(np.stack([ring, tip], 1), GILT, 'gold', look=(0, 10, 0))


def bay(b: Build) -> None:
    s, t = np.meshgrid(np.linspace(-1, 1, 21), np.linspace(0, 1, 30), indexing='ij')
    b.sheet(point(s, t), np.ones(3), 'vault', uv=np.stack([s * .5 + .5, t], -1), look=(0, 14, 0))
    line = np.linspace(0, 1, 26)
    ribs(b, np.full(26, 1.0), line, .17)                                          # the rib to the left belongs to the neighbour
    ribs(b, np.full(20, 0.0), np.linspace(.02, 1, 20), .085)
    for side in (-1, 1):
        k = np.linspace(0, 1, 18)
        ribs(b, side * (1 - k), .02 + .40 * k, .10)
        ribs(b, side * k, .42 + .30 * k, .085)
    edge = np.linspace(-.93, .93, 25)
    ribs(b, edge, np.full(25, .004), .10)
    for at, size in ((.42, .95), (.72, .55)):
        star(b, point(0, at), size)
    star(b, point(1.0, .72), .80)


def crown(b: Build) -> None:
    """The opening: a ring of gold, a drum with little windows, and a star-shaped lattice before the sky."""
    a = np.linspace(0, math.tau, 73)
    circle = lambda r, y: np.stack([r * np.sin(a), np.full(73, y), r * np.cos(a)], -1)
    for r, y, thick in ((CROWN_RADIUS + .10, CROWN - .10, .26), (CROWN_RADIUS + .52, CROWN - .30, .10), (CROWN_RADIUS - .12, CROWN + .55, .10), (CROWN_RADIUS - .12, CROWN + 2.9, .14)):
        b.rod(circle(r, y)[:-1], thick, around=8, closed=True)
    b.sheet(np.stack([circle(CROWN_RADIUS, y) for y in np.linspace(CROWN, CROWN + 3.2, 5)], 1), INDIGO, look=(0, CROWN + 1.5, 0))
    for i in range(BAYS):
        q = STEP * i
        x, y = np.meshgrid(np.linspace(-.34, .34, 3), np.linspace(CROWN + .9, CROWN + 2.5, 3), indexing='ij')
        flat = np.stack([x, y, np.full(x.shape, -CROWN_RADIUS + .04)], -1)
        b.sheet(np.stack([flat[..., 0] * math.cos(q) - flat[..., 2] * math.sin(q), flat[..., 1], flat[..., 0] * math.sin(q) + flat[..., 2] * math.cos(q)], -1), hx('#ffe2a4'), 'light', look=(0, CROWN + 1.7, 0))
        p0, p1 = (np.array([r * math.sin(q), CROWN + 3.0, r * math.cos(q)]) for r in (.55, CROWN_RADIUS))
        b.rod(np.linspace(p0, p1, 3), .07, around=5)
        p2 = np.array([1.7 * math.sin(q + STEP / 2), CROWN + 3.0, 1.7 * math.cos(q + STEP / 2)])
        b.rod(np.linspace(p1, p2, 3), .05, around=5)
        b.rod(np.linspace(p2, np.array([CROWN_RADIUS * math.sin(q + STEP), CROWN + 3.0, CROWN_RADIUS * math.cos(q + STEP)]), 3), .05, around=5)
    b.rod(circle(.55, CROWN + 3.0)[:-1], .09, around=6, closed=True)
    r, q = np.meshgrid([0, CROWN_RADIUS], a, indexing='ij')
    b.sheet(np.stack([r * np.sin(q), np.full(r.shape, CROWN + 3.2), r * np.cos(q)], -1), hx('#b9d2ff'), 'light', look=(0, 0, 0))
    b.sheet(np.stack([circle(r, CROWN - .02) for r in (CROWN_RADIUS, CROWN_RADIUS + .9)], 1), DEEP, look=(0, 0, 0))
