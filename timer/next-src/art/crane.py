"""Toy timber tower crane, in parts that the app moves."""
import numpy as np

from geo import Geo, hx, mix
from island import ROPE, TIMBER, TIMBER2

SEGMENT, WIDTH, JIB = 1.075, .34, 12.0       # one piece of the tower, half its width, length of the arm
RED, GOLD = hx('#ef6a5b'), hx('#ffc94d')


def tower():
    """One segment, from y = 0 to SEGMENT. The app stacks twelve, every other one turned a quarter."""
    g, w, h = Geo(), WIDTH, SEGMENT
    for sx in (-1, 1):
        for sz in (-1, 1):
            g.tube((sx * w, 0, sz * w), (sx * w, h, sz * w), .062, .062, TIMBER, 7, False)
    for s in (-1, 1):
        g.tube((-s * w, 0, s * w), (s * w, h, s * w), .034, .034, TIMBER2, 5, False)
        g.tube((s * w, 0, s * w), (s * w, h, -s * w), .034, .034, TIMBER2, 5, False)
    return g.box((0, h, 0), (.82, .07, .82), TIMBER2, bevel=.02)


def arm():
    """Everything that turns. The arm points along +z; y = 0 is the top of the tower."""
    g = Geo()
    o, d, side = np.array([0, .55, 0]), np.array([0, 0, 1.0]), np.array([1.0, 0, 0])
    g.box((0, .10, 0), (1.35, .16, 1.35), TIMBER2, bevel=.03)
    top, a0, a1 = o + [0, 1.35, 0], o + d * -3.1, o + d * JIB
    for s in (-1, 1):
        g.tube(a0 + side * s * .2, a1 + side * s * .13, .062, .05, TIMBER, 7)
        g.tube(o + side * s * .22, top, .06, .05, TIMBER, 7)
    r0, r1 = o + d * .4 + [0, .55, 0], a1 + [0, .12, 0]
    g.tube(r0, r1, .05, .04, TIMBER, 7)
    m = 14
    for k in range(m):
        q, q2 = o + d * (.4 + (JIB - .4) * k / m), o + d * (.4 + (JIB - .4) * (k + 1) / m)
        h = mix(r0, r1, (k + .5) / m)
        for s in (-1, 1):
            g.tube(q + side * s * .17, h, .026, .026, TIMBER2, 5, False); g.tube(q2 + side * s * .17, h, .026, .026, TIMBER2, 5, False)
    g.tube(top, o + d * JIB * .72 + [0, .2, 0], .022, .022, ROPE, 5, False); g.tube(top, a0, .022, .022, ROPE, 5, False)
    g.box(a0 + d * .35 + [0, -.42, 0], (.62, .72, .75), hx('#c9b6c4'), bevel=.06)
    g.ball(top, .13, GOLD, 12, 8)
    g.tube(top, top + [0, .48, 0], .025, .025, ROPE, 5)
    return g.box(top + [0, .30, -.28], (.03, .28, .5), RED, bevel=.01)


def trolley():
    return Geo().box((0, -.10, 0), (.40, .16, .44), RED, bevel=.04)


def hook():
    """Hangs on the rope; y = 0 is the end of the rope."""
    g = Geo().ball((0, 0, 0), .085, GOLD, 10, 7)
    for s in (-1, 1):
        g.tube((0, 0, 0), (s * .28, -.44, 0), .018, .018, ROPE, 5, False)
    return g


def rope():
    """One unit long, from y = 0 down to -1."""
    return Geo().tube((0, 0, 0), (0, -1, 0), .022, .022, ROPE, 5, False)
