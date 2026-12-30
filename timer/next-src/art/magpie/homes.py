"""What only wide screens show, further along the two shores: his hut under a persimmon tree, her palace among blossoms, and the hills behind them.

The fourth colour channel says how far a point sways in the wind."""
from __future__ import annotations

import math

import numpy as np
from rocks import ledge, mountain
from shapes import detail
from silk import Silk, band, dye, line3, oval, pillow, rod

FOOT = -19.5                                # a wide picture shows nothing below this
GOLD, RED = ('#ffb42a', '#fff4b0'), ('#a01c3c', '#ff6a4a')
GLOW = dye('#ffa02a', '#fff6b8', (0, 1), (0, 1.4), '#ff7a2a', .2)


def flower(o: Silk, x: float, y: float, r: float, tone: str, z: float) -> None:
    pillow(o, [(x + r * (1.2 if k % 2 else .66) * math.cos(k * math.pi / 5), y + r * (1.2 if k % 2 else .66) * math.sin(k * math.pi / 5)) for k in range(10)], dye(tone, '#ffffff', (0, 1), (y - r, y + r)), .05, z, wires=0, sub=1)
    pillow(o, oval(x, y, r * .32, r * .32, 0, 6), dye('#ffb42a', '#fff4b0'), .03, z + .05, wires=0, sub=1)


def tree(blossoms: tuple, bark: tuple, seed: int) -> Silk:
    """Round-headed tree, foot at 0, about 5 high."""
    o, rng = Silk(), np.random.default_rng(seed)
    o.code = lambda v: np.clip(v[:, 1] / 6, 0, 1)
    rod(o, [(0, -.3), (.25, 1.0), (-.10, 2.2), (.25, 3.4)], (.30, .22, .17, .10), *bark, 6, .018, sub=3, seg=7)
    for pts in ([(.10, 1.5), (-.7, 2.3), (-1.4, 2.8)], [(.05, 1.9), (.9, 2.5), (1.5, 3.2)]):
        rod(o, pts, (.12, .09, .05), *bark, 3, .014, .05, sub=3, seg=6)
    crowns = ((-.95, 3.95, .72), (.05, 4.75, .80), (1.15, 4.10, .78), (-1.75, 3.05, .74), (1.85, 3.15, .76), (-.70, 3.10, .80), (.85, 3.25, .84), (.10, 3.85, .86))
    for i, (x, y, r) in enumerate(crowns):                                                   # clouds of leaves, the last ones in front
        z = .10 + .13 * i
        pillow(o, [(x + r * math.cos(a) * (1.0 + .13 * (k % 2)), y + r * .78 * math.sin(a) * (1.0 + .13 * (k % 2))) for k, a in enumerate(np.linspace(0, math.tau, 15)[:-1])], dye(blossoms[0], blossoms[1], (.2, 1), (y - r, y + r * .8), blossoms[2], .7, seed + i), .34, z, wires=.012, sub=2)
        for k in range(5):
            a, q = k * math.tau / 5 + rng.uniform(0, .9), rng.uniform(.30, .72) * r
            flower(o, x + q * math.cos(a), y + q * .72 * math.sin(a) + .06, rng.uniform(.11, .16), blossoms[3], z + .33)
    return o


def hut() -> Silk:
    """A herdsman's hut with a thatched roof and a lit window. Foot at 0, about 5 wide."""
    o, wood = Silk(), ('#8a3a1c', '#ffb060')
    o.code = 0.0
    pillow(o, [(-1.9, 0, 1), (1.9, 0, 1), (1.8, 1.9, 1), (-1.8, 1.9, 1)], dye('#8a4424', '#f0a860', (0, 1), (0, 2), '#5a2414', .4), .25, 0, [[(x, 0), (x, 1.9)] for x in (-1.3, -.2, .6, 1.3)], .020)
    pillow(o, [(-1.15, .55, 1), (-.35, .55, 1), (-.35, 1.45, 1), (-1.15, 1.45, 1)], GLOW, .08, .30, [[(-.75, .55), (-.75, 1.45)], [(-1.15, 1.0), (-.35, 1.0)]], .018)
    pillow(o, [(.55, 0, 1), (1.35, 0, 1), (1.35, 1.45, 1), (.55, 1.45, 1)], dye('#5a2414', '#a8582c', (0, 1), (0, 1.5)), .06, .30, [[(.95, 0), (.95, 1.45)]], .018)
    for i, (dy, w) in enumerate(((0, 2.7), (.62, 2.1), (1.20, 1.45))):                       # three layers of straw
        y = 1.75 + dy
        pillow(o, [(-w, y, 1), (-w * .45, y - .10), (w * .45, y - .10), (w, y, 1), (w * .62, y + .95), (0, y + 1.15), (-w * .62, y + .95)], dye('#b06a24', '#ffe08a', (0, 1), (y - .2, y + 1.1), '#7a3c18', .5, i), .30, .15 + .12 * i, [[(k * w * .62, y + .95), (k * w, y + .02)] for k in (-.8, -.45, -.1, .25, .6, .9)], .018)
    for x in np.linspace(2.3, 4.5, 5):                                                       # fence
        rod(o, [(x, -.1), (x + .03, .95)], (.07, .05), *wood, 2, sub=1, seg=5, z=.4)
    for y in (.35, .72):
        rod(o, [(2.1, y), (3.4, y + .04), (4.7, y)], (.05, .05, .05), *wood, 0, sub=2, seg=5, z=.46)
    return o


def roof(o: Silk, y: float, w: float, h: float, z: float, seed: int) -> None:
    """Curved roof with turned-up corners and a golden edge."""
    shape = [(-w, y + .34 * h, 1), (-w * .80, y + .02), (-w * .3, y - .06), (w * .3, y - .06), (w * .80, y + .02), (w, y + .34 * h, 1), (w * .60, y + .45 * h), (w * .30, y + h, 1), (-w * .30, y + h, 1), (-w * .60, y + .45 * h)]
    pillow(o, shape, dye('#1a4ac0', '#6af0e0', (0, 1), (y, y + h), '#1c1870', .4, seed), .25, z, [[(k * w * .30, y + h), (k * w * .52, y + .40 * h), (k * w * .86, y + .02)] for k in (-.9, -.6, -.3, 0, .3, .6, .9)], .018)
    band(o, [(-w, y + .36 * h), (-w * .80, y + .03), (-w * .3, y - .05), (w * .3, y - .05), (w * .80, y + .03), (w, y + .36 * h)], [.07] * 6, *GOLD, z + .22, .010, deep=.02)


def palace() -> Silk:
    """Pavilion of the sky with two roofs. Foot at 0, about 7 wide and 8 high."""
    o = Silk()
    o.code = 0.0
    pillow(o, [(-3.3, 0, 1), (3.3, 0, 1), (3.0, .60, 1), (-3.0, .60, 1)], dye('#7a3af0', '#ffc0f0', (0, 1), (0, .7), '#3c1080'), .15, .3, [[(-3.15, .3), (3.15, .3)]], .018)
    for y, w, h, n, z in ((.6, 2.35, 1.9, 4, 0), (3.9, 1.45, 1.35, 2, -.1)):
        pillow(o, [(-w, y, 1), (w, y, 1), (w, y + h, 1), (-w, y + h, 1)], GLOW if n == 2 else dye('#ff9a2a', '#fff2b0', (0, 1), (y, y + h), '#d8501c', .3), .10, z, [[(x, y), (x, y + h)] for x in np.linspace(-w, w, n * 3 + 1)[1:-1]] + [[(-w, y + h * k), (w, y + h * k)] for k in (.35, .7)], .014)
        for x in np.linspace(-w, w, n):
            rod(o, [(x, y - .05), (x, y + h)], (.13, .12), *RED, 2, sub=1, seg=7, z=z + .20)
    roof(o, 2.35, 3.7, 1.7, .25, 3)
    roof(o, 5.10, 2.5, 1.9, .15, 8)
    pillow(o, oval(0, 7.15, .20, .30), dye(*GOLD), .15, .3, wires=.014, sub=3)
    for x in (-3.35, 3.35, -2.2, 2.2):                                                       # hanging lamps
        y = 2.45 if abs(x) > 3 else 5.2
        line3(o, [(x, y + .2), (x, y - .25)], .014, .6, '#ffb42a')
        pillow(o, oval(x, y - .52, .24, .29, 0, 7), dye('#ff4a3a', '#ffe08a', (0, 1), (y - .9, y - .2)), .16, .6, wires=.014, sub=3)
    return o


def homes() -> Silk:
    o = Silk()
    for part, at, flip in ((mountain(4.6, 20.5, 'sea', 'plum', 21), (-22.5, FOOT, -5.0), False), (mountain(4.2, 18.0, 'plum', 'sea', 33), (-27.5, FOOT, -3.0), False), (mountain(4.6, 19.6, 'plum', 'sea', 27), (23.0, FOOT, -5.0), True), (mountain(4.2, 17.0, 'sea', 'plum', 39), (28.0, FOOT, -3.0), False),
                           (ledge(5.4, 10.5, 'fire', 'leaf', 41), (-17.6, FOOT, -.4), True), (ledge(5.4, 10.5, 'dawn', 'plum', 43), (17.8, FOOT, -.4), False)):
        o.put(part, at, flip=flip)
    o.put(hut(), (-17.6, -9.05, .4), scale=.92, flip=True)
    o.put(tree(('#0a7a4a', '#c8f06a', '#064038', '#ff9a4a'), ('#8a3a1c', '#ffb060'), 5), (-20.9, -9.2, .1), scale=.95)
    o.put(palace(), (18.2, -9.05, .3), scale=.86)
    o.put(tree(('#d82a86', '#ffc8e0', '#7a1060', '#ff8ac0'), ('#7a2c3c', '#ffa080'), 9), (14.3, -9.1, .6), scale=.80)
    return o.put(tree(('#d82a86', '#ffc8e0', '#7a1060', '#ff8ac0'), ('#7a2c3c', '#ffa080'), 12), (22.4, -9.3, .9), scale=1.0, flip=True)


def models() -> dict[str, Silk]:
    with detail(.75):
        return {'homes': homes()}
