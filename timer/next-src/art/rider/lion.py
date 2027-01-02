"""One great cat, twice: the war lion of the pyramid kings, and the lion of the burning earth, cooled lava with a mane of flames.
It stands as in src/rider/skeletons.json, whose numbers are for a size of one; everything here is made that size and then enlarged."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, spike, unit
from geo import Geo, hx, mix, noise2
from rider.hair import Style, cards, grown, tail, worn
from rider.skin import Body, Piece, belt, dressed, hem, line_through, rimmed, sheet, striped
from shapes import spline, sweep

SIZE = 1.3
SAND, CREAM, UMBER = hx('#e0a050'), hx('#ffe6b8'), hx('#8a4a22')
ROCK, ROCK2, FIRE, EMBER, HOT = hx('#5c3a42'), hx('#1a0e18'), hx('#ff8a1e'), hx('#b81a16'), hx('#ffcb52')
LAPIS, LAPIS2, TURQ, CARNELIAN = hx('#1f4fc0'), hx('#0c1f5e'), hx('#1cc4b8'), hx('#d8442a')


def shape() -> Geo:
    g = Geo()
    s_ = lambda p, r, seg=26: sweep(g, p, r, SAND, 8, seg)
    s_([(0, 1.25, -1.24), (0, 1.25, -1.00), (0, 1.16, -.45), (0, 1.16, .10), (0, 1.25, .55), (0, 1.34, .86)], (.14, .27, .245, .30, .35, .26))
    s_([(0, 1.36, .70), (0, 1.54, 1.00), (0, 1.64, 1.20)], (.30, .25, .21))
    g.ball((0, 1.70, 1.28), (.180, .170, .190), SAND, 24, 16)                   # skull
    s_([(0, 1.82, 1.32), (0, 1.78, 1.48), (0, 1.71, 1.66)], (.090, .070, .058))
    g.ball((0, 1.655, 1.55), (.115, .080, .150), SAND, 20, 14)
    s_([(0, 1.58, 1.28), (0, 1.47, 1.44), (0, 1.42, 1.57)], (.115, .082, .062))
    for s in (-1, 1):
        g.ball((s * .060, 1.620, 1.640), (.064, .056, .078), SAND, 16, 12)
        g.ball((s * .140, 1.640, 1.34), (.066, .100, .110), SAND, 16, 12)
        g.ball((s * .090, 1.800, 1.455), (.062, .034, .050), SAND, 14, 10)
        g.ball((s * .155, 1.885, 1.24), (.056, .076, .032), SAND, 14, 10)
        g.ball((s * .155, 1.24, -.98), (.17, .26, .30), SAND, 20, 14)
        g.ball((s * .20, 1.27, .60), (.17, .31, .26), SAND, 20, 14)
        s_([(s * .21, 1.24, .62), (s * .21, .96, .55), (s * .205, .72, .57), (s * .20, .46, .60), (s * .20, .28, .61), (s * .20, .12, .63)], (.20, .165, .118, .098, .084, .092), 20)
        g.ball((s * .20, .085, .74), (.125, .085, .165), SAND, 16, 10)
        s_([(s * .17, 1.20, -.96), (s * .20, .86, -.78), (s * .195, .66, -.95), (s * .19, .46, -1.13), (s * .185, .28, -1.11), (s * .18, .12, -1.06)], (.24, .175, .118, .084, .072, .080), 20)
        g.ball((s * .18, .075, -.94), (.115, .078, .155), SAND, 16, 10)
    s_([(0, 1.27, -1.26), (0, 1.20, -1.62), (0, 1.03, -2.02), (0, 1.05, -2.40)], (.075, .054, .044, .036), 12)
    g.v = [v * SIZE for v in g.v]
    return g


def _sand(v: np.ndarray, n: np.ndarray) -> np.ndarray:
    v = v / SIZE
    c = mix(SAND, CREAM, np.clip(-n[:, 1:2] * .9 + .1, 0, 1))
    c = mix(c, UMBER, np.clip(n[:, 1:2] * .7 - .25, 0, 1) * (v[:, 1:2] > .9))
    return c * (.86 + .28 * noise2(v[:, 2] * 9, v[:, 1] * 9 + v[:, 0] * 6, 4))[:, None]


def body(hot: bool) -> Body:
    return Body('cat', shape(), .030, 5200, (lambda v, n: mix(ROCK2, ROCK, noise2(v[:, 2] * 5, v[:, 1] * 5 + v[:, 0] * 4, 6)[:, None])) if hot else _sand)


def face(b: Body, hot: bool) -> list[Piece]:
    k, jaw = Kit(), Kit()
    k['dark'].ball((0, 1.705, 1.722), (.052, .032, .026), hx('#14080e'), 10, 7)
    for s in (-1, 1):
        k['light'].ball((s * .094, 1.752, 1.512), (.032, .020, .020), hx('#fff0a8') if hot else hx('#ffd24a'), 10, 6)
        spike(k['bone'], (s * .062, 1.605, 1.680), (s * .058, 1.490, 1.700), .021, hx('#ffe9c0'), seg=6)
        spike(jaw['bone'], (s * .046, 1.44, 1.60), (s * .050, 1.535, 1.625), .017, hx('#ffe9c0'), seg=6)
    for q in (k, jaw):
        for g in q.values():
            g.v = [v * SIZE for v in g.v]
    return dressed(b, k, 'head') + dressed(b, jaw, 'jaw')


def claws(b: Body, tone: np.ndarray, end: np.ndarray) -> list[Piece]:
    out = []
    for s, mark in ((1, '+'), (-1, '-')):
        for bone, at in (('hoof', (.20, .075, .87)), ('heel', (.18, .068, -.81))):
            k = Kit()
            for x in (-.075, -.026, .026, .075):
                p = np.array([s * at[0] + x, at[1], at[2] - abs(x) * .5])
                spike(k['horn'], p * SIZE, (p + [x * .1, -.060, .075]) * SIZE, .026, tone, end, seg=5, sub=2)
            out += dressed(b, k, bone + mark)
    return out


def mane(b: Body, tones: tuple, n: int, long: tuple, kind: str, finish: str, wide: tuple, style: Style, seed: int = 8) -> list[Piece]:
    """Around the head, over the shoulders and down the breast: long soft hair in layers, blown back by the ride."""
    rng, m = np.random.default_rng(seed), 9
    line = spline([(0, 1.20, .42), (0, 1.44, .78), (0, 1.62, 1.12), (0, 1.68, 1.25)], 10)
    d, a = np.sort(rng.random(n)), np.mod(np.arange(n) * 2.399963, math.tau) - math.pi
    a = a * .87
    j = (d * (len(line) - 1)).astype(int)
    axis = unit(np.gradient(line, axis=0))[j]
    up = unit(np.array([0, 1, 0]) - axis * axis[:, 1:2]); side = np.cross(axis, up)
    out = up * np.cos(a)[:, None] + side * np.sin(a)[:, None]
    root = b.onto((line[j] + out * 1.2) * SIZE, -out)[0] - out * .012
    L = rng.uniform(*long, n) * (1 - .22 * np.abs(a) / 2.7) * (.80 + .20 * d)
    locks = grown(root, out * 1.0 + [0, .12, -.45] + axis * .35 * d[:, None], out, L * SIZE, m, style, rng, b)
    parts = [worn(b, cards(locks, rng.uniform(*wide, n) * SIZE, tones, rng), m, finish, kind)]
    tuft = tail(b, np.array([0, 1.045, -2.30]) * SIZE, .035, n // 6, 8, (.55, .85), tuple(np.multiply(wide, SIZE)), tones, rng, finish, kind, ('tuft', 'tuft'), Style(.55, .8, .4, 1.0, .01, .02, .5, 5, 9), .12, (.5, 1, 1, .8, .3))
    return [*parts, tuft]


def seat(b: Body, tones: tuple, cloth: tuple | None, metal: np.ndarray = GOLD) -> list[Piece]:
    k, made = Kit(), []
    s = np.linspace(-1, 1, 19)[None, :, None]
    if cloth:
        p, out = belt(b, (.62, -.92), 1.52, (1.45, 1.45), 12, 23, .026)
        v = np.linspace(-1, 1, 23)[None, :]
        c = striped(cloth[0], cloth[1], v * 5.5 + .25) * np.ones((12, 1, 1))
        c = np.where((np.abs(v) > .86)[..., None], cloth[2], c)
        sheet(k['cloth'], p, c, out); rimmed(k['gold'], p, .014, metal)
        for e in (0, -1):
            made += hem(b, line_through(p[:, e].tolist(), 25), .30, (cloth[1], cloth[0]), folds=5, rows=5, flare=.06, seed=1)
    p, out = belt(b, (.40, -.44), 1.52, (1.0, 1.0), 7, 19, .050 + .030 * np.linspace(-1, 1, 7)[:, None] ** 2 * np.ones((1, 19)))
    sheet(k['leather'], p, mix(tones[0], tones[1], np.abs(s)), out); rimmed(k['gold'], p, .013, metal)
    a = np.linspace(-1.0, 1.0, 13)
    for z, high, lean in ((-.46, .25, -.14), (.42, .17, .06)):
        q = np.stack([np.sin(a) * .30, 1.76 + np.cos(a) * high, z + lean * np.cos(a)], -1)
        sweep(k['leather'], q, .028 + .024 * np.cos(a), tones[1], 1, 8); sweep(k['gold'], q + [0, .040, 0], np.full(13, .014), metal, 1, 5)
    for x in (-1, 1):
        sweep(k['leather'], [(x * .36, 1.70, -.05), (x * .50, 1.54, -.12), (x * .555, 1.46, -.14)], (.016,) * 3, tones[1], 3, 5)
        k['gold'].box((x * .555, 1.37, -.14), (.14, .020, .10), metal, bevel=.005)
        c = np.linspace(-.3, math.pi + .3, 9)
        sweep(k['gold'], np.stack([x * .555 + np.cos(c) * .066, 1.395 + np.sin(c) * .085, np.full(9, -.14)], -1), np.full(9, .012), metal, 1, 5)
    return made + dressed(b, k)


def war(b: Body) -> list[Piece]:
    """Gold, lapis and turquoise of the pyramid kings."""
    k = Kit()
    for i, tone in enumerate((LAPIS, GOLD, TURQ, CARNELIAN)):                  # the great collar
        s, t = np.meshgrid(np.linspace(-1, 1, 33), np.linspace(0, 1, 3))
        r = .74 - .085 * (i + t)
        axis = np.stack([0 * s, 1.62 + .55 * (.74 - r), .72 + 1.0 * (.74 - r)], -1)
        a = s * 1.95
        p, out = b.wrap(axis, np.stack([np.sin(a), np.cos(a), 0 * a], -1), .050 - .004 * i, 1.2)
        sheet(k['gold' if i == 1 else 'gem' if i == 2 else 'leather'], p, tone, out)
        rimmed(k['gold'], p, .010, sides='ns')
    s, t = np.meshgrid(np.linspace(-1, 1, 41), np.linspace(0, 1, 9))           # wings of the sun over the quarters
    feather = .5 + .5 * np.abs(np.sin(s * math.pi * 3.5))
    a = s * 1.15 * (1 - .25 * t ** 2)
    far = -.94 - (.30 + .34 * (1 - np.abs(s)) ** .7) * t * (.72 + .28 * feather)
    p, out = b.wrap(np.stack([0 * s, 1.50 + 0 * s, far], -1), np.stack([np.sin(a), np.cos(a), 0 * a], -1), .034)
    tone = np.where((t < .30)[..., None], GOLD, np.where((t < .62)[..., None], TURQ, LAPIS)) * (.55 + .45 * feather)[..., None]
    sheet(k['leather'], p, tone, out); rimmed(k['gold'], p, .014)
    for row in (3, 5):
        sweep(k['gold'], p[row], np.full(41, .009), GOLD, 1, 4)
    k['gem'].ball(p[1, 20] + [0, .01, -.02], (.10, .045, .10), CARNELIAN, 12, 6)
    made = dressed(b, k) + seat(b, (hx('#6a2430'), hx('#2c0c1a')), (LAPIS, LAPIS2, GOLD))
    for s, mark in ((1, '+'), (-1, '-')):                                      # rings on all four legs
        for bone, at, r in (('shank', (.20, .30, .61), .098), ('fore', (.205, .62, .585), .122), ('hank', (.185, .30, -1.11), .086)):
            q = Kit()
            for o in (-.035, .035):
                a = np.linspace(0, math.tau, 15)
                sweep(q['gold'], np.stack([s * at[0] + np.cos(a) * r, at[1] + o + 0 * a, at[2] + np.sin(a) * r], -1) * SIZE, np.full(15, .018), GOLD, 1, 5)
            made += dressed(b, q, bone + mark)
    f = Kit()                                                                  # a golden cobra over the brow
    sweep(f['gold'], np.array([(0, 1.86, 1.22), (0, 1.92, 1.40), (0, 1.90, 1.47), (0, 1.99, 1.52), (0, 2.07, 1.48), (0, 2.10, 1.53)]) * SIZE, np.array([.020, .028, .022, .046, .030, .012]) * SIZE, GOLD, 4, 7)
    f['gem'].ball(np.array([0, 2.0, 1.565]) * SIZE, np.array([.022, .030, .014]) * SIZE, TURQ, 8, 6)
    return made + dressed(b, f, 'head') + mane(b, (hx('#5a2414'), hx('#b8541e'), hx('#ffc45a')), 420, (.85, 1.45), 'hair', 'hair', (.026, .046), Style(.50, 1.10, .34, .95, .030, .20, .36, 4, 2.2)) + face(b, False) + claws(b, hx('#4a2a20'), hx('#f0d8b0'))


def lava(b: Body) -> list[Piece]:
    k = Kit()
    for z, y in ((.42, 1.56), (-.42, 1.52)):                                   # a chain that the fire cannot melt
        a = np.linspace(-math.pi, math.pi, 25)
        p, out = b.wrap(np.stack([0 * a, 0 * a + y, 0 * a + z], -1)[None], np.stack([np.sin(a), np.cos(a), 0 * a], -1)[None], .018)
        for i in range(24):
            k['gold'].tube(p[0, i], p[0, i + 1], .030, .018 if i % 2 else .030, GOLD, 5)
    spine = line_through([(0, 1.56, .42), (0, 1.52, -.35), (0, 1.55, -1.0)], 9)
    for i, q in enumerate(spine):                                              # plates of glass along the back
        if abs(q[2] * SIZE) > .55 or i == 0:
            p = b.onto(np.array([q * SIZE + [0, 1, 0]]), np.array([[0, -1., 0]]))[0][0]
            spike(k['dark'], p - [0, .05, 0], p + [0, .20, -.16], .085, ROCK2 * 1.5, hx('#ff7a20'), (0, .05, 0), 5, 3)
    rng, n = np.random.default_rng(12), 60
    z = rng.uniform(-1.15, -.42, n)
    root = b.onto(np.stack([rng.normal(0, .07, n), np.full(n, 3.), z * SIZE], -1), np.tile([0, -1., 0], (n, 1)))[0]
    L = rng.uniform(.18, .46, n)[:, None]
    locks = grown(root, np.tile([0., .9, -.5], (n, 1)), np.tile([1., 0, .2], (n, 1)), L[:, 0] * 1.3, 7, Style(-.35, 1.0, .6, 1.3, .03, .05, .4, 5, 5), rng, b)
    back = worn(b, cards(locks, rng.uniform(.035, .065, n), (HOT, HOT, FIRE), rng), 7, 'fire', 'flame')
    return dressed(b, k) + [back] + seat(b, (hx('#5a1c24'), hx('#2a0c14')), None) + mane(b, (HOT, HOT, FIRE), 380, (.80, 1.34), 'flame', 'fire', (.028, .048), Style(.24, 1.10, .36, .95, .030, .20, .36, 4, 2.2)) + face(b, True) + claws(b, hx('#ffb060'), hx('#fff0c0'))
