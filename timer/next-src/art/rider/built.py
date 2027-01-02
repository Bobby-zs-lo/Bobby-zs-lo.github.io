"""What people of six ages have built along the way: city, steam town, ships, knights' land, marble empire, land of the pyramids."""
from __future__ import annotations

import math

import numpy as np
from rider.stock import BASE, GOLD, Stock, arch, hx, mix, pole, quads, ring, rock, slab, surface, turned
from shapes import sweep

CYAN, ROSE, VIOLET, AMBER, WARM = hx('#5cf0ff'), hx('#ff4fc0'), hx('#a86aff'), hx('#ffb45a'), hx('#ffcf6a')
GLASS, IRON = hx('#232060'), hx('#2c2448')


# ── the last city ───────────────────────────────────────────────────────────
def _storeys(k: Stock, parts: tuple, light: np.ndarray, ribs: int) -> float:
    y = BASE
    for w, d, h in parts:
        slab(k['windows'], (0, y, 0), (w, h, d), GLASS * .8, GLASS * 1.3)
        for sx in (-1, 1):
            for sz in (-1, 1):
                slab(k['lamp'], (sx * w / 2, y, sz * d / 2), (.13, h, .13), light * .8, lid=False)
        for i in range(ribs):
            q = (i + .5) / ribs - .5
            slab(k['metal'], (q * w, y, 0), (.20, h + .2, d + .34), GLASS * 1.7)
            slab(k['metal'], (0, y, q * d), (w + .34, h + .2, .20), GLASS * 1.7)
        y += h
        slab(k['lamp'], (0, y - .02, 0), (w + .18, .14, d + .18), light)
    return y


def tower_a(k: Stock) -> None:
    y = _storeys(k, ((4.4, 4.4, 17), (3.3, 3.3, 6), (2.1, 2.1, 2.6)), CYAN, 2)
    pole(k['metal'], (0, y, 0), (0, 26, 0), .13, .03, GLASS * 2, 4)
    k['lamp'].ball((0, 26, 0), (.22, .22, .22), hx('#ff5a7a'), 6, 4)
    for x, z in ((-1.5, .6), (1.3, -1.2)):
        slab(k['metal'], (x, 15, z), (.9, .9, .7), GLASS * 2.1)


def tower_b(k: Stock) -> None:
    y = _storeys(k, ((6.0, 5.2, 11), (4.4, 4.0, 5.5), (2.8, 2.8, 2.6)), ROSE, 3)
    slab(k['metal'], (1.0, 9, 2.9), (2.6, 4.6, .24), hx('#15123c'))           # a board with made-up letters
    for i, (x, w) in enumerate(((.55, 1.0), (1.5, .5), (.8, 1.5), (1.25, .8), (.9, 1.3))):
        slab(k['lamp'], (x, 9.45 + .78 * i, 3.06), (w, .34, .05), mix(ROSE, 1, .35))
    slab(k['metal'], (-1.1, 9, .6), (1.5, .9, 1.2), GLASS * 2.1)
    pole(k['metal'], (.6, y, 0), (.6, y + 1.2, 0), .1, .04, GLASS * 2, 4)


def tower_c(k: Stock) -> None:
    rows = [(2.9, BASE), (2.5, 9), (2.7, 9.1), (2.1, 18), (2.3, 18.1), (1.6, 25.5), (1.8, 25.6), (.9, 29)]
    turned(k, 'windows', rows, GLASS * 1.1, 8, smooth=False)
    for y, r in ((9.05, 2.9), (18.05, 2.5), (25.55, 1.95)):
        ring(k['lamp'], y, r, .09, VIOLET, 8)
    ring(k['lamp'], 28.2, 2.9, .12, AMBER, 20)
    for a in (0, 2.09, 4.19):
        pole(k['metal'], (math.sin(a) * .8, 28.2, math.cos(a) * .8), (math.sin(a) * 2.9, 28.2, math.cos(a) * 2.9), .07, .07, GLASS * 2, 4)
    turned(k, 'metal', [(.9, 29), (.12, 31.5), (.03, 33)], GLASS * 2, 8)


def block(k: Stock) -> None:
    slab(k['windows'], (0, BASE, 0), (5.6, 5.0, 5.2), GLASS * .8, GLASS * 1.2)
    slab(k['lamp'], (0, 2.96, 0), (5.72, .10, 5.32), CYAN * .8)
    slab(k['metal'], (0, 3.04, 0), (5.3, .12, 4.9), GLASS * 1.5)
    for x, z, w, h, d in ((-1.5, 1.0, 1.5, .8, 1.1), (1.4, -1.1, 1.2, .9, 1.4), (1.2, 1.4, .8, .5, .8)):
        slab(k['metal'], (x, 3.1, z), (w, h, d), GLASS * 2.2, GLASS * 2.8)
    turned(k, 'metal', [(.62, 3.1), (.62, 3.5), (.42, 3.55)], GLASS * 2.4, 8, (-1.3, 0, -1.2))
    slab(k['lamp'], (1.4, 4.0, -1.1), (.9, .05, .9), ROSE)


def sign(k: Stock) -> None:
    pole(k['metal'], (0, BASE, 0), (0, 9, 0), .16, .10, GLASS * 2, 5)
    slab(k['metal'], (.85, 2.6, 0), (1.45, 6.0, .18), hx('#15123c'))
    for y in (2.5, 8.55):
        slab(k['lamp'], (.85, y, 0), (1.6, .09, .26), CYAN)
    for x in (.10, 1.60):
        slab(k['lamp'], (x, 2.5, 0), (.09, 6.1, .26), CYAN)
    for i, (x, w, h) in enumerate(((.60, .16, .8), (.85, .95, .16), (1.10, .16, .7), (.85, .9, .16), (.55, .16, .9), (.95, .7, .16), (1.15, .16, .6))):
        for s in (-1, 1):
            slab(k['lamp'], (x, 2.95 + .80 * i, s * .11), (w, h, .04), mix(ROSE, 1, .4))


# ── the age of steam ────────────────────────────────────────────────────────
BRICK, SLATE, SOOT = hx('#a8543c'), hx('#4a4468'), hx('#3a2a38')


def _smoke(k: Stock, at: tuple, size: float, n: int = 5) -> None:
    for i in range(n):
        t = i / (n - 1)
        g = Stock(); g['smoke'].ball((at[0] + size * (.3 * i + .25 * i * i * .5), at[1] + size * 1.05 * i, at[2] + size * .25 * math.sin(i * 2.1)), (size * (.55 + .30 * i),) * 3, mix(hx('#8a6a78'), hx('#ffdcb8'), t), 9, 6, lumps=.35, seed=i)
        k.own('smoke', g['smoke'].arrays(), t)


def chimney(k: Stock) -> None:
    slab(k['brick'], (0, BASE, 0), (3.0, 5.2, 3.0), BRICK * .8, BRICK)
    slab(k['stone'], (0, 3.2, 0), (3.3, .35, 3.3), hx('#c8a890'))
    turned(k, 'brick', [(1.25, 3.4, BRICK), (.85, 17.6, BRICK * .9), (1.15, 18.5, BRICK * .8), (1.15, 19.5, SOOT), (.8, 19.7, SOOT * .4), (.7, 18.9, SOOT * .2)], BRICK, 12)
    for y, r in ((7.5, 1.17), (12, 1.05), (16.2, .93)):
        ring(k['metal'], y, r, .07, SOOT * 1.4, 12)
    ring(k['lamp'], 18.55, 1.2, .06, hx('#ff7a3a'), 12)
    _smoke(k, (0, 20.4, 0), 1.25)


def _gable(k: Stock, at: tuple, w: float, h: float, d: float, roof: float, wall: np.ndarray = BRICK, tone: np.ndarray = SLATE, over: float = .25) -> None:
    """A house with a pitched roof; its gable faces +z."""
    x, y, z = at
    slab(k['brick'], at, (w, h, d), wall * .8, wall, lid=False)
    t, e = y + h, w / 2
    for s in (-1, 1):
        zz = z + s * d / 2
        quads(k['brick'], np.array([[[x - e * s, t, zz], [x + e * s, t, zz], [x, t + roof, zz], [x, t + roof, zz]]]), wall)
        a, b = [x + s * (e + over), t - over * roof / e, z + d / 2 + over], [x + s * (e + over), t - over * roof / e, z - d / 2 - over]
        c, q = [x, t + roof + .05, z - d / 2 - over], [x, t + roof + .05, z + d / 2 + over]
        quads(k['tile'], np.array([[a, b, c, q] if s > 0 else [b, a, q, c]]), tone)


def _window(k: Stock, at: tuple, w: float, h: float, tone: np.ndarray = WARM, way: int = 2) -> None:
    """A lit window with a round head. way: 2 looks along z, 0 along x; a negative height of at[way] looks back."""
    a = np.linspace(0, math.pi, 5)
    q = np.vstack([[[-w / 2, 0], [w / 2, 0]], np.stack([np.cos(a) * w / 2, h - w / 2 + np.sin(a) * w / 2], -1)])
    s = math.copysign(1, at[way])
    p = np.stack([q[:, 0] * s, q[:, 1], np.full(len(q), .03 * s)], -1) if way == 2 else np.stack([np.full(len(q), .03 * s), q[:, 1], -q[:, 0] * s], -1)
    k['lamp'].add(p + np.asarray(at, float), [list(range(len(q)))], tone)


def mill(k: Stock) -> None:
    slab(k['brick'], (0, BASE, 0), (9.0, 8.0, 5.0), BRICK * .75, BRICK, lid=False)
    for i in range(3):                                                         # saw-tooth roof with glass
        x0, x1 = -4.5 + 3 * i, -1.5 + 3 * i
        quads(k['tile'], np.array([[[x0, 6, 2.6], [x1, 8.0, 2.6], [x1, 8.0, -2.6], [x0, 6, -2.6]]]), SLATE)
        quads(k['lamp'], np.array([[[x1, 6.2, 2.3], [x1, 6.2, -2.3], [x1, 7.8, -2.3], [x1, 7.8, 2.3]]]), WARM * .9)
        for s in (-1, 1):
            quads(k['brick'], np.array([[[x0, 6, s * 2.5], [x1, 6, s * 2.5], [x1, 8, s * 2.5], [x0, 6, s * 2.5]][::s]]), BRICK)
    slab(k['stone'], (0, 5.85, 0), (9.2, .25, 5.2), hx('#c8a890'), lid=False)
    for x in np.linspace(-3.7, 3.7, 6):
        for s in (-1, 1):
            _window(k, (x, 1.6, s * 2.5), .85, 3.2)
    slab(k['brick'], (-3.9, 5, -1.2), (2.0, 4.2, 2.0), BRICK * .9)
    turned(k, 'tile', [(1.6, 9.2), (.1, 10.4)], SLATE * 1.2, 4, (-3.9, 0, -1.2), False)
    pole(k['metal'], (2.6, 7, .8), (2.6, 9.6, .8), .28, .28, SOOT, 7)


def house(k: Stock) -> None:
    _gable(k, (0, BASE, 0), 3.4, 7.6, 4.6, 2.9, mix(BRICK, hx('#d8a078'), .35))
    _gable(k, (1.9, BASE, .3), 2.0, 5.2, 3.2, 1.6, BRICK * .9, SLATE * 1.15)
    slab(k['brick'], (-1.0, 6.2, -.9), (.7, 2.6, .7), BRICK * .7)
    for x, y in ((-.8, .9), (.8, .9), (-.8, 3.4), (.8, 3.4), (0, 5.8)):
        for s in (-1, 1):
            _window(k, (x, y, s * 2.3), .62, 1.35)
    for z in (-1.2, .1, 1.4):
        _window(k, (-1.7, 3.2, z), .6, 1.4, way=0)
    slab(k['stone'], (0, 2.65, 0), (3.55, .16, 4.75), hx('#c8a890'), lid=False)


def shed(k: Stock) -> None:
    _gable(k, (0, BASE, 0), 4.6, 4.0, 6.2, 1.7, BRICK * .9)
    slab(k['lamp'], (0, 3.62, 0), (.7, .22, 4.2), WARM * .85)                 # skylight along the ridge
    for x in (-1.3, 0, 1.3):
        for s in (-1, 1):
            _window(k, (x, .4, s * 3.1), .7, 1.3)
    pole(k['metal'], (1.3, 2.2, -1.8), (1.3, 4.0, -1.8), .18, .18, SOOT, 6)


def gasholder(k: Stock) -> None:
    turned(k, 'metal', [(4.1, BASE), (4.1, 5.6), (3.9, 5.9), (0.1, 7.2)], hx('#6a5a7a'), 18)
    for y in (1.2, 3.4, 5.6):
        ring(k['metal'], y, 4.16, .09, SOOT * 1.5, 18)
    for i in range(9):
        a = i * math.tau / 9
        x, z = math.sin(a) * 4.7, math.cos(a) * 4.7
        pole(k['metal'], (x, BASE, z), (x, 10, z), .16, .12, hx('#b8683c'), 5)
        k['lamp'].ball((x, 10.1, z), (.16, .16, .16), WARM, 5, 3)
    for y in (4.9, 9.8):
        ring(k['metal'], y, 4.7, .10, hx('#b8683c'), 18)


def airship(k: Stock) -> None:
    hull = [(.05, -7), (.9, -6.2), (1.7, -4.2), (2.05, -1.5), (2.1, 1), (1.8, 3.8), (1.0, 5.9), (.05, 6.8)]
    a = np.linspace(0, math.tau, 15)
    p = np.stack([np.stack([np.sin(a) * r, 2.9 + np.cos(a) * r, np.full(15, z)], -1) for r, z in hull])
    surface(k, 'cloth', p, np.where((np.arange(15) % 2 == 0)[None, :, None], hx('#e8b070'), hx('#c86a48')), back=True)
    for z, r in ((-4.2, 1.72), (-1.5, 2.08), (1, 2.13), (3.8, 1.83)):
        sweep(k['metal'], np.stack([np.sin(a) * r, 2.9 + np.cos(a) * r, np.full(15, z)], -1), np.full(15, .05), GOLD, 1, 4)
    for dx, dy in ((0, 1), (0, -1), (1, 0), (-1, 0)):                          # fins
        q = np.array([[dx * .9, 2.9 + dy * .9, -5.0], [dx * 2.2, 2.9 + dy * 2.2, -6.6], [dx * 2.2, 2.9 + dy * 2.2, -7.5], [dx * .4, 2.9 + dy * .4, -6.9]])
        quads(k['cloth'], np.stack([q, q[::-1]]), hx('#a83a3a'))
    slab(k['wood'], (0, 0, .4), (.9, .75, 3.0), hx('#6a3a2a'), hx('#8a5038'))
    for z in (-.5, .4, 1.3):
        slab(k['lamp'], (0, .28, z), (.94, .26, .44), WARM)
    for s in (-1, 1):
        for z in (-.8, 1.6):
            pole(k['metal'], (s * .4, .7, z), (s * .9, 1.15, z), .03, .03, SOOT, 3)
    pole(k['metal'], (0, .5, -1.1), (0, .5, -1.7), .12, .2, GOLD, 6)


# ── the tall ships ──────────────────────────────────────────────────────────
OAK, CANVAS, WINE = hx('#6a3c28'), hx('#fff0dc'), hx('#c83a4a')


def _sail(k: Stock, y: float, z: float, w: float, h: float, tone: np.ndarray, belly: float = .9) -> None:
    u, v = np.meshgrid(np.linspace(-1, 1, 6), np.linspace(0, 1, 5))
    p = np.stack([u * w * (.84 + .16 * v), y - h * v * (.90 + .10 * u * u), z + belly * np.sin(v * math.pi * .85 + .25) * (1 - .55 * u * u)], -1)
    surface(k, 'cloth', p, mix(tone, tone * .86, v[..., None]), v)
    pole(k['wood'], (-w * .9, y + .05, z), (w * .9, y + .05, z), .07, .07, OAK * .7, 4)


def ship(k: Stock) -> None:
    z = np.linspace(-5.6, 6.0, 11)
    t = (z + 5.6) / 11.6
    half = 1.45 * np.sin(np.clip(t * .82 + .18, 0, 1) * math.pi) ** .55 * (1 - .15 * t)
    rail = 1.25 + 1.5 * np.clip(.32 - t, 0, 1) * 2.6 + .9 * np.clip(t - .7, 0, 1) * 2
    a = np.linspace(-1, 1, 9)
    hull = np.stack([np.stack([h * np.sign(a) * np.abs(a) ** .55, r - (r + 1.1) * (1 - np.abs(a) ** 2.2), zz + .9 * (q > .9) * np.abs(a) ** 2], -1) for h, r, zz, q in zip(half, rail, z, t, strict=True)])
    band = np.abs(np.abs(a) - .78) < .1
    surface(k, 'wood', hull, np.where(band[None, :, None], GOLD * .8, OAK * (.5 + .6 * np.abs(a))[None, :, None]))
    deck = np.stack([hull[:, 0] - [0, .25, 0], hull[:, -1] - [0, .25, 0]], 1)
    surface(k, 'wood', deck, hx('#b8845a'))
    for s in (0, -1):
        sweep(k['gold'], hull[:, s], np.full(11, .07), GOLD, 1, 4)
    for zz, top, sails in ((-3.2, 13.2, ((12.3, 1.5, 2.9), (9.1, 2.0, 3.6))), (.4, 17, ((15.8, 1.5, 3.0), (12.5, 2.3, 3.8), (8.4, 2.9, 4.6))), (3.8, 14.4, ((13.5, 1.5, 2.9), (10.3, 2.1, 4.4)))):
        pole(k['wood'], (0, .5, zz), (0, top, zz), .16, .06, OAK, 5)
        for y, w, h in sails:
            _sail(k, y, zz + .1, w, h, CANVAS if y < 15 else WINE)
        u = np.linspace(0, 1, 5)
        flag = np.stack([np.stack([0 * u, top - .1 + .12 * np.sin(u * 5) - s * .38 * (1 - u), zz - 1.7 * u], -1) for s in (0, 1)])
        surface(k, 'cloth', flag, WINE, u)
    pole(k['wood'], (0, 1.6, 5.6), (0, 3.6, 8.2), .12, .05, OAK, 5)
    jib = np.array([[[0, 11.8, 4.2], [0, 11.8, 4.2]], [[.55, 7, 5.2], [.15, 7, 6.1]], [[.3, 2.6, 5.0], [0, 3.4, 7.9]]])
    surface(k, 'cloth', jib, CANVAS * .96, np.array([0, .5, 1.])[:, None])
    for x in (-.8, 0, .8):
        k['lamp'].ball((x, 3.3, -5.75), (.18, .26, .18), WARM, 6, 4)
        _window(k, (x, 1.6, -5.55), .45, .8)


# ── the knights' road ───────────────────────────────────────────────────────
LIME, ROOF = hx('#f0d6b4'), hx('#1a6a8a')


def spired(k: Stock, at: tuple, r: float, h: float, roof: float, seg: int = 12, wall: np.ndarray = LIME, tile: np.ndarray = ROOF, rows: int = 4, teeth: int = 8) -> None:
    """Round tower with crenels, a steep roof, a golden point and lit windows."""
    x, y, z = at
    turned(k, 'stone', [(r * 1.14, y + BASE, wall * .7), (r, y + h * .12, wall * .9), (r * .94, y + h * .86, wall), (r * 1.22, y + h * .93, wall), (r * 1.22, y + h, wall)], wall, seg, (x, 0, z))
    for i in range(teeth):
        b = i * math.tau / teeth
        slab(k['stone'], (x + math.sin(b) * r * 1.12, y + h - .02, z + math.cos(b) * r * 1.12), (r * .38, r * .30, r * .30), wall, yaw=b)
    turned(k, 'tile', [(r * 1.20, y + h, tile * .7), (r * .72, y + h + roof * .30, tile), (r * .30, y + h + roof * .68, tile * 1.2), (.01, y + h + roof, tile * 1.3)], tile, seg, (x, 0, z))
    pole(k['gold'], (x, y + h + roof * .96, z), (x, y + h + roof * 1.14, z), r * .07, .01, GOLD, 4)
    k['gold'].ball((x, y + h + roof, z), (r * .14,) * 3, GOLD, 6, 4)
    for i in range(rows):
        for b in (-.5 + .9 * (i % 2), 2.2 + .8 * (i % 2)):
            d, e = np.array([math.sin(b), 0, math.cos(b)]), np.array([math.cos(b), 0, -math.sin(b)]) * r * .12
            q = np.array([x, y + h * (.20 + .66 * i / rows), z]) + d * r * 1.06
            k['lamp'].add([q - e, q + e, q + e + [0, r * .4, 0], q + [0, r * .56, 0], q - e + [0, r * .4, 0]], [[0, 1, 2, 3, 4]], WARM)


def turret(k: Stock) -> None:
    spired(k, (0, 0, 0), 2.0, 11.4, 5.8)
    spired(k, (2.1, 0, .6), .95, 7.2, 3.2, 8, rows=2, teeth=6)
    u = np.linspace(0, 1, 5)
    surface(k, 'cloth', np.stack([np.stack([.1 + 2.0 * u, 17.9 - s * .7 * (1 - u) + .12 * np.sin(u * 5), .2 * np.sin(u * 6)], -1) for s in (0, 1)]), WINE, u)


def crag(k: Stock) -> None:
    rock(k, 'stone', [(6.6, BASE), (5.8, 4), (4.6, 9), (3.7, 14), (2.5, 18.4), (1.2, 21)], (hx('#6a4660'), hx('#d8a080')), 11, .34, 4)
    rock(k, 'stone', [(3.4, BASE), (2.6, 5), (1.9, 9), (.8, 12)], (hx('#6a4660'), hx('#c8906c')), 8, .34, 7, (4.0, 0, 2.2))


def _surf(k: Stock, r: float, seed: int, seg: int = 18) -> None:
    """A torn ring of foam where the sea breaks on a rock."""
    a = np.linspace(0, math.tau, seg + 1)
    wide = 1 + .22 * np.sin(a * 3 + seed) + .12 * np.sin(a * 7 + seed * 2)
    rows = [np.stack([np.sin(a) * r * q * wide, np.full(seg + 1, y), np.cos(a) * r * q * wide], -1) for q, y in ((.86, .55), (1.06, .42), (1.34, .10))]
    i = np.arange(seg)
    for (p, q), tone in zip(zip(rows, rows[1:]), (hx('#ffffff'), hx('#cfeaf6'))):
        quads(k['fall'], np.stack([p[i], q[i], q[i + 1], p[i + 1]], 1), tone)


def reef(k: Stock) -> None:
    """Sharp rocks in the surf; the tallest one carries a forgotten beacon."""
    tones = (hx('#3a4a6e'), hx('#c89a98'))
    rock(k, 'stone', [(1.9, BASE), (1.6, .8), (1.15, 2.4), (.62, 3.8), (.05, 5.0)], tones, 8, .34, 3)
    rock(k, 'stone', [(1.3, BASE), (1.0, .6), (.66, 1.7), (.04, 3.0)], tones, 7, .34, 5, (1.9, 0, .7))
    rock(k, 'stone', [(1.1, BASE), (.85, .5), (.5, 1.2), (.04, 2.1)], tones, 7, .34, 8, (-1.7, 0, -.6))
    _surf(k, 2.25, 2)


def skerry(k: Stock) -> None:
    tones = (hx('#3a4a6e'), hx('#b8989c'))
    rock(k, 'stone', [(2.0, BASE), (1.8, .5), (1.2, 1.2), (.4, 1.75)], tones, 9, .30, 4)
    rock(k, 'stone', [(.8, BASE), (.6, .5), (.1, 1.1)], tones, 6, .30, 6, (1.7, 0, .5))
    _surf(k, 2.0, 5)


def banner(k: Stock) -> None:
    pole(k['wood'], (0, BASE, 0), (0, 7.5, 0), .10, .07, hx('#7a4a2c'), 6)
    k['gold'].ball((0, 7.5, 0), (.16, .22, .16), GOLD, 7, 5)
    pole(k['gold'], (-.15, 6.9, 0), (1.55, 6.9, 0), .05, .05, GOLD, 5)
    u, v = np.meshgrid(np.linspace(0, 1, 5), np.linspace(0, 1, 7))
    low = 3.6 * v * (1 - .16 * (np.abs(u - .5) * 2 < .5) * (v > .9))
    tone = np.where(((np.abs(u - .5) < .15) | (v < .08))[..., None], GOLD, mix(hx('#2a3ab8'), hx('#6a2a9a'), v[..., None]))
    surface(k, 'cloth', np.stack([.08 + 1.4 * u, 6.85 - low, .10 * np.sin(u * 7 + v * 3) * v], -1), tone, v, True)


# ── the marble empire ───────────────────────────────────────────────────────
MARBLE, SHADE_, TERRA = hx('#fff6e8'), hx('#c8c4d8'), hx('#d8683c')


def pillar(k: Stock, x: float, z: float, y0: float, y1: float, r: float, seg: int = 10, name: str = 'stone') -> None:
    h = y1 - y0
    turned(k, name, [(r * 1.3, y0, SHADE_), (r * 1.25, y0 + .05 * h, MARBLE), (r, y0 + .07 * h, MARBLE), (r * .84, y0 + .9 * h, MARBLE), (r * 1.3, y0 + .96 * h, MARBLE)], MARBLE, seg, (x, 0, z))
    slab(k[name], (x, y0 + .95 * h, z), (r * 2.9, .05 * h, r * 2.9), MARBLE)


def column(k: Stock) -> None:
    slab(k['stone'], (0, BASE, 0), (1.7, 2.6, 1.7), SHADE_, MARBLE)
    turned(k, 'stone', [(.72, .6), (.66, .8), (.52, .95), (.45, 7.6), (.62, 8.0)], MARBLE, 12, smooth=False)
    slab(k['stone'], (0, 8.0, 0), (1.35, .30, 1.35), MARBLE)
    k['gold'].ball((0, 8.72, 0), (.42, .46, .42), GOLD, 10, 7)
    ring(k['gold'], 1.0, .56, .06, GOLD, 10)


def aqueduct(k: Stock) -> None:
    tone = mix(MARBLE, hx('#e0b088'), .45)
    for i in range(3):
        x = -6 + 4 * i
        arch(k, 'stone', (x, x + 4), (BASE, 7.6), 1.5, tone, .55, 7)
        for j in range(2):
            arch(k, 'stone', (x + 2 * j, x + 2 * j + 2), (7.9, 11.8), 1.2, tone, .34, 5)
    for y, h, d in ((7.55, .4, 1.8), (11.75, .5, 1.6), (12.2, .8, .3)):
        slab(k['stone'], (0, y, 0), (12.3, h, d), MARBLE)
    quads(k['glow'], np.array([[[-6.1, 12.5, .5], [6.1, 12.5, .5], [6.1, 12.5, -.5], [-6.1, 12.5, -.5]]]), hx('#6ad0ff'))


def shrine(k: Stock, w: float = 6.4, d: float = 8.0, n: int = 4) -> None:
    """A temple with its front to +z."""
    for i in range(3):
        slab(k['stone'], (0, BASE if i == 0 else .35 * i, 0), (w + 1.5 - .5 * i, 2.35 if i == 0 else .35, d + 1.5 - .5 * i), SHADE_, MARBLE)
    slab(k['stone'], (0, 1, 0), (w - 2.2, 4.9, d - 2.4), SHADE_ * .8, MARBLE * .9, lid=False)
    _window(k, (0, 1.05, d / 2 - 1.2), 1.3, 3.2, hx('#ffb45a'))
    for x in np.linspace(-w / 2 + .3, w / 2 - .3, n):
        for s in (-1, 1):
            pillar(k, x, s * (d / 2 - .3), 1.05, 6.0, .34, 8)
    for z in np.linspace(-d / 2 + .3, d / 2 - .3, 5)[1:-1]:
        for s in (-1, 1):
            pillar(k, s * (w / 2 - .3), z, 1.05, 6.0, .34, 7)
    slab(k['stone'], (0, 6.0, 0), (w + .3, .8, d + .3), MARBLE)
    slab(k['gold'], (0, 6.2, 0), (w + .36, .12, d + .36), GOLD)
    e, t, z = w / 2 + .3, 6.8, d / 2 + .3
    for s in (-1, 1):
        quads(k['stone'], np.array([[[-e * s, t, z * s], [e * s, t, z * s], [0, t + 1.9, z * s], [0, t + 1.9, z * s]]]), MARBLE * .92)
        quads(k['tile'], np.array([[[e, t, z], [e, t, -z], [0, t + 1.95, -z], [0, t + 1.95, z]] if s > 0 else [[-e, t, -z], [-e, t, z], [0, t + 1.95, z], [0, t + 1.95, -z]]]), TERRA)
        k['gold'].ball((0, t + 2.0, z * s), (.2, .3, .2), GOLD, 6, 4)


# ── the pyramid kings ───────────────────────────────────────────────────────
SAND, SAND2, LAPIS = hx('#e8b870'), hx('#b8804c'), hx('#1c5ab8')


def obelisk(k: Stock) -> None:
    slab(k['stone'], (0, BASE, 0), (2.5, 2.9, 2.5), SAND2, SAND)
    slab(k['stone'], (0, .9, 0), (1.6, 12.6, 1.6), SAND, SAND * 1.1, .66, lid=False)
    turned(k, 'gold', [(.76, 13.45), (.01, 15)], GOLD, 4, (0, 0, 0), False)
    for i in range(6):
        for s in (-1, 1):
            y = 2.2 + 1.8 * i
            deep = .8 * (1 - .34 * (y - .9) / 12.6) + .02
            slab(k['gold'] if i % 2 else k['plain'], (0, y, s * deep), (.50 - .03 * i, .9, .04), GOLD if i % 2 else LAPIS)


def steep(k: Stock, at: tuple, half: float, high: float, cap: float = .16, name: str = 'stone') -> None:
    """A pyramid with a golden top."""
    x, y, z = at
    a = half * math.sqrt(2)
    turned_at = lambda n, rows, tone: turned(k, n, rows, tone, 4, (x, 0, z), False)
    turned_at(name, [(a * (1 - BASE / high), y + BASE, SAND2), (a * .5, y + high * .5, SAND), (a * cap, y + high * (1 - cap), SAND * 1.05)], SAND)
    turned_at('gold', [(a * cap * 1.04, y + high * (1 - cap)), (.01, y + high)], GOLD)


def pyramid(k: Stock) -> None:
    steep(k, (0, 0, 0), 9.4, 15)
    steep(k, (10.0, 0, 5.5), 2.6, 4.4)
    slab(k['stone'], (0, BASE, 9.2), (2.6, 4.4, 2.2), SAND2, SAND, .86)
    _window(k, (0, .2, 10.25), 1.0, 1.7, hx('#ffb45a'))


def colossus(k: Stock) -> None:
    """A king on his throne."""
    s_ = k['stone']
    slab(s_, (0, BASE, .5), (4.4, 2.9, 5.0), SAND2, SAND)
    slab(s_, (0, .9, -.7), (2.9, 2.3, 2.1), SAND2, SAND)
    slab(s_, (0, 3.1, -1.5), (2.6, 2.2, .5), SAND, SAND * 1.1)
    for s in (-1, 1):
        slab(s_, (s * .62, .9, 1.35), (.82, 2.3, .85), SAND, SAND, .92)        # shins
        slab(s_, (s * .62, 3.05, .45), (.90, .85, 2.5), SAND * 1.05)           # thighs
        slab(s_, (s * .62, .9, 2.0), (.80, .36, 1.1), SAND)                    # feet
        sweep(s_, [(s * 1.30, 5.75, -.4), (s * 1.48, 4.7, -.35), (s * 1.10, 4.02, .5), (s * .70, 4.0, 1.3)], (.40, .36, .30, .22), SAND * 1.05, 2, 6)
        sweep(k['gold'], [(s * .50, 8.3, .15), (s * .88, 7.4, -.05), (s * .78, 6.3, .28), (s * .62, 5.5, .50)], (.16, .34, .28, .16), GOLD, 2, 6)   # headcloth
    turned(k, 'stone', [(.95, 3.7), (.92, 4.6), (1.28, 5.7), (.9, 6.2), (.42, 6.35), (.42, 6.7)], SAND * 1.05, 9, (0, 0, -.35))
    ring(k['gold'], 5.85, 1.12, .22, GOLD, 12, (0, -.28))
    k['stone'].ball((0, 7.45, .02), (.62, .80, .66), SAND * 1.1, 10, 7)
    k['gold'].ball((0, 7.85, -.28), (.90, .78, .74), GOLD, 11, 6)
    slab(k['gold'], (0, 5.80, .56), (.18, .82, .18), LAPIS)
    for s in (-1, 1):
        k['lamp'].ball((s * .24, 7.52, .60), (.10, .05, .05), hx('#5cf0e0'), 5, 3)
    pole(k['gold'], (0, 8.35, .3), (0, 9.0, .45), .10, .04, GOLD, 5)


def ruin(k: Stock) -> None:
    for x, z, w, h, yaw in ((-.5, .2, 1.3, 2.9, .2), (.9, -.3, 1.1, 2.3, .9), (.3, 1.0, .9, 2.35, -.5), (-1.1, -.8, .8, 2.5, 1.2)):
        slab(k['stone'], (x, BASE, z), (w, h + 1.0, w * .85), SAND2, SAND, .9, yaw)


PROPS = {'tower_a': tower_a, 'tower_b': tower_b, 'tower_c': tower_c, 'block': block, 'sign': sign, 'chimney': chimney, 'mill': mill, 'house': house, 'shed': shed, 'gasholder': gasholder, 'airship': airship, 'ship': ship, 'reef': reef, 'skerry': skerry,
         'turret': turret, 'crag': crag, 'banner': banner, 'column': column, 'aqueduct': aqueduct, 'shrine': shrine, 'obelisk': obelisk, 'pyramid': pyramid, 'colossus': colossus, 'ruin': ruin}
