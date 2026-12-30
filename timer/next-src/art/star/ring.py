"""The great ring that holds the star, its stand, and the needles of rock in the clouds around it. Ported from the approved drawing."""
from __future__ import annotations

import math

import numpy as np
from geo import noise2
from shapes import Geo, cut, detail, hx, lathe, mix, sweep

IVORY, GOLD, BRONZE = hx('#efe6da'), hx('#f0b850'), hx('#a86a3a')
R = 10.8                                    # inner radius: the star touches it at zero
CLOUD_Y, GEMS, MARKS = -7.5, 10, 100
TURN = math.tau / GEMS


class Told(Geo):
    """A shape whose points also carry two numbers for the scene."""

    def __init__(self) -> None:
        super().__init__()
        self.say: tuple[float, float] = (0.0, 0.0)
        self.told: list[np.ndarray] = []

    def add(self, verts: np.ndarray, faces: list, color: np.ndarray, smooth: bool = False) -> Told:
        self.told.append(np.tile(self.say, (len(verts), 1)))
        super().add(verts, faces, color, smooth)
        return self

    def mesh(self, code: int) -> tuple:
        """Positions, normals, colours with the surface code, triangles and the two numbers."""
        pos, nrm, col, tri = self.arrays()
        said = np.vstack(self.told)
        flat = np.array([[f[0], f[k], f[k + 1]] for f, soft in zip(self.f, self.smooth) if not soft for k in range(1, len(f) - 1)], int).reshape(-1)
        col = col.copy(); col[:, 3] = code / 255
        return pos, nrm, col, tri, np.vstack([said, said[flat]])


def turned(g: Geo, profile: list, colour: np.ndarray, seg: int, at: tuple = (0, 0, 0)) -> None:
    """Turned shape that faces us. profile: (radius, towards us)."""
    lathe(g, profile, colour, seg)
    v = g.v[-1]
    g.v[-1] = np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1) + np.asarray(at, float)


def way(a: float, r: float, z: float = 0.0) -> np.ndarray:
    """A place on the clock face, clockwise from the top."""
    return np.array([math.sin(a) * r, math.cos(a) * r, z])


def hoop(g: Geo, r: float, thick: float, z: float, seg: int = 160, sides: int = 6) -> None:
    a = np.linspace(0, math.tau, seg, endpoint=False); b = np.linspace(0, math.tau, sides, endpoint=False)
    v = np.stack([np.outer(np.sin(a), r + thick * np.cos(b)), np.outer(np.cos(a), r + thick * np.cos(b)), np.outer(np.ones(seg), z + thick * np.sin(b))], -1).reshape(-1, 3)
    g.add(v, [[i * sides + j, i * sides + (j + 1) % sides, (i + 1) % seg * sides + (j + 1) % sides, (i + 1) % seg * sides + j] for i in range(seg) for j in range(sides)], GOLD, True)


def crown(stone: Told, gold: Told, a: float) -> None:
    """Three blades outside a gem, and pointed arches up to the next one."""
    for b, long, thick in ((0, 2.5, .30), (-.075, 1.45, .20), (.075, 1.45, .20)):
        q = a + b
        sweep(gold if b == 0 else stone, [way(q, R * 1.13, -.05), way(q + b * .25, R * 1.13 + long * .45, -.05), way(q + b * .1, R * 1.13 + long, -.05)], (thick, thick * .72, .01), GOLD if b == 0 else IVORY, 3, 6)
    for k in range(1, 8):
        q0, q1 = a + TURN * (k + .35) / 8.7, a + TURN * (k + 1.35) / 8.7
        mid = (q0 + q1) / 2
        sweep(stone, [way(q0, R * 1.135), way(q0 * .85 + mid * .15, R * 1.166), way(mid, R * 1.195), way(q1 * .85 + mid * .15, R * 1.166), way(q1, R * 1.135)], np.full(5, .085), IVORY, 1, 5)
        gold.ball(way(mid, R * 1.205), .12, GOLD, 6, 4)


def gem(g: Told, a: float) -> None:
    """A cut stone, its tip outwards."""
    v = np.array([(0, 0, .55), (.62, 0, .1), (0, .95, .1), (-.62, 0, .1), (0, -.95, .1), (0, 0, -.3)]) * .92
    c, s = math.cos(-a), math.sin(-a)
    v = np.stack([v[:, 0] * c - v[:, 1] * s, v[:, 0] * s + v[:, 1] * c, v[:, 2]], -1) + way(a, R * 1.075, .67)
    pale = np.ones(3)
    g.add(v, [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1], [5, 2, 1], [5, 3, 2], [5, 4, 3], [5, 1, 4]], np.vstack([pale * .75, pale, pale * .75, pale, pale * .65, pale * .5]))


def ring() -> dict[str, Told]:
    """Second numbers: which mark (from 1) and which gem (from 1) a point belongs to; 0 for all the rest."""
    stone, gold, marks, gems = Told(), Told(), Told(), Told()
    turned(stone, [(R * 1.015, -.5), (R * 1.015, .28), (R * 1.035, .42), (R * 1.115, .42), (R * 1.135, .28), (R * 1.135, -.5)][::-1], IVORY, 160)
    for r, w, z in ((1.012, .085, .22), (1.040, .05, .40), (1.110, .05, .40), (1.140, .11, .22)):
        hoop(gold, R * r, w, z)
    for i in range(MARKS):
        if i % 10:
            marks.say = (i + 1, 0)
            marks.tube(way(i * math.tau / MARKS, R * 1.050, .44), way(i * math.tau / MARKS, R * (1.108 if i % 5 == 0 else 1.098), .44), .055, .055, BRONZE, 5)
    for i in range(GEMS):
        a = i * TURN
        turned(gold, [(0, .30), (.80, .30), (1.02, .12), (1.02, -.2)][::-1], GOLD, 20, way(a, R * 1.075, .30))
        gems.say = (0, i + 1)
        gem(gems, a); crown(stone, gold, a)
    return {'stone': stone, 'gold': gold, 'marks': marks, 'gems': gems}


def bands() -> list[Geo]:
    """Two thin hoops that turn around the star, one a little smaller than the other. Each lies in the plane of the ring."""
    out = []
    for r in (1.0, .985):
        g = Geo()
        hoop(g, R * r, .10, 0, 128, 6)
        for k in range(24):
            g.ball(way(k * math.tau / 24, R * r), .15 if k % 6 else .26, GOLD, 6, 4)
        out.append(g)
    return out


def stand() -> dict[str, Geo]:
    """Cup of stone and gold that carries the ring out of the clouds. It begins under the ring's lowest point."""
    stone, gold, top, foot = Geo(), Geo(), -R * 1.10, -34.0
    lathe(stone, [(4.8, foot), (3.4, foot + 8), (2.0, foot + 13), (1.25, top - 2.4), (1.5, top - 1.5), (3.0, top - .4), (3.5, top + .2), (3.2, top + .5), (0, top + .3)], IVORY, 30)
    for y, r in ((top + .2, 3.55), (top - 2.4, 1.36), (foot + 13, 2.1)):
        gold.torus((0, y, 0), r, .16, GOLD, 36, 6)
    for s in (-1, 1):
        for k, (q0, q1, w) in enumerate(((.10, .62, .46), (.06, .40, .30))):
            a = np.linspace(q0, q1, 7)
            out = 1.20 + .05 * np.sin(np.linspace(0, math.pi, 7)) + .06 * k
            sweep(stone if k == 0 else gold, np.stack([s * np.sin(a) * R * out, -np.cos(a) * R * out, np.full(7, -.3 + .7 * k)], -1), np.linspace(w, .03, 7), IVORY if k == 0 else GOLD, 2, 8)
    return {'stone': stone, 'gold': gold}


NEEDLES = ((-13.6, -56, 9.5, 2.3, True), (-22, -80, 15, 4.6, False), (16.6, -68, 11, 2.8, True), (25, -100, 17, 5.6, False), (-17, -118, 13, 4.2, True), (6.5, -150, 13, 5.0, True))
NEEDLES_WIDE = ((-13.6, -56, 9.5, 2.3, True), (-31, -72, 15.5, 4.4, True), (-52, -96, 21, 6.6, False), (-22, -92, 11, 3.6, False), (-62, -150, 24, 8.0, True), (-40, -170, 17, 6.0, True), (33, -74, 14, 3.9, True), (47, -88, 20, 6.0, False), (70, -140, 24, 8.4, True), (27, -128, 13, 4.6, True), (6.5, -150, 13, 5.0, True), (88, -190, 26, 10, False), (-96, -180, 27, 10, False))


def pillar(rock: Told, x: float, z: float, high: float, r: float, peak: bool) -> None:
    """A needle of rock: flat on top where a temple stands, else a torn peak."""
    rows, seg = 24, 20
    t = np.linspace(0, 1, rows)[:, None]; a = np.linspace(0, math.tau, seg, endpoint=False)[None, :]
    wob = .62 + .75 * noise2(np.cos(a) * 1.8 + 9 + x, np.sin(a) * 1.8 + t * 2.2 + z, 3) + .30 * noise2(np.cos(a) * 6 + x, t * 11, 5)
    narrow = 1 - .985 * t ** .92 if peak else 1 - .72 * t ** .8
    w = r * narrow * wob * (1 + (.34 if peak else .16) * (noise2(t * 16 + x, np.zeros_like(t), 8) - .5))
    leans = r * .55 * t ** 2 * math.sin(x) if peak else 0 * t
    v = np.stack([x + leans + np.sin(a) * w, CLOUD_Y - 4 + (high * (1.22 if peak else 1) + 4) * t + 0 * a, z + np.cos(a) * w], -1)
    shade = (.55 + .45 * np.clip(noise2(np.cos(a) * 3 + 5, t * 9, 9) * np.ones_like(w), 0, 1))[..., None] * np.ones(3)
    rock.add(v.reshape(-1, 3), [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(rows - 1) for j in range(seg)], shade.reshape(-1, 3), True)
    top = np.vstack([v[-1], v[-1].mean(0) + [0, .1, 0]])
    rock.add(top, [[j, (j + 1) % seg, seg] for j in range(seg)], np.full(3, .9), True)


def temple(rock: Told, light: Told, x: float, y: float, z: float, k: float) -> None:
    lathe(rock, [(k * 1.5, y - k * .6), (k * 1.5, y + k * .3), (k * 1.1, y + k * .35)], IVORY, 12, (x, 0, z))
    for i in range(8):
        q = i * math.tau / 8
        rock.tube((x + math.sin(q) * k, y + k * .3, z + math.cos(q) * k), (x + math.sin(q) * k, y + k * 1.9, z + math.cos(q) * k), k * .13, k * .11, IVORY, 5, False)
    lathe(rock, [(k * 1.3, y + k * 1.9), (k * 1.25, y + k * 2.2), (k * .9, y + k * 2.7), (k * .12, y + k * 3.4), (.01, y + k * 4.4)], hx('#3f5fb0'), 14, (x, 0, z))
    light.ball((x, y + k * 1.0, z), k * .62, hx('#ffd58a'), 9, 6)


def needles(places: tuple) -> dict[str, Told]:
    """Second numbers: how far a rock is lost in the haze, and 1 for what keeps its own colour."""
    rock, light = Told(), Told()
    for x, z, high, r, has_temple in places:
        far = min(.86, (-z - 30) / 130)
        rock.say = light.say = (far, 0)
        pillar(rock, x, z, high, r, not has_temple)
        if has_temple:
            rock.say = light.say = (far * .8, 1)
            temple(rock, light, x, CLOUD_Y + high - .3, z, r * .34)
    return {'rock': rock, 'light': light}


__all__ = ['R', 'Told', 'bands', 'cut', 'detail', 'mix', 'needles', 'ring', 'stand']
