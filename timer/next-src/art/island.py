"""The floating island and everything that stands still on it. The formulas are the same as in src/castle/ground.ts."""
import math

import numpy as np

from geo import Geo, RNG, hx, mix, noise2, vary

GRASS, GRASS2, SAND, PATH = hx('#7fc247'), hx('#56a044'), hx('#e3c58a'), hx('#dcb27a')
ROCK = [hx('#b98a76'), hx('#9c7078'), hx('#7f5c78'), hx('#654c70')]
TIMBER, TIMBER2, ROPE = hx('#e8a045'), hx('#b9722f'), hx('#5b4a55')
VIEW = math.radians(32)
MOAT_IN, MOAT_OUT, WATER_Y = 6.75, 7.95, -.34
FALL_A = math.radians(75)
U = np.array([math.sin(FALL_A), math.cos(FALL_A)])
W = np.array([math.cos(FALL_A), -math.sin(FALL_A)])


def super_r(a, d, p=4.0):
    return d / (np.abs(np.cos(a)) ** p + np.abs(np.sin(a)) ** p) ** (1 / p)


def edge(a):
    diff = np.arctan2(np.sin(a - VIEW), np.cos(a - VIEW))
    return 9.5 + 2.1 * np.exp(-(diff / .95) ** 2) + .55 * (noise2(np.cos(a) * 2.4 + 5, np.sin(a) * 2.4 + 5, 3) - .5)


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def ground_y(x, z):
    x, z = np.asarray(x, float), np.asarray(z, float)
    d = np.hypot(x, z) / super_r(np.arctan2(x, z), 1.0)
    dip = smooth(MOAT_IN - .15, MOAT_IN + .3, d) - smooth(MOAT_OUT - .3, MOAT_OUT + .15, d)
    return -.95 * dip + .10 * noise2(x * .7, z * .7, 1) * smooth(7.9, 8.6, d)


def island():
    g, seg = Geo(), 220
    a = np.linspace(0, math.tau, seg, endpoint=False)
    R = edge(a)
    inner = [1.2, 2.4, 3.4, 4.1, 4.7, 5.2, 5.7, 6.2, 6.55, 6.7, 6.85, 7.05, 7.3, 7.55, 7.75, 7.95, 8.15]
    rows = [np.full(seg, d) for d in inner] + [8.15 + (R * .97 - 8.15) * t for t in np.linspace(0, 1, 13)[1:]]
    verts, cols = [], []
    for d in rows:                                                            # grassy top
        r = super_r(a, d)
        x, z = np.sin(a) * r, np.cos(a) * r
        dip = smooth(MOAT_IN - .15, MOAT_IN + .3, d) - smooth(MOAT_OUT - .3, MOAT_OUT + .15, d)
        y = ground_y(x, z) - .25 * smooth(.93, .97, d / R)
        c = mix(GRASS2, GRASS, smooth(.25, .75, noise2(x * .55, z * .55, 7))[:, None])
        yard = np.exp(-(((x - 3.6) / 2.6) ** 2 + ((z - 9.0) / 1.15) ** 2) ** 2)
        path = np.exp(-((x + .15 * np.sin(z * 2)) / .95) ** 4) * (z > 4) * (1 - smooth(9.7, 10.7, z))
        court = 1 - smooth(4.2, 5.2, d)
        worn = np.maximum(np.maximum(yard, path), court * .8) + .35 * (noise2(x * 2.1, z * 2.1, 9) - .5)
        c = mix(c, PATH, smooth(.42, .58, worn)[:, None])
        c = mix(c, SAND, np.clip(dip * 1.6, 0, 1)[:, None])
        verts.append(np.stack([x, y, z], -1)); cols.append(c)
    top = len(verts)
    prof = [(1.0, -.55, GRASS2), (1.005, -.85, mix(GRASS2, ROCK[0], .35)), (.985, -1.05, ROCK[0]), (.97, -1.8, ROCK[0]), (.90, -2.1, ROCK[1]), (.86, -3.1, ROCK[1]),
            (.75, -3.5, ROCK[2]), (.68, -4.7, ROCK[2]), (.52, -5.3, ROCK[3]), (.42, -6.7, ROCK[3]), (.22, -7.6, ROCK[3]), (.05, -8.8, ROCK[3])]
    for k, (f, y, c) in enumerate(prof):                                      # rock underneath
        r = super_r(a, R * f)
        jag = 0 if k < 2 else 1
        r = r * (1 + jag * .11 * (noise2(a * 9 + k, np.full(seg, k * .8), 5) - .5))
        yy = y + jag * (noise2(np.cos(a) * 4 + 9, np.sin(a) * 4 + 9, k + 11) - .5)
        verts.append(np.stack([np.sin(a) * r, yy, np.cos(a) * r], -1))
        cols.append(np.asarray(c) * (1 + .16 * (noise2(a * 14, np.full(seg, k * 1.0), 6) - .5))[:, None])
    v, c = np.vstack([[[0, 0, 0]], *verts]), np.vstack([[PATH], *cols])
    soft, hard = [[0, 1 + i, 1 + (i + 1) % seg] for i in range(seg)], []
    for k in range(len(verts) - 1):
        for i in range(seg):
            j = (i + 1) % seg
            (soft if k < top + 1 else hard).append([1 + k * seg + i, 1 + (k + 1) * seg + i, 1 + (k + 1) * seg + j, 1 + k * seg + j])
    g.add(v, soft, c, True)
    g.f += hard; g.smooth += [False] * len(hard)
    return g


def water():
    """Moat, stream and waterfall. uv: distance along the flow, position across it (0..1). The mask is 1 where water falls."""
    seg = 160
    a = np.linspace(0, math.tau, seg + 1)
    ds = [MOAT_IN - .05, MOAT_IN + .2, MOAT_IN + .45, MOAT_OUT - .4, MOAT_OUT - .15, MOAT_OUT + .05]
    pos, uv, tri, fall = [], [], [], []
    walk = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(np.stack([np.sin(a), np.cos(a)]) * super_r(a, 7.3), axis=1)))])
    walk *= round(walk[-1]) / walk[-1]                                        # whole number, so the pattern closes
    for k, d in enumerate(ds):
        r = super_r(a, d)
        pos.append(np.stack([np.sin(a) * r, np.full(seg + 1, WATER_Y), np.cos(a) * r], -1))
        uv.append(np.stack([walk, np.full(seg + 1, k / (len(ds) - 1))], -1)); fall.append(np.zeros(seg + 1))
    m = seg + 1
    tri += [t for k in range(len(ds) - 1) for i in range(seg) for t in ((k * m + i, (k + 1) * m + i, (k + 1) * m + i + 1), (k * m + i, (k + 1) * m + i + 1, k * m + i + 1))]
    base, n = len(ds) * m, 13
    r0, r1 = float(super_r(FALL_A, MOAT_OUT - .4)), float(super_r(FALL_A, edge(np.array(FALL_A))))
    prof = [(r0, WATER_Y + .01), (r0 + 1.2, WATER_Y + .015), (r1 - .5, WATER_Y + .02), (r1 + .02, WATER_Y - .05), (r1 + .30, -.62), (r1 + .46, -1.3), (r1 + .62, -2.6), (r1 + .74, -4.6), (r1 + .82, -7.6)]
    length = np.concatenate([[0], np.cumsum([math.dist(p, q) for p, q in zip(prof, prof[1:])])])
    for k, (r, y) in enumerate(prof):
        t = np.linspace(-1, 1, n)
        q = U[None] * (r + (.07 * np.sin(np.arange(n) * 2.4) if k > 3 else 0 * t))[:, None] + W[None] * (t * (.62 + .04 * k))[:, None]
        pos.append(np.stack([q[:, 0], np.full(n, y), q[:, 1]], -1)); uv.append(np.stack([np.full(n, length[k]), (t + 1) / 2], -1)); fall.append(np.full(n, 1.0 if k > 3 else 0.0))
    tri += [t for k in range(len(prof) - 1) for i in range(n - 1) for t in ((base + k * n + i, base + (k + 1) * n + i, base + (k + 1) * n + i + 1), (base + k * n + i, base + (k + 1) * n + i + 1, base + k * n + i + 1))]
    p, tri = np.vstack(pos), np.array(tri)
    nrm = np.zeros_like(p)
    face = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]])
    flip = (face[:, 1] < 0) & (np.abs(face[:, 1]) > np.abs(face[:, 0]) * .2)
    tri[flip] = tri[flip][:, ::-1]
    face = np.cross(p[tri[:, 1]] - p[tri[:, 0]], p[tri[:, 2]] - p[tri[:, 0]])
    for k in range(3):
        np.add.at(nrm, tri[:, k], face)
    nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
    col = np.hstack([np.ones((len(p), 3)), np.concatenate(fall)[:, None]])
    return p, nrm, col, tri, np.vstack(uv)


def at(deg, d):
    a = math.radians(deg)
    r = float(super_r(a, d))
    return math.sin(a) * r, math.cos(a) * r


TREES = ((-62, 8.9, 1.15, False), (-78, 8.7, .9, True), (-100, 8.8, 1.2, False), (-125, 8.9, 1.1, False), (-150, 8.8, 1.0, True), (175, 8.9, 1.15, False),
         (150, 8.8, 1.0, False), (128, 8.9, 1.2, False), (108, 8.8, .85, True), (92, 8.9, 1.1, False), (-44, 9.2, .95, False), (56, 10.6, .9, False))
BUSHES = ((-52, 9.1, .42), (-30, 9.2, .38), (-14, 9.9, .34), (40, 11.0, .36), (64, 10.2, .4), (84, 9.3, .42), (118, 8.7, .4), (-90, 9.0, .4), (-112, 8.6, .4))


def canopy(g, x, z, s=1.0, blossom=False, y=0.0):
    leaf, dark = (hx('#ff9fb2'), hx('#ec6f93')) if blossom else (hx('#7ccb4e'), hx('#3f9a4b'))
    puffs = [(0, 1.75, 0, .78), (.52, 1.42, .12, .55), (-.50, 1.45, .18, .56), (.08, 1.35, .52, .56), (-.05, 1.42, -.5, .55), (.18, 2.22, .02, .50)]
    for k, (px, py, pz, r) in enumerate(puffs):
        t = RNG.random()
        g.ball((x + px * s, y + py * s, z + pz * s), r * s, leaf, 22, 14, lambda u: mix(dark, leaf, np.clip(.45 + .6 * u[:, 1] + .2 * t, 0, 1)[:, None]), lumps=.35, seed=k + x)


def trunk(g, x, z, s=1.0, y=0.0):
    c = hx('#9a6238')
    g.tube((x, y - .1, z), (x + .05 * s, y + .55 * s, z), .17 * s, .13 * s, c, 9, False)
    g.tube((x + .05 * s, y + .55 * s, z), (x, y + 1.3 * s, z), .13 * s, .10 * s, c, 9, False)


def bushes():
    g = Geo()
    for deg, d, s in BUSHES:
        x, z = at(deg, d)
        y = float(ground_y(x, z))
        for k in range(4):
            a, r = k * 1.7 + x, s * (.6 + .4 * RNG.random())
            g.ball((x + math.cos(a) * s * .55, y + r * .55, z + math.sin(a) * s * .55), r, hx('#4fa84b'), 16, 10,
                   lambda u: mix(hx('#3a8f49'), hx('#93d656'), np.clip(.4 + .6 * u[:, 1], 0, 1)[:, None]), lumps=.4, seed=k)
    return g


def meadow():
    """Grass tufts and flowers. They bend in the wind."""
    g = Geo()
    blooms = [hx('#ffffff'), hx('#ffd84f'), hx('#ff7f8f'), hx('#c99bff')]
    for _ in range(520):
        deg, d = RNG.uniform(-180, 180), RNG.uniform(8.15, 11.2)
        x, z = at(deg, d)
        if d > float(edge(np.array(math.radians(deg)))) * .94 or (abs(x) < 1.2 and z > 4) or abs(deg - 75) < 7 or (1 < x < 6.2 and 7.9 < z < 10.2):
            continue
        y = float(ground_y(x, z))
        if RNG.random() < .36:
            g.tube((x, y, z), (x, y + .16, z), .014, .012, GRASS2, 4, False)
            g.ball((x, y + .18, z), (.065, .04, .065), blooms[RNG.integers(4)], 7, 4)
        else:
            for k in range(3):
                q = RNG.uniform(0, 6.28)
                g.tube((x + .04 * k, y - .02, z), (x + .04 * k + math.cos(q) * .07, y + .17, z + math.sin(q) * .07), .030, .002, mix(GRASS, hx('#c8ec74'), RNG.random() * .6), 4, False)
    return g


def scenery():
    """Trunks, rocks, stream banks and the bridge."""
    g = Geo()
    for deg, d, s, _ in TREES:
        x, z = at(deg, d)
        trunk(g, x, z, s, float(ground_y(x, z)))
    for s in (-1, 1):
        for r in np.arange(8.6, 11.0, .42):
            q = U * r + W * s * (.86 + RNG.random() * .12)
            g.ball((q[0], -.08, q[1]), (.27 + RNG.random() * .1, .24, .27), vary(hx('#cdb9b4'), .2), 12, 8, lumps=.35, seed=r)
    for deg, d, s in ((-20, 10.4, .34), (-24, 10.7, .2), (47, 10.9, .3), (-70, 9.4, .3), (100, 9.4, .35)):
        x, z = at(deg, d)
        g.ball((x, float(ground_y(x, z)) + s * .05, z), (s, s * .75, s * .9), hx('#cbbac6'), 14, 9, lumps=.5, seed=deg)
    for i, z in enumerate(np.arange(5.25, 8.55, .27)):
        g.box((0, .02 + .10 * math.sin((z - 5.2) / 3.3 * math.pi), z), (2.0, .10, .24), vary(hx('#c98d4e'), .25), RNG.normal(0, .015), bevel=.025)
    for s in (-1, 1):
        zs = (5.35, 6.4, 7.45, 8.5)
        for z in zs:
            g.tube((s * 1.02, -.3, z), (s * 1.02, .72, z), .07, .06, hx('#a5672f'), 9)
            g.ball((s * 1.02, .76, z), .095, hx('#ffc94d'), 10, 7)
        for a, b in zip(zs, zs[1:]):
            m = (s * 1.02, .45, (a + b) / 2)
            g.tube((s * 1.02, .64, a), m, .026, .026, ROPE, 5, False); g.tube(m, (s * 1.02, .64, b), .026, .026, ROPE, 5, False)
    return g


def yard():
    """Pallet for the cut stone, and a block on a stump that is being shaped."""
    g, stone = Geo(), hx('#eed8c4')
    g.box((4.2, .05, 8.95), (4.1, .10, 1.8), hx('#b9793f'), bevel=.03)
    g.tube((1.95, 0, 10.62), (1.95, .42, 10.62), .30, .34, hx('#a5672f'), 14)
    g.box((1.95, .60, 10.62), (.56, .34, .46), stone, .4, bevel=.05)
    return g


def cloud(seed, flat=.62):
    g, rng = Geo(), np.random.default_rng(seed + 100)
    white = hx('#ffffff')
    for k in range(9):
        t = (k - 4) / 4
        r = (1 - abs(t) ** 1.7 * .48) * (.74 + .24 * rng.random())
        g.ball((t * 1.75, r * .45 + (.45 * rng.random() if abs(t) < .6 else 0), rng.normal(0, .30)), (r, r * flat + .16, r * .9), white, 24, 16, lumps=.18, seed=seed + k)
    for k in range(14):
        t, q = rng.uniform(-.85, .85), rng.uniform(0, 6.28)
        r = .30 + .20 * rng.random()
        g.ball((t * 1.75, .42 + .62 * (1 - abs(t)) + .22 * math.sin(q), .62 * math.cos(q)), (r, r * .85, r), white, 18, 12, lumps=.18, seed=seed + 40 + k)
    return g


def islet(kind, offset):
    """Small neighbour islands that fill wide screens. Returns (body, turning sails or None, canopies)."""
    g, leaves, sails, seg = Geo(), Geo(), None, 36
    a = np.linspace(0, math.tau, seg, endpoint=False)
    prof = [(.0, .12, GRASS), (.75, .10, GRASS), (.97, .0, GRASS2), (1.0, -.22, GRASS2), (.93, -.42, ROCK[0]), (.8, -1.0, ROCK[1]), (.55, -1.6, ROCK[2]), (.28, -2.3, ROCK[3]), (.02, -2.9, ROCK[3])]
    v, c = [], []
    for k, (f, y, col) in enumerate(prof):
        r = 2.1 * f * (1 + .16 * (noise2(np.cos(a) * 2 + 3 + offset, np.sin(a) * 2 + 3, k // 4) - .5))
        v.append(np.stack([np.sin(a) * r, np.full(seg, y), np.cos(a) * r], -1)); c.append(np.tile(col, (seg, 1)))
    f = [[k * seg + i, (k + 1) * seg + i, (k + 1) * seg + (i + 1) % seg, k * seg + (i + 1) % seg] for k in range(len(prof) - 1) for i in range(seg)]
    g.add(np.vstack(v), f, np.vstack(c), False)

    def tree(x, z, s, blossom=False):
        trunk(g, x, z, s); canopy(leaves, x, z, s, blossom)
    if kind == 'quarry':
        for _ in range(16):
            q, r = RNG.uniform(0, 6.28), RNG.uniform(.2, 1.1)
            h = 1.5 * (1.3 - r) * RNG.uniform(.6, 1.1)
            g.box((math.cos(q) * r, .1 + h / 2, math.sin(q) * r - .3), (.62, h, .55), vary(hx('#e9d9cf'), .2), q, .86, .05)
        tree(-1.2, .7, .55)
    elif kind == 'mill':
        rings = [0, .12, .45, .9, 1.4, 1.85, 2.0, 2.1]                       # the shading is stored per ring, so the wall needs several
        for low, high in zip(rings, rings[1:]):
            g.tube((0, low, 0), (0, high, 0), .72 - .24 * low / 2.1, .72 - .24 * high / 2.1, hx('#fbeee0'), 20)
        g.tube((0, 2.1, 0), (0, 2.95, 0), .66, .03, hx('#ef6a5b'), 20)
        sails = Geo()                                                        # turns about z through (0, 1.85, .68)
        sails.ball((0, 0, -.04), .12, hx('#ffc94d'), 12, 8)
        for k in range(4):
            q = k * math.pi / 2
            e, n = np.array([math.cos(q), math.sin(q), 0]), np.array([-math.sin(q), math.cos(q), 0])
            sails.tube((0, 0, 0), e * 1.55, .035, .025, TIMBER2, 6)
            quad = np.array([e * .35, e * 1.5, e * 1.5 + n * .38, e * .35 + n * .30])
            sails.add(np.vstack([quad, quad + [0, 0, .03]]), [[3, 2, 1, 0], [4, 5, 6, 7]], hx('#fff7e8'))
        tree(1.25, .35, .6, True); tree(-1.2, -.3, .55)
    else:
        tree(0, 0, 1.0); tree(1.0, .5, .62, True); tree(-.9, .4, .7)
    return g, sails, leaves
