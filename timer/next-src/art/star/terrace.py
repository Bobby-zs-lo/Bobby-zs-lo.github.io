"""The kerb of the round terrace, the bed of earth in which the tree grows, and what stands in it. The paving itself is painted by the scene."""
from __future__ import annotations

import math

import numpy as np
from geo import noise2
from shapes import Geo, hx, lathe

BRASS, KERB, EARTH = hx('#e2a84a'), hx('#efe6e2'), hx('#4a3a48')
MIDDLE, R, BED_R = np.array([-.30, 0, .25]), 7.2, 1.30
POSTS = 30


def kerb() -> dict[str, Geo]:
    stone, brass = Geo(), Geo()
    lathe(stone, [(R - .22, 0), (R - .22, .16), (R - .16, .22), (R + .12, .22), (R + .18, .16), (R + .18, -.1), (R + .05, -.5), (R - .6, -1.3)], KERB, 110, MIDDLE, False)
    lathe(brass, [(R - .19, .222), (R - .13, .236), (R - .07, .222)][::-1], BRASS, 110, MIDDLE)
    for i in range(POSTS):                                                     # small posts, a taller one at every third
        a = (i + .5) * math.tau / POSTS
        if math.cos(a) > .55:                                                  # none between us and the keeper
            continue
        at, tall = MIDDLE + [math.sin(a) * (R - .02), .22, math.cos(a) * (R - .02)], .62 if i % 3 == 0 else .20
        lathe(stone, [(.13, 0), (.13, .05), (.07, .09), (.06, tall - .1), (.11, tall - .05), (.11, tall), (0, tall)], KERB, 10, at)
        brass.ball(at + [0, tall + .06, 0], (.075, .10 if tall < .5 else .16, .075), BRASS, 9, 6)
    return {'stone': stone, 'gold': brass}


def earth() -> Geo:
    """A low mound; its middle is the origin."""
    a, g = np.linspace(0, math.tau, 40, endpoint=False), Geo()
    edge = BED_R * (.86 + .30 * noise2(np.cos(a) * 2 + 4, np.sin(a) * 2 + 4, 7))
    rows = [np.stack([np.sin(a) * edge * k, np.full(40, .015 + .24 * (1 - k * k)), np.cos(a) * edge * k], -1) for k in np.linspace(.02, 1, 7)]
    return g.add(np.vstack(rows), [[i * 40 + j, (i + 1) * 40 + j, (i + 1) * 40 + (j + 1) % 40, i * 40 + (j + 1) % 40] for i in range(6) for j in range(40)], EARTH, True)


def blade() -> Geo:
    """Red: how high up the blade a point lies."""
    v = np.array([(-.036, 0, 0), (.036, 0, 0), (.031, .42, .03), (-.031, .42, .03), (.016, .78, .11), (-.016, .78, .11), (0, 1, .22)], float)
    return Geo().add(v, [[0, 1, 2, 3], [3, 2, 4, 5], [5, 4, 6]], np.stack([v[:, 1]] * 3, -1), True)


def flower() -> Geo:
    """A small meadow flower on top of its stalk. Red marks the petals, green the heart."""
    g = Geo()
    for j in range(5):
        b = j * math.tau / 5
        p = np.array([(0, 1, 0), (math.sin(b - .5) * .7, 1.12, math.cos(b - .5) * .7), (math.sin(b) * .95, 1.05, math.cos(b) * .95), (math.sin(b + .5) * .7, 1.12, math.cos(b + .5) * .7)])
        g.add(p, [[0, 1, 2, 3]], np.array([(.7, 0, 0), (1, 0, 0), (1, 0, 0), (1, 0, 0)]))
    g.ball((0, 1.08, 0), (.24, .18, .24), (0, 1, 0), 6, 4)
    g.add(np.array([(-.03, 0, 0), (.03, 0, 0), (.03, 1, 0), (-.03, 1, 0)]), [[0, 1, 2, 3]], (0, 0, 1))
    return g
