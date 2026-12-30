"""The two shores of The Magpie Bridge as silk lanterns: rocks, pine, the old ox, the loom and its fall of silk.

The fourth colour channel says how far a point sways in the wind; the second coordinates how far down the fall of silk it lies."""
from __future__ import annotations

import math

import numpy as np
from geo import mix
from shapes import detail
from rocks import ledge, mountain
from silk import Silk, band, dye, line3, oval, pillow, rod

SILKS = ('#ff4a6a', '#ff9a3a', '#ffe05a', '#4ae0a0', '#3ab8ff', '#9a5aff', '#ff6ad0')
FOOT = -30.0


def pine() -> Silk:
    """Bent old pine with flat pads of needles."""
    o, bark = Silk(), ('#b0401c', '#ffb45a')
    sways = lambda v: np.clip((v[:, 1] + 1.5) / 6, 0, 1) * .55 + np.clip(np.abs(v[:, 0]) / 3.4, 0, 1) * .45
    o.code = sways
    rod(o, [(0, -2.4), (.35, -.8), (-.25, .7), (.30, 2.1), (.12, 3.4), (.55, 4.4)], (.42, .34, .28, .22, .16, .10), *bark, 9, .020)
    for pts, r in (([(-.10, .5), (-1.1, .95), (-1.9, 1.75), (-2.5, 1.9)], .17), ([(.20, 1.8), (1.2, 2.0), (1.9, 2.7), (2.4, 2.75)], .15), ([(.15, 3.0), (-.7, 3.3), (-1.1, 3.8)], .11), ([(.05, .0), (1.0, .35), (1.7, .4)], .13)):
        rod(o, pts, np.linspace(r, r * .5, len(pts)), *bark, 4, .016, .05, sub=4, seg=7)
    for i, (x, y, r) in enumerate([(-2.5, 2.15, 1.05), (-1.35, 1.55, .70), (2.4, 3.0, 1.05), (1.35, 2.35, .75), (-1.15, 4.05, .95), (.65, 4.65, 1.15), (1.85, .65, .90), (.35, 3.55, .75)]):
        z = .30 + .06 * (i % 3)
        shape = [(x - r, y - .10 * r), (x - r * .72, y + .30 * r), (x - r * .2, y + .46 * r), (x + r * .35, y + .42 * r), (x + r * .85, y + .20 * r), (x + r, y - .12 * r), (x + r * .5, y - .20 * r), (x - r * .5, y - .20 * r)]
        pillow(o, shape, dye('#0a6a4a', '#a8f06a', (0, 1), (y - .3 * r, y + .5 * r), '#064038', .5, i), .22, z, wires=.020)
        for k in np.linspace(-.66, .66, 5):
            for a in np.linspace(.5, math.pi - .5, 5):
                c = (x + k * r, y + .02 * r - .08 * abs(k))
                line3(o, [c, (c[0] + .20 * r * math.cos(a), c[1] + .20 * r * math.sin(a))], (.012, .004), z + .25, '#064038')
    return o


def ox() -> Silk:
    """The old ox of the Cowherd, resting, looking right. About 4 long. It breathes: the fourth channel is its belly."""
    o = Silk()
    o.code = lambda v: np.clip(1 - np.hypot((v[:, 0] + .4) / 1.5, (v[:, 1] - .9) / 1.0), 0, 1)
    hide = lambda y0, y1, s=0: dye('#a8501c', '#ffd08a', (.1, 1), (y0, y1), '#6a2414', .45, s)
    rod(o, [(-1.75, 1.0), (-2.15, .75), (-2.2, .2)], (.06, .048, .036), '#a8501c', '#ffb060', 3)
    pillow(o, oval(-2.2, .05, .12, .24), dye('#5a2414', '#b0603a'), .08, .02, wires=.014, sub=3)
    pillow(o, [(-1.75, .10), (-1.95, .75), (-1.6, 1.35), (-.7, 1.50), (.2, 1.62), (.95, 1.55), (1.25, .95), (1.05, .25), (.4, .0), (-1.0, -.02)], hide(0, 1.6), .55, 0, [[(-.9, 1.46), (-1.1, .8), (-.95, .05)], [(.1, 1.6), (.0, .8), (.15, .05)], [(-1.7, .9), (-1.2, .75)]], .018)
    for x in (-1.45, .55):
        pillow(o, [(x - .30, .28), (x + .35, .34), (x + .85, .12), (x + .80, -.10, 1), (x - .20, -.12, 1)], hide(-.1, .4, 3), .16, .46, wires=.016)
    pillow(o, [(.75, 1.75), (1.2, 2.05), (1.75, 1.95), (2.10, 1.50), (2.42, 1.18), (2.36, .92), (1.95, .88), (1.50, 1.05), (1.05, 1.15)], hide(.9, 2.0, 5), .34, .40, [[(1.3, 2.0), (1.6, 1.4), (1.5, 1.08)]], .018)
    pillow(o, oval(2.22, 1.05, .24, .20, .3, 9), dye('#ffc09a', '#fff0d8'), .14, .62, wires=.014, sub=3)
    o.ball((1.72, 1.55, .80), (.07, .085, .04), np.array([.012, .004, .007]), 10, 6)
    o.ball((1.745, 1.585, .835), (.024, .028, .012), np.ones(3), 6, 4)
    pillow(o, [(1.02, 1.80), (.55, 1.88), (.30, 1.62), (.72, 1.52)], hide(1.4, 1.9, 7), .10, .70, wires=.014)
    rod(o, [(1.25, 2.0, .5), (1.05, 2.45, .5), (1.40, 2.85, .5)], (.13, .10, .02), '#ffdf9a', '#fff8e0', 3)
    rod(o, [(1.62, 1.98, .3), (1.85, 2.40, .3), (2.30, 2.55, .3)], (.12, .09, .02), '#ffdf9a', '#fff8e0', 3)
    pillow(o, [(-.92, 1.48, 1), (-.35, 1.60), (.18, 1.63, 1), (.30, .72, 1), (-.35, .60), (-1.02, .66, 1)], dye('#c01c4a', '#ff7a4a', (0, 1), (.6, 1.6), '#6a0c3a', .4, 2), .14, .52, wires=.016)      # festive blanket
    for q, w in ((.86, .05), (.76, .02)):
        band(o, [(-.36 + (x + .36) * q, 1.10 + (y - 1.10) * q) for x, y in ((-.92, 1.48), (.18, 1.60), (.28, .74), (-.35, .62), (-1.0, .68), (-.92, 1.48))], [w] * 6, '#ffb42a', '#fff0a0', .70, .006, deep=.0, sub=3)
    for k in range(6):
        a = k * math.tau / 6
        pillow(o, oval(-.36 + .20 * math.cos(a), 1.10 + .20 * math.sin(a), .13, .10, a, 7), dye('#ffd0e0', '#ffffff'), .05, .70, wires=.008, sub=2)
    pillow(o, oval(-.36, 1.10, .11, .11, 0, 7), dye('#ffb42a', '#fff4b0'), .05, .76, wires=.008, sub=2)
    for x in np.linspace(-.95, .22, 6):
        line3(o, [(x, .68), (x + .01, .46)], (.030, .012), .70, '#ffc04a')
    band(o, [(.72, 1.70), (.62, 1.20), (.92, .78), (1.30, .95)], (.09, .10, .10, .08), '#ff3a5a', '#ff9a5a', .86, .012, deep=.05)
    pillow(o, oval(.92, .62, .17, .19), dye('#ffb42a', '#fff4b0'), .13, .92, [[(.92, .75), (.92, .46)]], wires=.014, sub=3)
    return o


def loom() -> Silk:
    """The loom of the Weaver Girl. The silk on it runs over the edge of the rock as a waterfall of colours."""
    o, wood = Silk(), ('#a0381c', '#ffb050')
    o.code = 0.0
    for x in (-1.3, 1.3):
        rod(o, [(x, -.1), (x, 1.4), (x, 2.7)], (.12, .10, .10), *wood, 4, sub=2)
        pillow(o, oval(x, 2.84, .17, .17), dye('#ffb42a', '#fff4b0'), .12, 0, wires=.014, sub=3)
    for y in (.45, 1.5, 2.5):
        rod(o, [(-1.5, y), (0, y), (1.5, y)], (.085, .085, .085), *wood, 5, sub=2)
    for i, x in enumerate(np.linspace(-1.0, 1.0, 15)):
        line3(o, [(x, 2.45), (x, .5)], .014, .10, ('#ffe08a', '#ff9ac0', '#9ae8ff')[i % 3])
    return o


def silk_fall(points: list, width: float, z: float, seed: int = 0) -> Silk:
    """Seven colours of silk side by side, flowing down."""
    out, p = Silk(), np.array(points, float)
    for i, c in enumerate(SILKS):
        k, o = (i - 3) / 3, Silk()
        o.code = 0.0
        q = p + np.column_stack([k * width * np.linspace(.8, 1.25, len(p)), .10 * np.sin(np.arange(len(p)) * 1.7 + i)])
        band(o, q.tolist(), [width * .19] * len(p), c, c, z + .05 * (i % 2), .014, .15, seed + i, sub=5)
        for v, w in zip(o.v, o.way):
            w[:] = np.column_stack([np.full(len(v), i * .9), points[0][1] + 1 - v[:, 1]])
        out.put(o)
    return out


def shores() -> Silk:
    """What every screen shows: tall rocks on both sides, lower ones in the river, the loom and its silk."""
    o = Silk()
    for part, at, flip in ((mountain(3.4, 25, 'plum', 'sea', 4), (-12.6, FOOT, -2.0), False), (mountain(3.4, 25, 'sea', 'plum', 9), (12.6, FOOT, -2.0), False),
                           (mountain(2.4, 15.6, 'leaf', 'fire', 7), (-5.7, FOOT, 1.8), False), (mountain(2.3, 14.6, 'plum', 'leaf', 17), (6.2, FOOT, 1.8), False),
                           (ledge(3.4, 21.5, 'dawn', 'leaf', 5), (-9.0, FOOT, .2), True), (ledge(2.7, 21.2, 'dawn', 'leaf', 13), (9.3, FOOT, .2), False)):
        o.put(part, at, flip=flip)
    o.put(loom(), (8.9, -8.75, .8), scale=.86)
    return o.put(silk_fall([(8.9, -8.0), (8.7, -9.9), (7.4, -11.6), (6.7, -14.2), (5.7, -17.4), (4.3, -21.4), (3.2, -27.5)], .82, 3.0, 3))


def models() -> dict[str, Silk]:
    with detail(.85):
        return {'shores': shores(), 'pine': pine(), 'ox': ox()}
