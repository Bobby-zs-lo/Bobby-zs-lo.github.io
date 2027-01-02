"""What has grown along the way, lives there or was made by ice and fire: forests, beasts, the sea floor, the burning earth."""
from __future__ import annotations

import math

import numpy as np
from rider.stock import BASE, GOLD, Stock, crown, heart, hx, mix, pole, quads, ring, rock, surface, turned, unit
from shapes import sweep

AUTUMN = (hx('#8a2c1c'), hx('#d84a2a'), hx('#f0822a'), hx('#ffd06a'))
OLIVE = (hx('#3a5a4a'), hx('#6a8a5a'), hx('#a8b87a'), hx('#e8f0c0'))
GREEN = (hx('#14523a'), hx('#2f8a48'), hx('#4fae48'), hx('#d0f070'))
BARK, GOLDEN = hx('#4a2a30'), 2.399963


def _ray(n: int, turn: float = 0) -> tuple[np.ndarray, np.ndarray]:
    a = np.arange(n) * math.tau / n + turn
    return a, np.stack([np.sin(a), 0 * a, np.cos(a)], -1)


# ── autumn ──────────────────────────────────────────────────────────────────
def tree(k: Stock) -> None:
    rng = np.random.default_rng(1)
    sweep(k['wood'], [(0, BASE, 0), (.1, 1.2, 0), (-.05, 3.0, .1), (.1, 5.0, 0)], (.52, .36, .28, .18), BARK, 2, 6)
    for a, h in ((.6, 3.1), (2.9, 2.7), (4.6, 3.4)):
        pole(k['wood'], (0, h - .6, 0), (math.sin(a) * 1.5, h + .9, math.cos(a) * 1.5), .16, .08, BARK, 4)
    crown(k, rng, (0, 5.5, 0), (3.0, 2.5, 3.0), 128, AUTUMN, .42)
    crown(k, rng, (.9, 7.5, .3), (1.9, 1.6, 1.9), 56, AUTUMN, .48)


def bush(k: Stock) -> None:
    crown(k, np.random.default_rng(2), (0, .55, 0), (2.3, 1.7, 2.3), 92, AUTUMN, .42)


# ── the south ───────────────────────────────────────────────────────────────
def cypress(k: Stock) -> None:
    n, rng = 78, np.random.default_rng(3)
    turned(k, 'leaf', [(.6, BASE), (.85, 1.5), (.72, 4.5), (.3, 8.6), (.02, 9.6)], hx('#12402e') * .7, 6)
    y, a = np.linspace(.2, 9.0, n), np.arange(n) * GOLDEN
    r = .98 * np.sin(np.clip(1 - y / 10.2, 0, 1) ** .62 * math.pi * .62)
    d = np.stack([np.sin(a), 0 * a, np.cos(a)], -1)
    t = rng.random((n, 1))
    k.leaves('leaf', d * r[:, None] * .78 + np.stack([0 * y, y, 0 * y], -1), d * .26 + [0, 1, 0], d + [0, .25, 0], rng.uniform(1.2, 1.7, n), np.full(n, .28), mix(hx('#12402e'), hx('#2a6a44'), t), mix(hx('#2f7a4a'), hx('#8ab85a'), t), .05)


def olive(k: Stock) -> None:
    rng = np.random.default_rng(4)
    sweep(k['wood'], [(0, BASE, 0), (.15, .1, 0), (-.05, .9, 0)], (.30, .22, .14), hx('#6a5448'), 2, 5)
    crown(k, rng, (0, 1.35, 0), (1.75, 1.15, 1.75), 84, OLIVE, .42)


def palm(k: Stock) -> None:
    top = np.array([.7, 8.9, 0])
    sweep(k['wood'], [(0, BASE, 0), (.05, 2, 0), (.3, 5.4, 0), tuple(top)], (.34, .24, .19, .17), hx('#a8744a'), 2, 6, lambda t, ring_: np.tile(mix(hx('#7a4c34'), hx('#c8945c'), t), (len(ring_), 1)))
    for i in range(10):
        a = i * math.tau / 10 + .2 * (i % 2)
        d = np.array([math.sin(a), 0, math.cos(a)])
        t = np.linspace(.12, 1, 7)
        rib = top + d * (3.3 * t)[:, None] + np.array([0, 1, 0]) * ((1.5 - .5 * (i % 2)) * t - 2.5 * t ** 2.1)[:, None]
        way = unit(np.gradient(rib, axis=0)); side = np.cross(way, [0, 1, 0])
        for s in (-1, 1):
            k.leaves('leaf', rib, side * s + way * .8 - [0, .35, 0], np.cross(side, way) + side * s * .3, 1.10 * np.sin(np.clip(t * .92, 0, 1) ** .6 * math.pi) + .18, np.full(7, .21), hx('#2c7a4a'), hx('#b8d86a'), .1)
    for i in range(5):
        a = i * 1.257
        k['skin'].ball(top + [math.sin(a) * .25, -.25, math.cos(a) * .25], (.15, .18, .15), hx('#c8642a'), 5, 4)


# ── winter ──────────────────────────────────────────────────────────────────
def fir(k: Stock) -> None:
    rng, dark, snow = np.random.default_rng(5), hx('#1c4a5c'), hx('#f4faff')
    pole(k['wood'], (0, BASE, 0), (0, 3, 0), .30, .2, hx('#3a2a3c'), 5)
    for i, (y, r) in enumerate(((1.0, 2.5), (2.9, 2.05), (4.7, 1.6), (6.4, 1.15), (7.9, .7))):
        turned(k, 'leaf', [(r * .62, y, dark * .6), (.05, y + 2.2, dark)], dark, 7)
        n = 11 - i
        a, d = _ray(n, i * .7)
        t = rng.random((n, 1))
        k.leaves('leaf', d * r * .12 + [0, y + 1.35, 0], d * 1.0 - [0, .78, 0], d * .5 + [0, 1, 0], r * rng.uniform(1.02, 1.28, n), np.full(n, r * .30), mix(dark, hx('#2f6a7a'), t), mix(snow, hx('#c8e0ff'), t * .5), .12)
    heart(k, 'skin', (0, 9.5, 0), (.14, .5, .14), snow, 5, 4)


def ice(k: Stock) -> None:
    for x, z, r, h, lean, seed in ((0, 0, 1.15, 8.5, .05, 1), (1.05, .4, .75, 5.6, .28, 2), (-.95, .5, .70, 4.6, -.30, 3), (.2, -1.0, .62, 3.8, .1, 4), (-.5, 1.2, .5, 2.7, -.2, 5)):
        g = Stock(); rock(g, 'ice', [(r * .75, BASE), (r, h * .30), (r * .8, h * .74), (.02, h)], (hx('#5aa8e8'), hx('#eafcff')), 6, .16, seed)
        s, (pos, nrm, col, tri), *_ = g.rows[0]
        k.own(s, (pos + np.stack([np.maximum(pos[:, 1], 0) * lean + x, 0 * pos[:, 1], 0 * pos[:, 1] + z], -1), nrm, col, tri))


def drift(k: Stock) -> None:
    heart(k, 'skin', (0, -.4, 0), (3.0, 1.9, 2.5), hx('#eef6ff'), 11, 7, .35, 3)
    heart(k, 'skin', (1.3, -.5, .9), (1.6, 1.3, 1.5), hx('#dceaff'), 8, 5, .3, 5)
    for x, z, h in ((-1.0, .8, 1.5), (-.6, 1.1, 1.0)):
        rock(k, 'ice', [(.26, -.5), (.24, h * .6), (.02, h + .3)], (hx('#5aa8e8'), hx('#eafcff')), 5, .15, 2, (x, 0, z))


# ── the realm of giants ─────────────────────────────────────────────────────
def giant(k: Stock) -> None:
    rng, bark = np.random.default_rng(6), hx('#5a4038')
    sweep(k['wood'], [(0, BASE, 0), (.1, 1.5, 0), (0, 6, .2), (.2, 12, 0), (0, 15.5, 0)], (2.0, 1.15, .82, .72, .5), bark, 2, 8)
    _, d = _ray(6)
    for v in d:                                                                # roots like buttresses
        sweep(k['wood'], [v * .5 + [0, 3.4, 0], v * 1.4 + [0, 1.0, 0], v * 2.7 + [0, BASE, 0]], (.30, .34, .22), bark * .9, 2, 4)
    for a, h, far in ((.5, 11.2, 3.6), (2.6, 12.4, 3.8), (4.5, 10.4, 3.5)):
        at = np.array([math.sin(a) * far, h + 2.6, math.cos(a) * far])
        sweep(k['wood'], [(0, h - 1, 0), at * [.55, 1, .55] - [0, 1.2, 0], at], (.42, .30, .2), bark, 2, 5)
        crown(k, rng, tuple(at + [0, .4, 0]), (3.1, 1.6, 3.1), 66, GREEN, .44)
    crown(k, rng, (0, 17.6, 0), (4.3, 2.9, 4.3), 120, GREEN, .38)
    _, d = _ray(7, .4)
    for i, v in enumerate(d):                                                  # lianas
        x = v * (2.2 + .5 * (i % 3)) + [0, 14.6, 0]
        k.leaves('leaf', x[None], np.array([[.05, -1, 0]]), v[None], np.array([4.5 + 1.4 * (i % 3)]), np.array([.10]), GREEN[0], GREEN[2], 0)


def _fronds(k: Stock, top: np.ndarray, n: int, L: float, rng: np.random.Generator, pairs: int = 8, rise: float = .62) -> None:
    for i in range(n):
        a = i * math.tau / n + rng.uniform(-.2, .2)
        d, t, far = np.array([math.sin(a), 0, math.cos(a)]), np.linspace(.10, 1, pairs), L * rng.uniform(.85, 1.15)
        rib = top + d * (far * t)[:, None] + np.array([0, 1, 0]) * (far * (rise * t - .95 * t ** 2.2))[:, None]
        way = unit(np.gradient(rib, axis=0)); side = np.cross(way, [0, 1, 0])
        long = far * .30 * np.sin(np.clip(t * .95, 0, 1) ** .7 * math.pi) ** .8 + .05
        tone = mix(GREEN[1], GREEN[2], rng.random())
        for s in (-1, 1):
            k.leaves('leaf', rib, side * s + way * .6 - [0, .25, 0], np.cross(side, way) + side * s * .3, long, np.full(pairs, far * .078), tone, mix(tone, hx('#d8f07a'), .55), .12)


def treefern(k: Stock) -> None:
    rng = np.random.default_rng(7)
    sweep(k['wood'], [(0, BASE, 0), (.15, 3, 0), (0, 7.2, 0)], (.42, .28, .26), hx('#4a3430'), 2, 6)
    _fronds(k, np.array([0, 7.1, 0]), 11, 3.1, rng)
    _, d = _ray(5)
    sweep(k['leaf'], [(0, 7.1, 0), (.1, 8.0, .1), (.35, 8.3, .2), (.4, 8.0, .25)], (.10, .08, .06, .03), GREEN[2], 2, 4)


def fern(k: Stock) -> None:
    _fronds(k, np.array([0, .2, 0]), 10, 2.5, np.random.default_rng(8), 6, 1.95)


def longneck(k: Stock) -> None:
    """A peaceful giant that browses in the mist. It walks towards +z."""
    c, pale = hx('#5a7a7a'), hx('#c8b894')
    paint = lambda t, r: mix(mix(c, hx('#3a5a64'), np.clip(r[:, 1:2], 0, 1)), pale, np.clip(-r[:, 1:2], 0, 1) * .8)
    sweep(k['skin'], [(0, 3.4, -5.5), (0, 4.0, -3.9), (0, 5.2, -2.2), (0, 5.9, -.6), (0, 5.8, .9), (0, 6.3, 2.1), (0, 8.4, 3.1), (0, 11.2, 3.9), (0, 13.6, 4.7)], (.06, .34, .95, 1.55, 1.50, 1.02, .60, .42, .34), c, 3, 11, paint)
    sweep(k['skin'], [(0, 13.5, 4.6), (0, 13.9, 5.1), (0, 13.65, 5.9), (0, 13.5, 6.3)], (.36, .44, .30, .10), c, 3, 8, paint)
    for x, z, lean in ((.85, 1.4, .2), (-.85, 1.0, -.3), (.9, -1.5, -.3), (-.9, -1.1, .3)):
        sweep(k['skin'], [(x, 5.4, z), (x * 1.1, 3.0, z + lean), (x * 1.05, BASE, z - lean)], (.78, .48, .46), c, 3, 8)
    _, d = _ray(1)
    for i in range(9):
        z = -3.4 + .68 * i
        y = np.interp(z, [-3.9, -2.2, -.6, .9, 2.1], [4.3, 6.1, 7.45, 7.3, 7.3])
        k.leaves('skin', np.array([[0, y - .1, z]]), np.array([[0, 1., -.5]]), np.array([[1., 0, 0]]), np.array([.55]), np.array([.2]), hx('#c8643a'), hx('#ffb05a'), 0)


def flyer(k: Stock) -> None:
    """A pterosaur with a long crest; the scene lets its wings beat."""
    c = hx('#3a4a52')
    sweep(k['skin'], [(0, .1, 2.0), (0, .18, 1.1), (0, .12, .5), (0, 0, -.3), (0, -.05, -1.0)], (.03, .16, .13, .26, .05), c, 3, 7)
    sweep(k['skin'], [(0, .25, 1.1), (0, .7, .15)], (.11, .01), hx('#f0722a'), 2, 5)
    for s in (-1, 1):
        root, tip = np.array([[s * .1, .1, .75], [s * 1.6, .45, 1.1], [s * 2.9, .35, .55], [s * 4.5, .0, -.75]]), np.array([[s * .1, 0, -.75], [s * 1.5, .25, -.55], [s * 2.7, .22, -.35], [s * 4.5, .0, -.80]])
        p = np.stack([root, (root + tip) / 2 + [0, .08, 0], tip])
        surface(k, 'skin', p, mix(c, hx('#e08a5a'), np.array([.1, .7, .5])[:, None, None] * np.ones((1, 4, 1))), back=s > 0)


# ── the drowned world ───────────────────────────────────────────────────────
TEAL, CORAL, PINK, LILAC, GLOW = hx('#127a84'), hx('#ff6a5a'), hx('#ff8ac0'), hx('#a87aff'), hx('#8affea')


def lily(k: Stock) -> None:
    """A sea lily: an animal on a stalk, with arms like feathers."""
    sweep(k['leaf'], [(0, BASE, 0), (.25, 3, 0), (-.1, 6, .1), (0, 8.2, 0)], (.20, .13, .12, .16), hx('#c89aa8'), 2, 5)
    heart(k, 'skin', (0, 8.5, 0), (.42, .5, .42), PINK, 7, 5, 0)
    n, rng = 11, np.random.default_rng(9)
    a, d = _ray(n)
    for i in range(n):
        t = np.linspace(.05, 1, 6)
        curl = 1.0 + .5 * (i % 2)
        rib = np.array([0, 8.6, 0]) + d[i] * (1.75 * np.sin(t * curl * 1.15))[:, None] + np.array([0, 1, 0]) * (2.3 * t - .7 * (i % 2) * t * t)[:, None]
        way = unit(np.gradient(rib, axis=0)); side = np.cross(way, d[i])
        for s in (-1, 1):
            k.leaves('leaf', rib, side * s + way * .5, d[i] + side * s * .4, .62 * np.sin(np.clip(t * .9 + .05, 0, 1) * math.pi) + .12, np.full(6, .12), mix(CORAL, LILAC, (i % 3) / 2), mix(PINK, GLOW, t[:, None] * .9), .1)


def coral(k: Stock) -> None:
    rng = np.random.default_rng(10)
    for i in range(9):
        a, lean = i * GOLDEN, .25 + .75 * (i % 3) / 2
        d = np.array([math.sin(a), 0, math.cos(a)]) * lean
        mid, tip = d * .9 + [0, 1.1, 0], d * 1.45 + [0, 2.9 - lean * .9, 0]
        sweep(k['leaf'], [(0, -1, 0), tuple(mid), tuple(tip)], (.26, .17, .11), CORAL, 2, 5, lambda t, r: np.tile(mix(hx('#a83a6a'), hx('#ffb08a'), t), (len(r), 1)))
        for s in (-1, 1):
            e = unit(np.cross(d + 1e-3, [0, 1, 0])) * s
            pole(k['leaf'], tuple(mid), tuple(mid + e * .55 + d * .3 + [0, .9, 0]), .11, .07, mix(CORAL, hx('#ffc89a'), .5), 4)
        heart(k, 'glow', tuple(tip), (.14, .14, .14), hx('#ffe0c0'), 5, 4, 0)
    _, d = _ray(7, .3)
    k.leaves('leaf', d * 1.3 - [0, .5, 0], d * .55 + [0, 1, 0], d, rng.uniform(1.0, 1.6, 7), np.full(7, .42), LILAC * .6, PINK, .1)


def kelp(k: Stock) -> None:
    for i, (x, z, h) in enumerate(((0, 0, 16), (.8, .4, 12.5), (-.7, .5, 10), (.1, -.8, 13.5))):
        t = np.linspace(0, 1, 11)
        line = np.stack([x + .55 * np.sin(t * 5 + i), BASE + (h - BASE) * t, z + .45 * np.cos(t * 4 + i * 2)], -1)
        side = np.stack([np.cos(t * 2.5 + i), 0 * t, np.sin(t * 2.5 + i)], -1) * (.34 * np.sin(np.clip(t + .06, 0, 1) ** .6 * math.pi * .96) ** .6)[:, None]
        surface(k, 'leaf', np.stack([line - side, line + side * .1 + np.cross(side, [0, 1, 0]) * .3, line + side], 1), mix(hx('#1c5a3c'), hx('#b8d85a'), t[:, None, None]) * np.array([.8, 1.15, .8])[None, :, None])
        n = 7
        q = line[2:2 + n]
        d = np.stack([np.sin(np.arange(n) * 2.4), .6 + 0 * np.arange(n), np.cos(np.arange(n) * 2.4)], -1)
        k.leaves('leaf', q, d, np.cross(d, [0, 1, 0]), np.full(n, 1.5), np.full(n, .20), hx('#2a7a4a'), hx('#d0f07a'), .2)


def shell(k: Stock) -> None:
    """A swimming ammonite, as large as a house. Its arms point to +z."""
    th = np.linspace(0, math.tau * 1.75, 22)
    r = .22 * np.exp(th * .195)
    line = np.stack([0 * th, 2.05 + np.cos(th + math.pi) * r * .92, np.sin(th + math.pi) * r * .92], -1)
    paint = lambda t, ring_: np.tile(mix(hx('#f8ead0'), hx('#d8503a'), (math.sin(t * 74) > .1) * (.35 + .5 * t)), (len(ring_), 1))
    sweep(k['ice'], line, r * .56, hx('#f8ead0'), 1, 9, paint)
    mouth, way = line[-1], unit(line[-1] - line[-2])
    a = np.arange(10) * GOLDEN
    d = np.stack([np.cos(a), np.sin(a), 0 * a], -1)
    root = mouth + d * .45
    for i in range(10):
        sweep(k['jelly'], [root[i], root[i] + way * .7 + d[i] * .35, root[i] + way * 1.5 + d[i] * (.5 + .1 * (i % 3)) - [0, .1, 0]], (.13, .09, .02), PINK, 2, 4, lambda t, ring_: np.tile(mix(CORAL, GLOW, t), (len(ring_), 1)))
    for s in (-1, 1):
        k['lamp'].ball(mouth + [s * .72, .3, 0] + way * .1, (.10, .16, .16), hx('#fff2a0'), 6, 5)


def jelly(k: Stock) -> None:
    turned(k, 'jelly', [(1.15, 2.95, LILAC), (1.35, 3.3, PINK), (1.15, 3.9, hx('#ffc0e8')), (.65, 4.35, hx('#fff0ff')), (.02, 4.5, hx('#ffffff'))], PINK, 12)
    turned(k, 'jelly', [(.35, 2.5, GLOW), (.55, 3.3, GLOW), (.1, 3.8, GLOW)], GLOW, 7)
    n = 11
    a, d = _ray(n)
    t = np.linspace(0, 1, 6)
    for i in range(n):
        q = d[i] * 1.15 * (1 - .25 * t[:, None]) + np.stack([.12 * np.sin(t * 7 + i), 3.0 - (2.3 + .7 * (i % 3) / 2) * t, .12 * np.cos(t * 6 + i)], -1)
        side = np.cross(d[i], [0, 1, 0]) * (.075 * (1 - .8 * t))[:, None]
        surface(k, 'jelly', np.stack([q - side, q + side], 1), mix(PINK, GLOW, t[:, None, None]), t[:, None])


# ── the burning earth ───────────────────────────────────────────────────────
ASH, ASH2, EMBER = hx('#2a161e'), hx('#6a3430'), hx('#ff8a2a')


def spire(k: Stock) -> None:
    for x, z, r, h, seed in ((0, 0, 2.5, 18, 1), (2.1, .9, 1.5, 10.5, 2), (-1.9, .8, 1.4, 8.5, 3), (.4, -2.0, 1.3, 12, 4)):
        rock(k, 'lava', [(r * 1.35, BASE), (r, h * .22), (r * .70, h * .5), (r * .40, h * .8), (.05, h)], (ASH, ASH2), 7, .30, seed, (x, 0, z))


def slab(k: Stock) -> None:
    """Broken crust, lifted by the fire below it."""
    for x, z, w, tip, yaw, seed in ((-.9, .2, 1.7, 2.4, .3, 1), (1.2, .5, 1.5, 1.7, 2.3, 2), (.1, -1.3, 1.4, 1.4, 4.1, 3)):
        a = np.arange(6) * math.tau / 6
        r = w * (1 + .22 * np.sin(a * 2 + seed) + .1 * np.cos(a * 3 + seed))
        q = np.stack([np.cos(a) * r, 0 * a, np.sin(a) * r], -1)
        c, s = math.cos(yaw), math.sin(yaw)
        up = lambda p: np.stack([c * p[:, 0] + s * p[:, 2] + x, p[:, 1] + (p[:, 0] + w) * (tip / (2.2 * w)) - .2, c * p[:, 2] - s * p[:, 0] + z], -1)
        top, low = up(q + [0, .0, 0]), up(q * [.9, 1, .9] - [0, .55, 0])
        k['lava'].add(top, [list(range(6))[::-1]], ASH2)
        i = np.arange(6)
        quads(k['fire'], np.stack([low[i], top[i], top[(i + 1) % 6], low[(i + 1) % 6]], 1), EMBER * .8)


def boulder(k: Stock) -> None:
    rock(k, 'lava', [(.05, -.2), (.8, .35), (1.25, 1.2), (.9, 2.0), (.3, 2.4)], (ASH * 1.3, ASH2), 8, .3, 5)
    heart(k, 'fire', (0, .45, 0), (.55, .5, .55), EMBER, 6, 4, .3, 2)
    for x, y, z, r in ((1.0, -.3, .4, .22), (-.8, -.6, -.3, .16), (.2, -1.0, .1, .12)):
        heart(k, 'lava', (x, y, z), (r, r, r), ASH2, 5, 4, .4, 3)


PROPS = {'tree': tree, 'bush': bush, 'cypress': cypress, 'olive': olive, 'palm': palm, 'fir': fir, 'ice': ice, 'drift': drift, 'giant': giant, 'treefern': treefern, 'fern': fern, 'longneck': longneck, 'flyer': flyer,
         'lily': lily, 'coral': coral, 'kelp': kelp, 'shell': shell, 'jelly': jelly, 'spire': spire, 'slab': slab, 'boulder': boulder}
