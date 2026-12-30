"""The hollow autumn oak: cut open at the front, with roots, shelves, ground and far hills. The floor is y = 0, the opening faces +z.
Two houses: a high one for upright screens, a broad one for sideways screens. larder/house.ts and larder/leaves.ts hold the same places."""
from __future__ import annotations

import math
from typing import NamedTuple

import numpy as np
from geo import noise2
from shapes import Geo, grid_faces, hx, lathe, mix, posed, sweep

FRONT, BACK = 1.1, -2.1
BARK, BARK2, MOSS = hx('#6d4a34'), hx('#9a6d49'), hx('#7fa043')
PALE, INNER, WHITE = hx('#f0c98f'), hx('#b9794a'), hx('#ffffff')
LEAVES = ('#f2a02c', '#e87b28', '#f6c445', '#d9552f', '#b9b53c')
ROW, FIRST, GAP, BED = 2.38, 3.15, 3.02, .635
ALONG = 108                                 # points along the edge of the hollow


class Hollow(NamedTuple):
    half: float                             # half width inside
    top: float
    rise: float                             # height at which the arch begins
    boxes: list                             # (x, y) of each box
    shelves: list                           # (y, half width)
    posts: list                             # (x, y from, y to)
    jars: list                              # (x, y, length of the rope)
    flags: tuple                            # x of the ends, y, sag, number
    crown: list                             # bunches of leaves: x, y, z, size
    path: tuple                             # half width of the trodden earth, and how much wider per step to the front
    stools: list                            # toadstools: x, z, height, size, colour


def _rows(count: int, across: int) -> list:
    return [((k % across - (across - 1) / 2) * GAP, FIRST + ROW * (k // across)) for k in range(count)]


RED, ORANGE = '#e2493c', '#e88a34'
TALL = Hollow(4.55, 13.15, 8.2, [*_rows(9, 3), (0, FIRST + ROW * 3)], [(FIRST + ROW * r, 4.55 if r < 3 else 2.4) for r in range(4)],
              [(s * GAP / 2, FIRST + ROW * r, FIRST + ROW * (r + 1) - .2) for s in (-1, 1) for r in range(3)],
              [(-3.15, 11.35, .55), (3.15, 11.35, .55)], (3.05, 12.35, .55, 11),
              [(-5.1, 12.9, .5, 1.6), (-3.3, 14.1, .3, 1.35), (-5.9, 11.3, .2, 1.1), (5.2, 12.7, .5, 1.65), (3.5, 14.1, .3, 1.3), (6.0, 11.0, .2, 1.1), (.2, 14.7, 0, 1.05), (-1.6, 14.7, .1, 1.05), (1.9, 14.7, .1, 1.0),
               (0, 14.05, 1.0, .72), (-1.7, 13.9, 1.0, .74), (1.7, 13.9, 1.0, .74)],
              (2.6, .10), [(-3.9, 6.0, .68, .85, RED), (-5.0, 5.0, .9, .55, RED), (5.0, 5.6, .8, .7, ORANGE), (4.4, 6.9, .45, .42, ORANGE), (-4.9, 9.6, .5, .5, RED)])
WIDE = Hollow(7.75, 9.4, 6.2, _rows(10, 5), [(FIRST, 7.75), (FIRST + ROW, 7.75)], [(s * x * GAP, FIRST, FIRST + ROW - .2) for s in (-1, 1) for x in (.5, 1.5)],
              [(-4.53, 7.95, .35), (4.53, 7.95, .35)], (4.6, 8.62, .42, 15),
              [(-8.4, 8.4, .4, 1.25), (-6.9, 9.6, .4, 1.2), (-9.2, 7.0, .2, .9), (8.4, 8.6, .5, 1.55), (6.9, 10.0, .4, 1.35), (9.3, 6.9, .2, 1.1), (-5.0, 10.4, .3, 1.1), (-3.0, 10.9, .2, 1.05), (-1.0, 11.2, .1, 1.05), (1.0, 11.3, .1, 1.1),
               (3.0, 11.1, .2, 1.15), (5.0, 10.7, .3, 1.2), (-3.9, 9.9, 1.0, .70), (-1.3, 10.3, 1.0, .72), (1.3, 10.35, 1.0, .72), (3.9, 10.0, 1.0, .74),
               (-2.6, 10.1, 1.0, .70), (0, 10.4, 1.0, .70), (2.6, 10.2, 1.0, .70), (-5.6, 8.95, 1.0, .72), (5.6, 9.1, 1.0, .74), (-6.9, 7.7, 1.0, .62), (7.0, 7.7, 1.0, .70)],
              (6.3, .06), [(-7.0, 4.9, .68, .85, RED), (-8.3, 4.0, .9, .55, RED), (7.6, 4.6, .8, .7, ORANGE), (8.6, 5.4, .45, .42, ORANGE), (-9.6, 5.2, .5, .5, RED)])
HOUSES = {'tall': TALL, 'wide': WIDE}


def outline(h: Hollow) -> np.ndarray:
    """Edge of the hollow from the right foot over the top to the left foot."""
    side = ALONG // 4
    up = np.stack([np.full(side, h.half), np.linspace(0, h.rise, side, endpoint=False)], -1)
    a = np.linspace(0, math.pi, ALONG - 2 * side)
    return np.vstack([up, np.stack([np.cos(a) * h.half, h.rise + np.sin(a) * (h.top - h.rise)], -1), up[::-1] * [-1, 1]])


def outward(line: np.ndarray) -> np.ndarray:
    d = np.gradient(line, axis=0)
    n = np.stack([d[:, 1], -d[:, 0]], -1)
    return n / np.linalg.norm(n, axis=1)[:, None]


def shell(g: Geo, rows: list, colours: list, towards: np.ndarray) -> Geo:
    """Joins lines of equal length into a skin that looks `towards` a direction, one per point of a line."""
    n, m = len(rows[0]), len(rows)
    return g.add(np.vstack(rows), grid_faces(m, n), np.vstack([np.broadcast_to(c, (n, 3)) for c in colours]), True).face(np.tile(np.broadcast_to(towards, (n, 3)), (m, 1)))


def trunk(h: Hollow) -> dict:
    """bark; room: the side walls; cut: the sawn edge with, per point, how far across and along it lies; wall: the boards at the back."""
    line = outline(h); n = outward(line); out = np.column_stack([n, np.zeros(len(n))])
    at = lambda off, z: np.column_stack([line + n * np.asarray(off, float).reshape(-1, 1), np.full(len(line), z)])
    wide = .82 + 1.0 * np.exp(-line[:, 1] / 1.3) + .16 * (noise2(line[:, 0] * .8 + 9, line[:, 1] * .8) - .5)
    steps = np.linspace(0, 1, 7)
    cut = shell(Geo(), [at(0 * wide, FRONT - .10)] + [at(.05 + (wide - .05) * t, FRONT) for t in steps], [WHITE] * 8, (0, 0, 1))
    far = np.concatenate([[0], np.hypot(*np.diff(line, axis=0).T).cumsum()])
    uv = np.vstack([np.stack([np.full(len(line), t), far], -1) for t in (0, *steps)])
    ridge = lambda k: .20 * noise2(line[:, 0] * 1.9 + line[:, 1] * 2.3, np.full(len(line), k * .8), 5) + .10 * noise2(line[:, 0] * 5, line[:, 1] * 5 + k, 9)
    rows, tints = [], []
    for k, (off, z) in enumerate(((0, FRONT), (.16, FRONT + .10), (.34, FRONT + .02), (.46, FRONT - .3), (.52, FRONT - 1.0), (.50, FRONT - 2.2), (.40, FRONT - 4.0))):
        r = ridge(k)
        rows.append(at(wide + off + r * (k > 0), z))
        moss = np.clip(n[:, 1] * 1.2 - 1.05 + 1.5 * noise2(line[:, 0] * 1.6, line[:, 1] * 1.6 + k * .7, 8), 0, 1)
        tints.append(mix(mix(BARK, BARK2, (r / .30)[:, None]), MOSS, moss[:, None]))
    bark = shell(Geo(), rows, tints, out)
    room = shell(Geo(), [at(0, z) for z in np.linspace(FRONT - .10, BACK, 5)], [mix(PALE, INNER, min(1, .5 + t)) for t in np.linspace(0, .6, 5)], -out)
    return {'cut': (cut, uv), 'bark': bark, 'wood': room, 'wall': wall(h)}


def wall(h: Hollow, down: int = 40) -> Geo:
    ys = np.linspace(-.1, h.top, down)
    w = np.where(ys < h.rise, h.half, h.half * np.sqrt(np.clip(1 - ((ys - h.rise) / (h.top - h.rise)) ** 2, 0, 1))) + .03
    across = round(h.half * 6.6)
    X, Y = np.linspace(-1, 1, across)[None] * w[:, None], np.repeat(ys[:, None], across, 1)
    return Geo().add(np.stack([X, Y, np.full_like(X, BACK)], -1).reshape(-1, 3), grid_faces(down, across), WHITE, True).face((0, 0, 1))


def roots(h: Hollow) -> Geo:
    g, out = Geo(), h.half - 4.55
    paint = lambda t, n: mix(mix(BARK, BARK2, noise2(n[:, 0] * 3, n[:, 1] * 3 + t * 9, 2)[:, None]), MOSS, np.clip(n[:, 1] * 1.5 - .6, 0, 1)[:, None])
    for s in (-1, 1):
        for x, z, long, r in ((5.6 + out, .8, 2.6, .85), (5.9 + out, -.8, 3.4, .95), (5.2 + out, 1.6, 1.8, .55)):
            sweep(g, [(s * (x - .5), 1.9, z - .6), (s * (x + .1), .65, z), (s * (x + long * .5), .16, z + .7), (s * (x + long), -.25, z + 1.3)], (r * .8, r * .85, r * .5, .08), BARK, 5, 12, paint)
    return g


def shelves(h: Hollow) -> Geo:
    """Boards, posts, and the ten boxes that hold food first and become beds later."""
    g = Geo()
    for y, half in h.shelves:
        g.box((0, y - .09, -1.05), (2 * half, .18, 2.1), hx('#b27a49'), bevel=.05)
        g.box((0, y - .10, .02), (2 * half, .26, .10), hx('#cf9660'), bevel=.04)
    for x, low, high in h.posts:
        g.tube((x, low, -.12), (x, high, -.12), .085, .075, hx('#a56f40'), 8)
    for x, y in h.boxes:
        g.merge(posed(bed_frame(), (x, y, -1.0), scale=BED))
    return g.box((0, -.05, -.4), (2 * h.half + .3, .16, 3.4), hx('#c98f58'), bevel=.05)


def bed_frame() -> Geo:
    """About 4.3 wide, front is +z."""
    g = Geo()
    g.box((0, .14, 0), (4.3, .28, 1.9), hx('#b9804c'), bevel=.09)
    g.box((0, .34, .93), (4.2, .24, .12), hx('#c9925a'), bevel=.05)
    for s in (-1, 1):
        g.box((s * 2.15, .55 if s < 0 else .42, 0), (.20, 1.10 if s < 0 else .84, 1.96), hx('#a56f40'), bevel=.09)
        for z in (-.9, .9):
            g.ball((s * 2.15, 1.16 if s < 0 else .90, z), .15, hx('#c48d55'), 9, 6)
    return g


def branches(h: Hollow) -> dict:
    """What the leaves hang on: two boughs and the dark inside of each bunch. The leaves themselves are drawn one by one."""
    wood, inside = Geo(), Geo()
    for s in (-1, 1):
        x, y = h.half - 1.15, h.top - .55
        sweep(wood, [(s * x, y, -.8), (s * (x + 1.3), y + 1.1 * (h is TALL) - .5 * (h is WIDE), -.9), (s * (x + 2.5), y + 1.5 * (h is TALL) - 1.6 * (h is WIDE), -.6)], (.75, .50, .22), BARK, 5, 10)
    for i, (x, y, z, r) in enumerate(h.crown):
        inside.ball((x, y, z), (r * .86, r * .72, r * .76), hx(LEAVES[(i * 2 + 1) % 5]) * .5, 14, 9, lumps=.3, seed=i)
    return {'bark': wood, 'leaf': inside}


def ground(h: Hollow, rng: np.random.Generator) -> dict:
    """Mossy clearing with a trodden path, toadstools and clover flowers. The grass is drawn blade by blade."""
    soil, plants, stools = Geo(), Geo(), Geo()
    n, m = 64, 52
    bend = lambda k: np.sign(k) * np.abs(k) ** 1.5                              # more points where the mice are
    x, z = np.meshgrid(bend(np.linspace(-1, 1, n)) * 36, 3 + bend(np.linspace(-1, 1, m)) * 29, indexing='ij')
    path = np.exp(-((x - .5 * np.sin(z * .35)) / (h.path[0] + h.path[1] * np.clip(z, 0, 20))) ** 4) * (z > -1)
    y = -.02 + .55 * (noise2(x * .16, z * .16, 6) - .5) * np.clip((np.hypot(x, z) - 7 - (h.half - 4.55)) / 6, 0, 1)
    grass = mix(hx('#6f9e3a'), hx('#a8c552'), noise2(x * .5, z * .5, 2)[..., None])
    soil.add(np.stack([x, y, z], -1).reshape(-1, 3), grid_faces(n, m), mix(grass, hx('#dcb67c'), (.85 * path)[..., None]).reshape(-1, 3), True).face((0, 1, 0))
    for sx, sz, high, r, colour in h.stools:
        stools.merge(posed(toadstool(colour, high, r), (sx, 0, sz)))
    for _ in range(40):
        x0, z0 = rng.choice((-1, 1)) * rng.uniform(h.path[0] + 1.3, h.path[0] + 5), rng.uniform(3, 15 if h is TALL else 8)
        plants.tube((x0, 0, z0), (x0, .42, z0 + .05), .018, .018, hx('#5d8c34'), 4)
        plants.ball((x0, .46, z0 + .05), (.10, .08, .10), hx(('#ffffff', '#ffe07a', '#f7a8c4')[rng.integers(3)]), 7, 5)
    return {'soil': soil, 'leaf': plants, 'food': stools}


def toadstool(colour: str, h: float, r: float) -> Geo:
    cap, pale = hx(colour), hx('#fff4e2')
    g = lathe(Geo(), [(.26 * r, 0), (.20 * r, h * .4), (.24 * r, h * .85), (.7 * r, h * .84), (r, h * .88), (r * .96, h * 1.06), (r * .72, h * 1.30), (r * .34, h * 1.44), (.01, h * 1.47)], [pale, pale, pale, pale, cap, cap, cap, cap, cap], 22)
    for a, t in ((.2, .62), (1.5, .74), (2.7, .58), (4.0, .7), (5.2, .6), (0, .05)):
        q = r * t
        y = np.interp(t, [0, .34, .72, .96], [1.47, 1.44, 1.30, 1.06]) * h
        g.ball((math.sin(a) * q, y, math.cos(a) * q), (.13 * r, .05, .13 * r), pale, 9, 6)
    return g


def oak_leaf() -> Geo:
    """One lobed leaf, white, about 1.1 long, a little folded along the middle. It stands on its stalk along +z and faces +y."""
    z = np.linspace(-.5, .6, 7)
    w = np.array([.02, .24, .17, .31, .20, .24, .01])
    v = np.vstack([np.stack([s * w, .05 + .28 * abs(s) * w - .10 * z * z, z], -1) for s in (-1, 0, 1)])
    c = np.vstack([np.tile(hx(k), (7, 1)) for k in ('#ffffff', '#d2d2d2', '#ffffff')])
    return Geo().add(v, grid_faces(3, 7), c, True)


def blade() -> Geo:
    return Geo().add(np.array([[-.05, 0, 0], [.05, 0, 0], [.02, .5, .05], [0, .8, .16]]), [[0, 1, 2], [0, 2, 3]], np.array([hx('#4e7f2c'), hx('#4e7f2c'), hx('#8fb746'), hx('#c6d968')]), True)


def hill(seed: int) -> Geo:
    """A far row of pines, about 20 wide, as a flat shape. Red is the far colour, green the haze below."""
    g, rng, far, haze = Geo(), np.random.default_rng(seed), np.array([1., 0, 0]), np.array([0, 1., 0])
    x = np.linspace(-10, 10, 60)
    y = 1.2 * noise2(x * .3 + seed, x * 0 + .5, seed) + .4
    v = np.vstack([np.stack([x, y, 0 * x], -1), np.stack([x, 0 * x - 8, 0 * x], -1)])
    g.add(v, [[i, 60 + i, 61 + i, i + 1] for i in range(59)], np.vstack([np.tile(far, (60, 1)), np.tile(haze, (60, 1))]), True).face((0, 0, 1))
    for q in rng.uniform(-9.6, 9.6, 34):
        h, base = rng.uniform(1.0, 2.3), float(np.interp(q, x, y)) - .2
        for k in range(3):
            w, b = h * (.30 - .07 * k), base + h * (.16 + .24 * k)
            g.add([(q - w, b, .02), (q + w, b, .02), (q, b + h * .42, .02)], [[0, 1, 2]], far, True).face((0, 0, 1))
    return g
