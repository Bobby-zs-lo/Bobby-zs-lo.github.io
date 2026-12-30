"""The violinist, an original character: a young man in a long midnight coat with copper hair. One unit tall, front is +z.

Each part is drawn at its own joint (src/angel/player.ts): coat with legs from the ground, face at the middle of the head, arms
hanging down along -y, the violin along +y from its chin rest, the bow along +y from its frog."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, unit
from geo import Geo as OpenGeo             # never turns a sheet around by itself
from geo import hx, mix
from shapes import Geo, spline, sweep
from star import keeper

COAT, COAT2, LINING = hx('#2c3a78'), hx('#0d1233'), hx('#c8a04a')
SLEEVE, SLEEVE2, BOOT = hx('#3c4c96'), hx('#0d1233'), hx('#241a20')
WOOD, WOOD2, EBONY, HAIR, HAIR2 = hx('#c8602a'), hx('#7a2a12'), hx('#1a1218'), hx('#7a2a14'), hx('#ff9a4a')
SONG, UPPER, FORE = hx('#ffd27a'), .215, .235
AROUND, FOLDS, WIND = 78, 13, -1.0


def pleated(g: Geo, profile: list, light: np.ndarray, dark: np.ndarray) -> None:
    """Cloth around the body in folds. profile: height, half width, half depth, depth of the folds, middle z."""
    s, q = spline(profile, 2), np.linspace(0, math.tau, AROUND, endpoint=False)
    v, c = [], []
    for y, rx, rz, deep, cz in s:
        wave = np.abs(np.cos((q * FOLDS + 1.3 * np.sin(q * 3 + y * 5)) / 2)) ** .7
        k = 1 + deep * (wave - .5) * 2
        v.append(np.stack([np.sin(q) * rx * k, np.full(AROUND, y), cz + np.cos(q) * rz * k], -1))
        c.append(mix(dark, light, np.clip(.25 + .8 * wave, 0, 1)[:, None]))
    f = [[(i + 1) * AROUND + j, (i + 1) * AROUND + (j + 1) % AROUND, i * AROUND + (j + 1) % AROUND, i * AROUND + j] for i in range(len(v) - 1) for j in range(AROUND)]
    OpenGeo.add(g, np.vstack(v), f, np.vstack(c), True)


def blown(v: np.ndarray) -> np.ndarray:
    """The wind lifts the coat to one side."""
    t = np.clip((.56 - v[:, 1]) / .40, 0, 1.2) ** 1.7
    return v + np.stack([WIND * .13 * t, .035 * t * np.sin(v[:, 0] * 14 + 1), -.09 * t], -1)


def coat(k: Kit) -> None:
    """Fitted at the waist, wide below the knee, with a golden edge and lining."""
    g = Geo()
    pleated(g, [(.862, .040, .036, 0, 0), (.835, .104, .058, .01, 0), (.74, .110, .070, .02, 0), (.60, .086, .062, .03, 0), (.50, .100, .076, .06, 0), (.34, .138, .112, .12, -.012), (.17, .176, .150, .16, -.030)], COAT, COAT2 * 1.4)
    pleated(g, [(.172, .168, .142, .16, -.030), (.36, .122, .096, .12, -.012)], LINING, LINING * .4)
    g.v = [blown(v) for v in g.v]
    k['cloth'].merge(g)
    a = np.linspace(0, math.tau, 92)
    r = 1 + .16 * (np.abs(np.cos((a * FOLDS + 1.3 * np.sin(a * 3 + .17 * 5)) / 2)) ** .7 - .5) * 2
    sweep(k['gold'], blown(np.stack([np.sin(a) * .176 * r, np.full(92, .170), -.030 + np.cos(a) * .150 * r], -1)), np.full(92, .0042), GOLD, 1, 5)
    b = np.linspace(0, math.tau, 25)
    sweep(k['gold'], np.stack([np.sin(b) * .092, np.full(25, .588), np.cos(b) * .067], -1), np.full(25, .009), GOLD, 1, 6)
    c = np.linspace(-2.5, 2.5, 18) + math.pi
    for i in range(3):                                                         # stand-up collar
        sweep(k['cloth' if i < 2 else 'gold'], np.stack([np.sin(c) * (.050 + .006 * i), np.full(18, .862 + .014 * i), np.cos(c) * (.046 + .006 * i)], -1), np.full(18, .011 if i < 2 else .0045), COAT if i < 2 else GOLD, 1, 6)
    for s in (-1, 1):                                                          # epaulettes, and seams on the back
        k['gold'].ball((s * .118, .832, 0), (.040, .014, .040), GOLD, 12, 6, tilt=(0, -s * .5))
        sweep(k['gold'], [(s * .050, .82, -.058), (s * .042, .70, -.072), (s * .034, .60, -.064)], (.003, .003, .003), GOLD, 4, 4)


def legs(k: Kit) -> None:
    for s in (-1, 1):
        sweep(k['dark'], [(s * .050, .46, 0), (s * .056, .26, .006), (s * .060, .10, -.004)], (.052, .038, .030), COAT2, 4, 10)
        sweep(k['dark'], [(s * .060, .24, .004), (s * .060, .06, -.004), (s * .061, .024, .014), (s * .064, .016, .070)], (.036, .029, .024, .014), BOOT, 4, 10)
        sweep(k['gold'], [(s * .060 + .038 * math.sin(q), .236, .004 + .038 * math.cos(q)) for q in np.linspace(0, math.tau, 13)], np.full(13, .0045), GOLD, 1, 4)


def head() -> Kit:
    """Face, and combed-back hair to the collar: every lock follows the head and lifts off its end into the wind."""
    k, rng, mid = Kit(), np.random.default_rng(3), np.array([0, .014, -.008])
    keeper.face(k['skin'], 1.06)
    k['hair'].ball(mid, (.063, .069, .067), HAIR, 14, 9)
    for _ in range(130):
        b, end = rng.uniform(-2.75, 2.75), rng.uniform(1.15, 2.15)             # around the head (0 is the back), and how far down it goes
        h = np.linspace(rng.uniform(.05, .55), end, 7)
        skull = np.stack([np.sin(b) * np.sin(h) * .064, np.cos(h) * .072, -np.cos(b) * np.sin(h) * .069], -1)
        free = np.clip((np.linspace(0, 1, 7) - .55) / .45, 0, 1)[:, None] ** 1.5
        path = mid + skull * (1.02 + .10 * rng.random()) + free * (np.array([-.052, -.022, -.030]) + skull * .55) * rng.uniform(.6, 1.5)
        tone = rng.random() ** 1.6
        keeper.strand(k['hair'], path, unit(skull[3]), rng.uniform(.012, .018), mix(HAIR, HAIR2, tone * .55), mix(HAIR, HAIR2, .10 + .8 * tone))
    return k


def upper_arm() -> Kit:
    k = Kit()
    sweep(k['cloth'], [(0, .01, 0), (0, -UPPER * .5, 0), (0, -UPPER, 0)], (.041, .038, .036), SLEEVE, 3, 14, sleeve_paint)
    sweep(k['gold'], [(0, -UPPER * t, 0) for t in (.36, .43, .50)], np.full(3, .040), GOLD, 1, 12)
    return k


def sleeve_paint(t: float, n: np.ndarray) -> np.ndarray:
    return mix(SLEEVE2, SLEEVE, (np.abs(np.sin(np.arange(len(n)) * math.tau / len(n) * 4 + t * 3)) ** .6)[:, None])


def fore_arm() -> Kit:
    """Sleeve with a golden cuff, and a hand whose fingers close around what it holds."""
    k = Kit()
    sweep(k['cloth'], [(0, 0, 0), (0, -FORE * .55, 0), (0, -FORE * .84, 0)], (.036, .031, .039), SLEEVE, 3, 14, sleeve_paint)
    sweep(k['gold'], [(0, -FORE * t, 0) for t in (.80, .84, .87)], (.038, .041, .040), GOLD, 1, 12)
    sweep(k['skin'], [(0, -FORE * .7, 0), (0, -FORE, 0)], (.017, .015), keeper.SKIN, 1, 8)
    k['skin'].ball((0, -FORE - .010, 0), (.018, .021, .015), keeper.SKIN, 8, 6)
    for i in range(4):
        x = (i - 1.5) * .0085
        sweep(k['skin'], [(x, -FORE - .020, .004), (x, -FORE - .036, .012), (x, -FORE - .030, .026)], (.0056, .0050, .0036), keeper.SKIN, 1, 5)
    return k


def violin() -> Kit:
    """Lies along +y from the chin rest at the origin, its strings look to +z."""
    k = Kit()
    outline = spline([(0, 0), (.062, .012), (.082, .050), (.068, .086), (.050, .112), (.052, .134), (.062, .160), (.054, .196), (0, .212)], 4)
    o = np.vstack([outline, (outline * [-1, 1])[::-1][1:-1]])
    n, inner = len(o), (o - [0, .105]) * .86 + [0, .105]
    v = np.vstack([np.column_stack([q, np.full(n, z)]) for q, z in ((inner, -.019), (o, -.014), (o, .014), (inner, .021))])
    f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(3) for j in range(n)] + [list(range(n))[::-1], [3 * n + j for j in range(n)]]
    k['wood'].add(v, f, np.vstack([np.tile(c, (n, 1)) for c in (WOOD2, WOOD2, WOOD2, WOOD)]), False)
    k['dark'].box((0, .245, .024), (.017, .19, .012), EBONY, bevel=.003); k['dark'].box((0, .040, .028), (.022, .062, .008), EBONY, bevel=.003)
    sweep(k['wood'], [(0, .20, .010), (0, .33, .012), (0, .352, .006), (0, .356, -.010), (0, .342, -.012)], (.011, .010, .011, .011, .006), WOOD2, 3, 8)
    k['wood'].box((0, .098, .032), (.036, .005, .022), WOOD, bevel=.001)
    for i in range(4):
        x = (i - 1.5) * .0052
        k['light'].tube((x * 1.4, .060, .032), (x, .330, .031), .0012, .0012, SONG, 4, False)
    for s in (-1, 1):
        k['dark'].tube((s * .034, .118, .0215), (s * .026, .082, .0215), .0030, .0030, EBONY, 5)
        k['dark'].tube((0, .335, .004), (s * .028, .340, .004), .004, .005, EBONY, 5)
    return k


def bow() -> Kit:
    """Held at the frog at the origin; the stick runs along +y, the hair looks to -z."""
    k = Kit()
    sweep(k['wood'], [(0, -.03, 0), (0, .14, -.006), (0, .30, -.004), (0, .43, .004)], (.0045, .0042, .0038, .0034), WOOD2, 5, 6)
    k['light'].tube((0, .0, -.016), (0, .425, -.014), .0022, .0022, mix(SONG, 1, .5), 5, False)
    k['dark'].box((0, .002, -.009), (.008, .034, .016), EBONY, bevel=.002); k['dark'].box((0, .428, -.006), (.007, .010, .020), EBONY, bevel=.002)
    return k


def parts() -> dict[str, Kit]:
    body = Kit()
    coat(body); legs(body)
    return {'coat': body, 'face': head(), 'violin': violin(), 'bow': bow(), 'upper': upper_arm(), 'fore': fore_arm()}
