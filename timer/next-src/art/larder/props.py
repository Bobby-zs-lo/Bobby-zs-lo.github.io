"""Small things in The Larder: lanterns, ladder, basket, cushion, sleepy letters, flags and clouds, from the approved drawing."""
from __future__ import annotations

import math

import numpy as np
from shapes import Geo, hx, lathe, mix, sweep

WOOD, WOOD2, ROPE, BRASS, WHITE = hx('#a56f40'), hx('#d09a62'), hx('#d9bd8a'), hx('#e2ab45'), hx('#ffffff')


def jar_glass() -> Geo:
    """A jam jar. Its middle is the origin."""
    return lathe(Geo(), [(.02, -.46), (.30, -.45), (.38, -.34), (.38, .22), (.28, .36), (.28, .42)], hx('#ffe9b8'), 20)


def jar_rest(hang: float) -> dict:
    """The lid, the rope, and the fireflies inside."""
    brass, bright, rope = Geo(), Geo(), Geo()
    lathe(brass, [(.31, .38), (.33, .42), (.33, .52), (.20, .58), (.01, .59)], BRASS, 18)
    brass.torus((0, .74, 0), .16, .025, BRASS, 14, 5, tilt=(math.pi / 2, 0))
    rope.tube((0, .88, 0), (0, .88 + hang, 0), .025, .025, ROPE, 5)
    for p in np.random.default_rng(2).uniform(-1, 1, (9, 3)) * (.22, .28, .22):
        bright.ball(p, .070, hx('#ffd45a'), 7, 5)
    return {'brass': brass, 'cloth': rope, 'light': bright}


def ladder(a: tuple, b: tuple, wide: float = .85) -> Geo:
    """Twig ladder from a to b."""
    g, a, b = Geo(), np.asarray(a, float), np.asarray(b, float)
    for s in (-1, 1):
        sweep(g, [a + [s * wide / 2, 0, 0], (a + b) / 2 + [s * (wide / 2 + .05), 0, .05], b + [s * wide / 2 * .9, 0, 0]], (.085, .075, .07), WOOD, 4, 7)
    n = int(np.linalg.norm(b - a) / .52)
    for i in range(1, n):
        p = a + (b - a) * i / n
        g.tube(p - [wide / 2 + .10, 0, 0], p + [wide / 2 + .10, 0, 0], .05, .05, WOOD2, 6)
    return g


def basket() -> dict:
    """Woven basket with its two short ropes, which meet 1.5 above its floor."""
    cane, line = Geo(), Geo()
    a = np.linspace(0, math.tau, 40, endpoint=False)
    for k in range(6):
        y, r = .10 * k, .46 + .035 * k
        ring = np.stack([np.sin(a) * r, y + .022 * np.cos(a * 10 + k * math.pi), np.cos(a) * r], -1)
        cane.torus((0, y, 0), r, .066, mix(WOOD2, WOOD, .5 * (k % 2)), 26, 6)
        for p in ring[k % 2::4]:
            cane.ball(p * [1.08, 1, 1.08], .066, WOOD2, 5, 4)
    lathe(cane, [(.46, -.04), (.01, -.04)], WOOD, 16)
    for s in (-1, 1):
        line.tube((s * .60, .5, 0), (0, 1.5, 0), .025, .025, ROPE, 5)
    return {'wood': cane, 'cloth': line}


def rope() -> Geo:
    """One long, upwards from the origin."""
    return Geo().tube((0, 0, 0), (0, 1, 0), .03, .03, ROPE, 6)


def letter_z() -> Geo:
    """One high."""
    g, k = Geo(), .5
    for y in (-1, 1):
        g.tube((-k, y * k, 0), (k, y * k, 0), .13, .13, WHITE, 7)
    return g.tube((-k, -k, 0), (k, k, 0), .13, .13, WHITE, 7)


def cushion() -> Geo:
    c = hx('#c8406a')
    g = Geo().ball((0, .26, 0), (1.9, .30, 1.15), c, 34, 16, lambda u: mix(c, WHITE, (.35 * (np.abs(u[:, 1]) < .10))[:, None]))
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.ball((sx * 1.42, .25, sz * .82), .16, hx('#ffd877'), 9, 7, lumps=.3)
    return g


def bunting(half: float, height: float, sag: float, n: int, z: float = -.1) -> Geo:
    """A string of little flags."""
    g, a, b = Geo(), np.array([-half, height, z]), np.array([half, height, z])
    at = lambda t: a + (b - a) * t - [0, sag * 4 * t * (1 - t), 0]
    sweep(g, [at(t) for t in np.linspace(0, 1, 9)], [.022] * 9, ROPE, 3, 4)
    for i in range(n):
        p, q = at((i + .22) / n), at((i + .78) / n)
        low = (p + q) / 2 - [0, .46, 0]
        g.add([p, q, low], [[0, 2, 1]], hx(('#ef5b4c', '#ffd35a', '#3fae9a', '#6f8fe8', '#f59ab4')[i % 5]))
    return g


def puff() -> Geo:
    """A cloud."""
    g = Geo()
    for x, r in ((-1.5, .55), (-.7, .85), (.2, 1.05), (1.1, .75), (1.8, .45)):
        g.ball((x, r * .55, 0), (r * 1.1, r, r * .7), WHITE, 22, 14)
    return g
