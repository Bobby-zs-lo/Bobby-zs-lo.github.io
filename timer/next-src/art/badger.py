"""The Badger Masons in parts: original characters. The app moves the parts (src/castle/poses.ts).
Cloth-coloured areas store what is added to the cloth in rgb and how much cloth shows in the mask."""
import math

import numpy as np

from geo import Geo, hx, mix, tilt_x

FUR, STRIPE, NOSE = hx('#fbf4ea'), hx('#4a4152'), hx('#2a2230')
PAW, BOOT = hx('#5c5266'), hx('#7a4a30')
GOLD, STONE, WOOD, PAPER = hx('#ffc94d'), hx('#e6d8d2'), hx('#b9793f'), hx('#fff3d6')
SMOCK = np.array([0, 0, 0, 1.0])             # the plain cloth colour


def cloth(to_white=0.0, to_black=0.0):
    return np.array([to_white] * 3 + [1 - to_white - to_black])


def tunic():
    """Origin: the hips. The apron is painted in the shader."""
    return Geo().ball((0, .24, 0), (.335, .36, .30), SMOCK, 26, 18)


def trim():
    """Belt, buckle, tail and scarf. Origin: the hips."""
    g = Geo()
    g.torus((0, .11, 0), .325, .042, mix(BOOT, [0, 0, 0], .3), 24, 8, 1.1)
    g.box((0, .11, .335), (.13, .11, .05), GOLD, bevel=.02)
    g.ball((0, .04, -.32), (.09, .12, .13), STRIPE, 10, 8)
    return g.torus((0, .525, 0), .215, .075, cloth(.45), 22, 9, .9)


def skull():
    """Origin: the middle of the head. The stripes are painted in the shader."""
    return Geo().ball((0, 0, 0), (.345, .30, .32), FUR, 28, 20)


def features():
    h = Geo()
    h.ball((0, -.075, .27), (.165, .125, .20), FUR, 18, 12)
    h.ball((0, -.035, .465), (.062, .048, .045), NOSE, 12, 8)
    for s in (-1, 1):
        h.ball((s * .262, .235, -.03), (.095, .105, .06), STRIPE, 12, 8)
        h.ball((s * .262, .235, .012), (.058, .066, .042), FUR, 10, 7)
        h.ball((s * .128, .055, .268), (.080, .094, .050), hx('#ffffff'), 14, 10)
        h.ball((s * .118, .052, .306), (.062, .078, .028), NOSE, 14, 10)
        h.ball((s * .118 + .022, .086, .329), .024, hx('#ffffff'), 8, 6)
        h.ball((s * .118 - .018, .026, .331), .012, hx('#ffffff'), 6, 4)
        h.ball((s * .21, -.085, .235), (.05, .032, .02), hx('#ffb3a7'), 10, 6)
    a = np.linspace(-.9, .9, 7)
    pts = [(math.sin(t) * .115, -.075 - math.cos(t) * .085, .440 - abs(t) * .045) for t in a]
    for p, q in zip(pts, pts[1:]):
        h.tube(p, q, .014, .014, NOSE, 5, False)
    h.ball((0, .245, -.085), (.262, .165, .25), cloth(.10), 22, 14, tilt=(-.30, 0))
    h.torus((0, .222, -.078), .246, .046, cloth(.55), 24, 8, 1.0, (-.30, 0))
    return h.ball((.10, .385, -.17), .058, GOLD, 10, 7)


def lids():
    """Closed eyes, shown for a blink."""
    g = Geo()
    for s in (-1, 1):
        g.ball((s * .125, .055, .272), (.086, .100, .090), mix(STRIPE, [1, 1, 1], .10), 14, 10)
        g.tube((s * .125 - .055, .022, .352), (s * .125 + .055, .022, .352), .009, .009, NOSE, 5, False)
    return g


def upper():
    """Shoulder to elbow, one unit along +y."""
    return Geo().tube((0, 0, 0), (0, 1, 0), .105, .095, SMOCK, 12, False)


def fore():
    return Geo().tube((0, 0, 0), (0, 1, 0), .095, .085, SMOCK, 12, False)


def joint():
    return Geo().ball((0, 0, 0), .096, SMOCK, 12, 8)


def paw():
    """Cuff and paw; +y points away from the elbow."""
    g = Geo().torus((0, -.01, 0), .072, .034, cloth(.35), 14, 7)
    return g.ball((0, .075, 0), .098, PAW, 12, 9)


def leg():
    """Hip to ankle, one unit along -y."""
    return Geo().tube((0, 0, 0), (0, -1, 0), .115, .10, cloth(0, .45), 12, False)


def boot():
    """Origin: on the ground below the ankle."""
    g = Geo().ball((0, .16, 0), .10, cloth(0, .45), 10, 7)
    g.ball((.0, .095, .05), (.125, .095, .185), BOOT, 14, 10)
    return g.torus((0, .185, .01), .095, .035, mix(BOOT, [1, 1, 1], .18), 14, 7)


def prop_stone():
    return Geo().box((0, 0, 0), (.62, .36, .42), STONE, bevel=.05)


def prop_hammer():
    """Origin: the paw that holds it; the head is at the top."""
    g = Geo().tube((0, -.14, 0), (0, .40, 0), .026, .026, WOOD, 8)
    return g.box((0, .43, .01), (.17, .17, .34), hx('#8d8799'), bevel=.03)


def prop_plan():
    g = Geo().box((0, 0, 0), (.58, .025, .40), PAPER, bevel=.008)
    for k in range(3):
        g.box((-.05 + .06 * k, .018, -.09 + .09 * k), (.34, .008, .02), hx('#4a8fc2'), bevel=.002)
    return g


def prop_trowel():
    g = Geo().tube((0, 0, 0), (0, .02, .16), .026, .022, WOOD, 8)
    return g.box((0, .02, .28), (.17, .02, .22), hx('#c9d3de'), bevel=.008)


PARTS = {f.__name__.replace('_', '-'): f for f in (tunic, trim, skull, features, lids, upper, fore, joint, paw, leg, boot, prop_stone, prop_hammer, prop_plan, prop_trowel)}
