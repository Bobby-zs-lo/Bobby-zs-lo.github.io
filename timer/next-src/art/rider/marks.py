"""What stands below the first star, one for every age: always in the same place, always a little nearer. About 35 m high, front is +z."""
from __future__ import annotations

import math

import numpy as np
from rider.built import CYAN, IRON, LAPIS, LIME, MARBLE, ROSE, SAND, SAND2, SHADE_, SLATE, WARM, pillar, shrine, spired, steep
from rider.stock import BASE, GOLD, Stock, crown, heart, hx, mix, noise2, pole, quads, ring, rock, slab, surface, turned
from rider.wild import AUTUMN, GREEN
from shapes import sweep

GLASS = hx('#2a2468')


def hill(k: Stock, name: str, radius: float, top: float, tones: tuple, steepness: float, seed: int, flat: float = .28, rings: int = 15, seg: int = 42, along: bool = False) -> np.ndarray:
    """A mountain; gives its surface (rings, seg, 3), from the foot to the top."""
    a, t = np.meshgrid(np.linspace(0, math.tau, seg), np.linspace(0, 1, rings))
    n = noise2(np.cos(a) * 2.2 + 5, np.sin(a) * 2.2 + t * 3, seed) + .5 * noise2(np.cos(a) * 5 + 5, np.sin(a) * 5 + t * 8, seed + 1)
    r = radius * ((1 - t) ** steepness * (1 - flat) + flat * np.clip((1 - t) * 14, 0, 1)) * (.76 + .34 * n)
    p = np.stack([np.sin(a) * r, (top + 3) * np.clip(t * 1.05, 0, 1) * (1 + .03 * n) - 3, np.cos(a) * r], -1)
    shade = np.clip(n * .9 - .25 + .25 * np.sin(p[..., 1] * 1.6 + n * 4), 0, 1)
    surface(k, name, p, mix(tones[0], tones[1], shade[..., None]), t if along else 0)
    return p


def needle(k: Stock) -> None:
    """The great tower of the last city. Its broken top floats back into its place."""
    top = 35.0
    rows = [(11.5, BASE), (9.6, .10 * top), (10.1, .11 * top), (7.8, .30 * top), (8.4, .31 * top), (6.2, .48 * top), (6.8, .49 * top), (5.0, .62 * top)]
    turned(k, 'windows', rows, GLASS, 10, smooth=False)
    k['metal'].add(np.array([[math.sin(i * math.tau / 10) * 5.0, .62 * top, math.cos(i * math.tau / 10) * 5.0] for i in range(10)]), [list(range(10))], GLASS * 1.6)
    for r, y in rows[2::2] + [(5.1, .62 * top)]:
        ring(k['lamp'], y, r + .22, .20, CYAN, 20)
    for q0, q1, r0, r1, dx, tilt in ((.655, .745, 4.8, 4.0, 1.2, .10), (.785, .865, 3.6, 2.7, -1.2, -.16), (.90, 1.0, 2.1, .15, .6, .12)):
        g, high = Stock(), top * (q1 - q0)
        turned(g, 'windows', [(.01, -high / 2, GLASS * 1.6), (r0, -high / 2), (r1, high / 2), (.01, high / 2, GLASS * 1.6)], GLASS * 1.3, 8, smooth=False)
        s, (pos, nrm, col, tri), *_ = g.rows[0]
        w = np.array([[math.cos(tilt), math.sin(tilt), 0], [-math.sin(tilt), math.cos(tilt), 0], [0, 0, 1]])
        k.own(s, (pos @ w + [dx, top * (q0 + q1) / 2, 0], nrm @ w, col, tri))
        ring(k['lamp'], top * q0 - .2, r0 + .2, .15, ROSE, 16, (dx, 0))
    rng = np.random.default_rng(5)
    for _ in range(54):
        q, a, s = rng.uniform(.60, 1.0), rng.uniform(0, math.tau), rng.uniform(.25, .9)
        slab(k['metal'], (math.sin(a) * rng.uniform(3, 8), top * q, math.cos(a) * 5), (s, s * rng.uniform(.5, 1.6), s), hx('#4a3c9c'), yaw=rng.uniform(0, 3), taper=.7)


def clocktower(k: Stock) -> None:
    """A tower of brick and brass with a dial that shines over the whole town."""
    brick = hx('#a8543c')
    slab(k['brick'], (0, BASE, 0), (11.5, 9, 11.5), brick * .7, brick * .9)
    slab(k['brick'], (0, 6.8, 0), (8.0, 14, 8.0), brick * .85, brick, lid=False)
    slab(k['stone'], (0, 20.4, 0), (9.6, .8, 9.6), hx('#d8b898'))
    slab(k['brick'], (0, 21.2, 0), (8.8, 8.2, 8.8), brick)
    slab(k['stone'], (0, 29.2, 0), (10.0, .8, 10.0), hx('#d8b898'))
    turned(k, 'tile', [(6.6, 30), (3.4, 33.4), (.8, 36)], SLATE, 4, smooth=False)
    pole(k['gold'], (0, 35.6, 0), (0, 38.4, 0), .22, .04, GOLD, 5)
    for i in range(4):
        b = i * math.pi / 2
        d, x = np.array([math.sin(b), 0, math.cos(b)]), np.array([math.cos(b), 0, -math.sin(b)])
        c = d * 4.45 + [0, 25.3, 0]
        a = np.linspace(0, math.tau, 29)
        disc = c + np.cos(a)[:, None] * x * 3.3 + np.sin(a)[:, None] * np.array([0, 3.3, 0])
        k['lamp'].add(disc[:-1], [list(range(28))], hx('#ffe6a8'))
        sweep(k['gold'], disc + d * .05, np.full(29, .24), GOLD, 1, 5)
        for j in range(12):
            e = j * math.tau / 12
            v, n = x * math.sin(e) + np.array([0, math.cos(e), 0]), x * math.cos(e) - np.array([0, math.sin(e), 0])
            q = [c + d * .08 + v * r_ + n * s * .12 for r_, s in ((3.0, -1), (3.0, 1), (2.35, 1), (2.35, -1))]
            k['metal'].add(q, [[3, 2, 1, 0], [0, 1, 2, 3]], IRON)
        for e, long, w in ((.9, 1.7, .22), (5.2, 2.6, .15)):
            v, n = x * math.sin(e) + np.array([0, math.cos(e), 0]), x * math.cos(e) - np.array([0, math.sin(e), 0])
            k['metal'].add([c + d * .14 - n * w - v * .4, c + d * .14 + n * w - v * .4, c + d * .14 + v * long], [[0, 1, 2], [2, 1, 0]], IRON)
        for s in (-1, 1):
            at = d * 4.9 + x * s * 4.9
            spired(k, (at[0], 29.6, at[2]), .62, 1.8, 2.6, 6, hx('#d8b898'), SLATE * 1.2, 0, 0)
        for y in (9.2, 13.0, 16.8):
            for s in (-1, 0, 1):
                q = d * 4.03 + x * s * 2.1 + np.array([0, y, 0])
                k['lamp'].add([q - x * .5, q + x * .5, q + x * .5 + [0, 1.8, 0], q + [0, 2.4, 0], q - x * .5 + [0, 1.8, 0]], [[0, 1, 2, 3, 4]], WARM)
    for s in (-1, 1):
        slab(k['brick'], (s * 10.5, BASE, .5), (10, 8.5, 9), brick * .75, brick * .95)
        quads(k['tile'], np.array([[[s * 10.5 - 5.3, 6.4, 5.4], [s * 10.5 + 5.3, 6.4, 5.4], [s * 10.5 + 5.3, 9.6, .5], [s * 10.5 - 5.3, 9.6, .5]], [[s * 10.5 + 5.3, 6.4, -4.4], [s * 10.5 - 5.3, 6.4, -4.4], [s * 10.5 - 5.3, 9.6, .5], [s * 10.5 + 5.3, 9.6, .5]]]), SLATE)
        for i in range(4):
            x0 = s * 10.5 - 3.6 + 2.4 * i
            k['lamp'].add([(x0 - .5, 1.5, 5.06), (x0 + .5, 1.5, 5.06), (x0 + .5, 4.2, 5.06), (x0, 4.8, 5.06), (x0 - .5, 4.2, 5.06)], [[0, 1, 2, 3, 4]], WARM)


def lighthouse(k: Stock) -> None:
    hill(k, 'stone', 21, 9, (hx('#4a5474'), hx('#a89a9c')), .75, 3, .35, 9, 30)
    white, red = hx('#fff4e8'), hx('#d8404a')
    for i in range(5):
        y0, y1 = 7 + 3.9 * i, 7 + 3.9 * (i + 1)
        r0, r1 = 3.5 - .27 * i, 3.5 - .27 * (i + 1)
        turned(k, 'plain', [(r0, y0), (r1, y1)], red if i % 2 else white, 18)
    ring(k['gold'], 26.6, 2.9, .22, GOLD, 18)
    turned(k, 'metal', [(2.2, 26.5), (2.9, 26.7), (2.9, 27.2), (1.7, 27.2)], IRON * 1.6, 18)
    turned(k, 'lamp', [(1.55, 27.2), (1.55, 30.0)], hx('#fff2c0'), 12)
    for i in range(6):
        a = i * math.tau / 6
        pole(k['metal'], (math.sin(a) * 1.66, 27.2, math.cos(a) * 1.66), (math.sin(a) * 1.66, 30, math.cos(a) * 1.66), .10, .10, IRON * 2, 4)
    turned(k, 'tile', [(2.3, 29.9), (1.5, 31.6), (.1, 33.0)], red, 16)
    pole(k['gold'], (0, 32.8, 0), (0, 35, 0), .14, .03, GOLD, 5)
    slab(k['plain'], (5.4, 6.0, 2.5), (4.6, 4.2, 4.0), white * .9, white)
    for s in (-1, 1):
        quads(k['tile'], np.array([[[5.4 + s * 2.6, 10.0, 4.8], [5.4 + s * 2.6, 10.0, .2], [5.4, 12.2, .2], [5.4, 12.2, 4.8]][::s]]), red)
    for x in (4.4, 6.4):
        slab(k['lamp'], (x, 7.9, 4.52), (.8, 1.3, .06), WARM)
    for a, far, h in ((.9, 24, 5), (2.3, 27, 7), (3.9, 25, 6), (5.2, 26, 4)):
        rock(k, 'stone', [(4.4, BASE), (3.2, h * .5), (1.2, h)], (hx('#4a5474'), hx('#a89a9c')), 8, .3, int(far), (math.sin(a) * far, 0, math.cos(a) * far))


def castle(k: Stock) -> None:
    hill(k, 'stone', 36, 10, (hx('#7a5068'), hx('#d8a080')), 1.1, 9, .30, 11, 40)
    high = 25.0
    for dx, dz, r, h in ((0, 0, 3.5, .62), (-6.4, 3, 2.6, .50), (6.6, 2.4, 2.7, .57), (-12.0, 4, 2.3, .36), (12.3, 4, 2.4, .40), (-3.4, 7, 1.9, .38), (3.9, 7.4, 1.8, .33), (-17.4, 2, 2.1, .27), (17.8, 2, 2.1, .30), (9.5, 7.2, 1.4, .27), (-9.3, 7.2, 1.4, .25)):
        spired(k, (dx, 9.2 - .17 * abs(dx), dz), r, high * h, high * h * .62, 12 if r > 2 else 8, rows=3, teeth=8 if r > 2 else 6)
    for x0, x1, y0, h in ((-17.4, -12, 6.4, 4.6), (-12, -6.4, 7.6, 6.4), (-6.4, 6.6, 8.6, 9), (6.6, 12.3, 7.6, 6.8), (12.3, 17.8, 6.4, 5)):
        slab(k['stone'], ((x0 + x1) / 2, y0 - 4, 3.4), (x1 - x0, h + 4, 1.6), LIME * .7, LIME)
        for q in np.arange(x0 + .6, x1, 1.3):
            slab(k['stone'], (q, y0 + h, 4.0), (.65, .7, .4), LIME)
    a = np.linspace(0, math.pi, 9)                                             # the gate
    k['lamp'].add(np.vstack([[[-1.3, 7.6, 4.26], [1.3, 7.6, 4.26]], np.stack([np.cos(a) * 1.3, 10.4 + np.sin(a) * 1.3, np.full(9, 4.26)], -1)]), [list(range(11))], hx('#ffb45a'))
    rng = np.random.default_rng(3)
    for i in range(22):
        b, far = i * 2.4, 20 + 14 * (i % 5) / 4
        crown(k, rng, (math.sin(b) * far, 2.2 + 3.5 * (1 - (i % 5) / 4), math.cos(b) * far), (2.7, 2.5, 2.7), 24, AUTUMN, .55)


def temple(k: Stock) -> None:
    """A hill with walls, and a temple of gold and marble on top."""
    hill(k, 'stone', 32, 11, (hx('#9a8a90'), hx('#e8d8c0')), .62, 12, .52, 9, 36)
    for y, w, d in ((8.5, 27, 21), (10.5, 23, 17.5)):
        slab(k['stone'], (0, y - 2, 0), (w, 3.0, d), SHADE_, MARBLE)
    g = Stock(); shrine(g, 9.2, 8.0, 6)
    for s, mesh, *more in [(n, q.arrays(), 0, 0) for n, q in g.items() if q.n] + g.rows:
        pos, nrm, col, tri = mesh
        k.own(s, (pos * [1.95, 1.75, 1.7] + [0, 10.6, 0], nrm, col, tri), *more)
    turned(k, 'gold', [(3.2, 25.6), (3.0, 27.5), (1.9, 29.4), (.1, 30.2)], GOLD, 18, (0, 0, -1))
    pole(k['gold'], (0, 30, -1), (0, 33.5, -1), .22, .03, GOLD, 5)
    k['lamp'].ball((0, 33.6, -1), (.4, .4, .4), hx('#fff2c0'), 7, 5)
    for s in (-1, 1):
        for i in range(5):
            pillar(k, s * 14.6, -7 + 3.6 * i, 9.6, 17.2, .55, 7)
        slab(k['stone'], (s * 14.6, 17.1, .2), (1.7, .9, 16.5), MARBLE)
        pillar(k, s * 9.5, 11.5, 8.0, 18.6, .70, 9)
        k['gold'].ball((s * 9.5, 19.5, 11.5), (.9, 1.0, .9), GOLD, 9, 6)
    for i in range(7):                                                         # stairs
        slab(k['stone'], (0, .8 + 1.25 * i, 22 - 1.9 * i), (8.5 - .25 * i, 1.4, 2.2), SHADE_, MARBLE)
    for i in range(16):
        b = i * 2.4
        far = 23 + 5 * (i % 3)
        turned(k, 'leaf', [(.9, 0), (1.25, 2.4), (.6, 7), (.02, 9.5)], hx('#1f5a3a'), 6, (math.sin(b) * far, 1.0, math.cos(b) * far))


def pyramids(k: Stock) -> None:
    steep(k, (0, 0, -6), 24, 33, .10)
    steep(k, (-25, 0, 6), 13, 18, .12)
    steep(k, (24, 0, 9), 10.5, 14.5, .12)
    for i, x in enumerate((-31, 32, 37)):
        steep(k, (x, 0, 17 - 3 * i), 4.2, 6, .14)
    a = np.linspace(0, math.tau, 25)                                           # an eye of light in the largest
    c = np.array([0, 17.5, 5.9])
    for r, t in ((2.6, .22), (1.7, .12)):
        sweep(k['lamp'], c + np.stack([np.cos(a) * r, np.sin(a) * r * .62, -np.sin(a) * r * .46], -1), np.full(25, t), hx('#5cf0e0'), 1, 5)
    k['lamp'].ball(c, (.7, .7, .5), hx('#eafff8'), 8, 6)
    at = np.array([-3.0, 0, 22.0])                                             # the guardian with a lion's body
    for p, s in (((0, 1.4, -2), (4.4, 4.4, 9)), ((0, .2, 4.5), (4.6, 2.4, 5))):
        slab(k['stone'], tuple(at + p - [0, 2.5, 0]), (s[0], s[1] + 2.5, s[2]), SAND2, SAND, .86)
    for s in (-1, 1):
        slab(k['stone'], tuple(at + [s * 1.6, -2, 6.4]), (1.2, 3.4, 6.0), SAND2, SAND)
    k['stone'].ball(at + [0, 7.6, 2.6], (1.6, 1.9, 1.7), SAND * 1.05, 11, 8)
    k['gold'].ball(at + [0, 8.0, 1.9], (2.2, 2.1, 1.7), GOLD, 12, 8)
    for s in (-1, 1):
        sweep(k['gold'], [at + [s * 1.6, 9.0, 2.2], at + [s * 2.3, 6.8, 2.1], at + [s * 1.7, 4.7, 2.9]], (.5, .85, .4), GOLD, 2, 6)
        slab(k['plain'], tuple(at + [s * .7, 7.6, 4.25]), (.55, .25, .1), LAPIS)


def icecap(k: Stock) -> None:
    """A crown of ice with a light in its heart."""
    hill(k, 'skin', 38, 9, (hx('#a8c4f0'), hx('#ffffff')), .9, 15, .2, 9, 36)
    rng = np.random.default_rng(8)
    for i in range(34):
        a, far = i * 2.399963, 15.5 * math.sqrt((i + .3) / 34)
        h = (33 - 1.45 * far) * rng.uniform(.72, 1) if i else 35
        r, lean = (2.5 - .07 * far) * rng.uniform(.8, 1.15), .022 * far
        g = Stock(); rock(g, 'ice', [(r * .9, 0), (r, h * .34), (r * .72, h * .76), (.03, h)], (hx('#3f8ae0'), hx('#eafcff')), 6, .18, i)
        s, (pos, nrm, col, tri), *_ = g.rows[0]
        k.own(s, (pos + np.stack([math.sin(a) * (far + pos[:, 1] * lean), 0 * pos[:, 1] + 1.0, math.cos(a) * (far + pos[:, 1] * lean)], -1), nrm, col, tri))
    for i in range(5):
        a = -.9 + .45 * i
        rock(k, 'lamp', [(.5, 3), (.8, 7), (.05, 13 - abs(i - 2) * 2)], (hx('#8af0ff'), hx('#ffffff')), 5, .2, i, (math.sin(a) * 14, 0, math.cos(a) * 14))


def falls(k: Stock) -> None:
    """A table mountain; its waterfalls climb back up."""
    p = hill(k, 'stone', 27, 29, (hx('#4a5a58'), hx('#c8a884')), .26, 14, .42, 15, 44)
    line = np.hypot(p[..., 0], p[..., 2])
    for a, wide, high in ((-.52, 2.3, 29), (.04, 3.5, 30), (.60, 2.0, 27.5)):
        u, v = np.meshgrid(np.linspace(-1, 1, 7), np.linspace(0, 1, 15))
        b = a + u * wide / 22
        col = np.mod(b, math.tau) / math.tau * 43
        row = np.array([[line[min(14, round(t_ * 14)), [int(c) % 43, (int(c) + 1) % 43, (int(c) - 1) % 43]].max() for c, t_ in zip(cs, ts, strict=True)] for cs, ts in zip(col, v, strict=True)])
        row = np.maximum.accumulate(row[::-1], 0)[::-1]                        # water does not run inward
        q = row + .7 + .25 * np.sin(u * 6 + v * 5)
        surface(k, 'fall', np.stack([np.sin(b) * q, (high + 1) * v - .5, np.cos(b) * q], -1), mix(hx('#7ad0e8'), 1, np.clip(.35 + .4 * v ** 3, 0, 1)[..., None]), v)
    rng = np.random.default_rng(4)
    for i in range(30):
        b = i * 2.399963
        far = 9 + 12 * (i % 4) / 3
        crown(k, rng, (math.sin(b) * far, 29.6, math.cos(b) * far), (3.4, 1.9, 3.4), 24, GREEN, .5)
    for i in range(26):
        b = i * 2.399963 + .4
        crown(k, rng, (math.sin(b) * (30 + i % 4 * 2), 1.6, math.cos(b) * (30 + i % 4 * 2)), (4.0, 2.8, 4.0), 24, GREEN, .5)


def spiral(k: Stock) -> None:
    """A drowned city that winds up like the shell of a snail."""
    pearl, teal = hx('#f0e4e0'), hx('#2a8a9a')
    hill(k, 'stone', 30, 6, (hx('#1c5a6a'), hx('#6ab0a8')), .8, 22, .3, 7, 32)
    n = 150
    t = np.linspace(0, 1, n)
    a, r, y = t * math.tau * 4.6, 12.5 * (1 - t) ** .85 + .5, 3 + 29 * t ** .95
    inner, outer = r * .55, r * 1.06
    rows = [np.stack([np.sin(a) * q, y + dy, np.cos(a) * q], -1) for q, dy in ((outer * .97, -1.9), (outer * 1.03, -.5), (outer, .15), (inner, .5))]
    surface(k, 'ice', np.stack(rows, 0), np.where(np.array([0, 1, 1, 0])[:, None, None] > 0, pearl, mix(teal, pearl, .35)) * np.ones((4, n, 1)))
    sweep(k['gold'], rows[2], np.full(n, .16), GOLD, 1, 4)
    for i in range(6, n - 6, 4):                                               # lit windows and small towers on the ramp
        d = np.array([math.sin(a[i]), 0, math.cos(a[i])]); e = np.array([d[2], 0, -d[0]]) * .30
        q = rows[1][i] + d * .10 - [0, 1.0, 0]
        k['lamp'].add([q - e, q + e, q + e + [0, .9, 0], q + [0, 1.25, 0], q - e + [0, .9, 0]], [[0, 1, 2, 3, 4]], hx('#8affea'))
        if i % 12 == 2:
            h = 2.4 + 2.2 * (1 - t[i])
            m = (rows[2][i] + rows[3][i]) / 2
            turned(k, 'stone', [(.60, m[1] - .5), (.50, m[1] + h), (.66, m[1] + h + .2)], pearl, 7, (m[0], 0, m[2]))
            turned(k, 'tile', [(.78, m[1] + h + .2), (.02, m[1] + h + 2.0)], hx('#ff8ac0'), 7, (m[0], 0, m[2]))
    sweep(k['ice'], [(0, 1, 0), (0, 14, 0), (0, 31, 0), (0, 36, 0)], (6.4, 3.8, .8, .05), pearl, 4, 12)
    k['lamp'].ball((0, 34, 0), (.6, 1.2, .6), hx('#eafff8'), 7, 5)


def volcano(k: Stock) -> None:
    top = 26.0
    p = hill(k, 'lava', 44, top, (hx('#2a161e'), hx('#5a2a2c')), 1.3, 21, .15, 17, 48, True)
    for a, wide, seed in ((-.62, .8, 1), (-.20, 1.2, 2), (.22, .9, 3), (.62, 1.1, 4), (1.0, .7, 5)):   # rivers of fire
        t = np.linspace(.94, .03, 26)
        b = np.mod(a * (1.15 - .25 * t) + .16 * np.sin(t * 8 + seed * 2) * (1 - t), math.tau)
        row, col = t * (p.shape[0] - 1), b / math.tau * (p.shape[1] - 1)
        i, j = np.minimum(row.astype(int), p.shape[0] - 2), np.minimum(col.astype(int), p.shape[1] - 2)
        f, g = (row - i)[:, None], (col - j)[:, None]
        q = (p[i, j] * (1 - g) + p[i, j + 1] * g) * (1 - f) + (p[i + 1, j] * (1 - g) + p[i + 1, j + 1] * g) * f
        side = np.stack([np.cos(b), 0 * b, -np.sin(b)], -1) * (wide * (.45 + 1.0 * (1 - t)) * (1 + .3 * np.sin(t * 23 + seed)))[:, None]
        out = np.stack([np.sin(b), .6 + 0 * b, np.cos(b)], -1)
        surface(k, 'fire', np.stack([q - side, q + out * .55, q + side], 1)[::-1], mix(hx('#ff4a14'), hx('#ffe08a'), (t[::-1] ** .8)[:, None, None]), (1 - t[::-1])[:, None], True)
    heart(k, 'fire', (0, top - .6, 0), (4.6, 1.2, 4.6), hx('#ffe08a'), 12, 5, .2)
    for i in range(9):
        b = i * 2.4
        rock(k, 'lava', [(3.2, BASE), (2.2, 3), (.1, 7 + 3 * (i % 3))], (hx('#2a161e'), hx('#5a2a2c')), 7, .3, i, (math.sin(b) * 40, 0, math.cos(b) * 40))


PROPS = {'needle': needle, 'clocktower': clocktower, 'lighthouse': lighthouse, 'castle': castle, 'temple': temple, 'pyramids': pyramids, 'icecap': icecap, 'falls': falls, 'spiral': spiral, 'volcano': volcano}
