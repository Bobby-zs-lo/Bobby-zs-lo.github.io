"""The ruined hall of The Hoard: a floating rock, a polished floor, broken columns and the great rose window whose ten panes count the tenths."""
import math

import numpy as np

from kit import ribbon
from shapes import Geo, hx, lathe, mix, posed, scatter, sweep

STONE, STONE2, STONE3 = hx('#8f95c4'), hx('#666ba3'), hx('#3d4078')
TRIM, INLAY = hx('#d9b06a'), hx('#e8b85c')
ROCK, ROCK2, ROCK3 = hx('#54569a'), hx('#34356e'), hx('#1c1c48')
WALL_Z, ROSE_Y, ROSE_R, PANES = -6.6, 9.0, 4.3, 10
GLASS = [hx(c) for c in ('#4f6bff', '#6f5cff', '#9a4dff', '#c944f0', '#f03fc0', '#ff4488', '#ff5a55', '#ff7f36', '#ffa82e', '#ffd34a')]


def grid(rows: int, cols: int, wrap: bool = False) -> list:
    last = cols if wrap else cols - 1
    return [[i * cols + j, i * cols + (j + 1) % cols, (i + 1) * cols + (j + 1) % cols, (i + 1) * cols + j] for i in range(rows - 1) for j in range(last)]


def turn(v: np.ndarray, at: tuple) -> np.ndarray:
    """Flat drawing (x, y) to the plane of the wall."""
    return np.column_stack([v[:, 0], v[:, 1], np.zeros(len(v))]) + np.asarray(at, float)


# ── ground ───────────────────────────────────────────────────────────────────
def rock(rng: np.random.Generator) -> Geo:
    """Underside of the floating ruin: long shards of stone."""
    g, seg = Geo(), 48
    a = np.linspace(0, math.tau, seg, endpoint=False)
    rows = ((8.75, -.55, ROCK), (8.9, -1.0, ROCK), (8.3, -2.0, ROCK), (7.2, -2.9, ROCK2), (5.9, -4.4, ROCK2), (4.2, -6.2, ROCK3), (2.2, -8.4, ROCK3), (.3, -10.8, ROCK3))
    v, c = [], []
    for k, (r, y, col) in enumerate(rows):
        jag = rng.uniform(-.09, .09, seg) * (k > 0)
        v.append(np.stack([np.sin(a) * r * (1 + jag), y + rng.uniform(-.55, .55, seg) * (k > 1), np.cos(a) * r * (1 + jag)], -1))
        c.append(np.asarray(col) * rng.uniform(.8, 1.2, (seg, 1)))
    g.add(np.vstack(v), grid(len(v), seg, True), np.vstack(c))
    for _ in range(46):                                                        # hanging shards
        q, r = rng.uniform(0, math.tau), rng.uniform(2.0, 8.0)
        top = np.array([math.sin(q) * r, -1.2 - (8.6 - r) * .75, math.cos(q) * r])
        long = rng.uniform(1.2, 3.4)
        g.tube(top, top + [rng.uniform(-.3, .3), -long, rng.uniform(-.3, .3)], rng.uniform(.35, .8), .02, mix(ROCK, ROCK3, rng.random() * .8), 5, smooth=False)
    return g


def steps() -> Geo:
    g = lathe(Geo(), [(8.3, .0), (8.42, .02), (8.46, -.05), (8.46, -.24), (8.80, -.26), (8.84, -.32), (8.84, -.58), (8.4, -.7)], [TRIM, TRIM, STONE, STONE2, STONE, STONE, STONE2, STONE3], 84, smooth=False)
    return g


# ── wall and window ──────────────────────────────────────────────────────────
def gable(x: float) -> float:
    """Height of the ruined wall: a steep gable, broken away on the right."""
    whole = 9.6 + 6.0 * max(0, 1 - abs(x) / 5.6) ** .85
    return whole if x < 2.4 else min(whole, 13.0 - 1.15 * (x - 2.4) + .55 * math.sin(x * 5.1))


def wall(rng: np.random.Generator) -> Geo:
    """Separate stone blocks around the round window."""
    g, high, wide = Geo(), .62, 1.18
    for row in range(26):
        y = high * (row + .5)
        for k in range(-7, 8):
            x = (k + .5 * (row % 2)) * wide
            if abs(x) > 6.6 or y > gable(x) - .2 or math.hypot(x, y - ROSE_Y) < ROSE_R + .30:
                continue
            tone = mix(STONE2, STONE, rng.random() * .8) * (.72 + .28 * min(1, y / 9))
            g.box((x, y, WALL_Z - .45 + rng.uniform(-.05, .05)), (wide * .97, high * .95, .95), tone, bevel=.045)
    for s in (-1, 1):                                                          # gable edge with little spires
        for k in range(8):
            x = s * (5.4 - k * .72)
            if s > 0 and x > 2.3:
                continue
            y = gable(x)
            g.box((x, y - .02, WALL_Z - .35), (.80, .26, 1.25), STONE, bevel=.05)
            g.tube((x, y + .1, WALL_Z - .2), (x, y + .75, WALL_Z - .2), .13, .015, TRIM, 6, smooth=False)
    g.tube((0, 15.6, WALL_Z - .3), (0, 17.0, WALL_Z - .3), .20, .02, TRIM, 8)
    g.ball((0, 15.95, WALL_Z - .3), .26, TRIM, 16, 12)
    for s, top in ((-1, 12.4), (1, 7.6)):                                      # corner towers, the right one broken
        for k in range(int(top / .7)):
            y = .35 + .7 * k
            w = 1.75 - .30 * (y > 5) - .25 * (y > 9)
            g.box((s * 6.9, y, WALL_Z - .2), (w, .67, w), mix(STONE2, STONE, rng.random() * .7) * (.75 + .25 * min(1, y / 9)), r=0 if s < 0 or y < 6 else rng.uniform(-.2, .2), bevel=.06)
        for y in (5.05, 9.25):
            if y < top:
                g.box((s * 6.9, y, WALL_Z - .2), (1.95 - .3 * (y > 6), .22, 1.95 - .3 * (y > 6)), TRIM, bevel=.05)
    lathe(g, [(.95, 12.4), (1.0, 12.6), (.72, 12.8), (.30, 14.6), (.03, 16.6)], [STONE, TRIM, STONE2, STONE, TRIM], 8, (-6.9, 0, WALL_Z - .2), False)
    for dx in (-.72, .72):
        for dz in (-.72, .72):
            g.tube((-6.9 + dx, 12.4, WALL_Z - .2 + dz), (-6.9 + dx, 13.9, WALL_Z - .2 + dz), .15, .01, STONE, 6, smooth=False)
    return g


def petal(i: int, k: float = 1.0) -> np.ndarray:
    """Outline of one pane: a pointed leaf standing on the inner ring."""
    t = np.linspace(0, 1, 15)
    r = 1.42 + 2.02 * t
    w = .56 * k * np.sin(math.pi * np.clip(t, 0, 1) ** .80) ** .75 * (.62 + .5 * t)
    mid = math.pi / 2 - (i + .5) * math.tau / PANES                            # clockwise from the top
    d, s = np.array([math.cos(mid), math.sin(mid)]), np.array([-math.sin(mid), math.cos(mid)])
    left, right = r[:, None] * d + w[:, None] * s, r[:, None] * d - w[:, None] * s
    return np.vstack([left, right[::-1]])


def rose() -> Geo:
    """Stonework of the window."""
    g, at, front = Geo(), (0, ROSE_Y, WALL_Z), (math.pi / 2, 0)
    for r, w, col in ((ROSE_R + .22, .30, STONE), (ROSE_R - .02, .085, TRIM), (ROSE_R + .50, .075, TRIM), (1.28, .13, STONE), (1.12, .05, TRIM)):
        g.torus(at, r, w, col, 72, 8, tilt=front)
    for i in range(PANES):
        mid, half = math.pi / 2 - (i + .5) * math.tau / PANES, math.pi / PANES
        o, e = petal(i), np.array([math.cos(mid - half), math.sin(mid - half)])
        sweep(g, turn(o, (0, ROSE_Y, WALL_Z + .05)), np.full(len(o), .070), STONE, 1, 6)       # the outline ends where it begins
        g.ball((*(o[np.argmin(np.hypot(*o.T))] + [0, ROSE_Y]), WALL_Z + .08), .10, STONE, 10, 8)       # closes the pointed end
        g.torus((*(e * 3.66 + [0, ROSE_Y]), WALL_Z + .05), .45, .065, STONE, 24, 6, tilt=front)
        g.tube((*(e * 1.3 + [0, ROSE_Y]), WALL_Z + .05), (*(e * 3.2 + [0, ROSE_Y]), WALL_Z + .05), .075, .06, STONE, 6)
    return g


def glass() -> list:
    """The burning glass, one shape per pane, and the sun in the middle. The scene darkens what does not burn yet."""
    out, white = [], np.array([1., 1, 1])
    towards = np.array([0, 0, 1.])
    for i in range(PANES):
        pane = Geo()
        mid, half, col = math.pi / 2 - (i + .5) * math.tau / PANES, math.pi / PANES, GLASS[i]
        n, m = 11, 7
        q, rr = np.linspace(mid - half, mid + half, n), np.linspace(1.25, ROSE_R, m)
        v = np.vstack([np.stack([np.cos(q) * r, np.sin(q) * r], -1) for r in rr])
        lead = np.array([[(j + k) % 2 for j in range(n)] for k in range(m)]).reshape(-1, 1)
        pane.add(turn(v, (0, ROSE_Y, WALL_Z - .10)), grid(m, n), mix(col, hx('#1b1c66'), .52) * (1 - .22 * lead)).face(towards)
        for size, z, tone in ((1.0, -.05, col), (.58, -.02, mix(col, white, .24))):
            o = petal(i, size)
            if size < 1:
                o = o.mean(0) + (o - o.mean(0)) * [.72, .72]
            k = len(o)
            pane.add(turn(np.vstack([o, o.mean(0)]), (0, ROSE_Y, WALL_Z + z)), [[a, (a + 1) % k, k] for a in range(k)], np.vstack([np.tile(tone, (k, 1)), mix(tone, white, .20)])).face(towards)
        c = np.array([math.cos(mid - half), math.sin(mid - half)]) * 3.66      # small round pane between two leaves
        a = np.linspace(0, math.tau, 16, endpoint=False)
        pane.add(turn(np.vstack([c + np.stack([np.cos(a), np.sin(a)], -1) * .42, c]), (0, ROSE_Y, WALL_Z - .04)), [[k, (k + 1) % 16, 16] for k in range(16)], np.vstack([np.tile(col, (16, 1)), mix(col, white, .28)])).face(towards)
        out.append(pane)
    sun = lathe(Geo(), [(1.1, 0), (.95, .06), (.62, .10), (.55, .16), (.30, .22), (.001, .26)], np.array([GLASS[9], GLASS[8], GLASS[7], TRIM, GLASS[9], hx('#fff3c0')]), 30)
    return [*out, posed(sun, (0, ROSE_Y, WALL_Z), pitch=math.pi / 2)]


def beams() -> list:
    """Soft shafts of coloured light, one per pane, from the window to the floor."""
    out = []
    for i in range(PANES):
        mid = math.pi / 2 - (i + .5) * math.tau / PANES
        top = np.array([math.cos(mid) * 2.6, ROSE_Y + math.sin(mid) * 2.6, WALL_Z + .3])
        foot = np.array([top[0] * 2.5, .05, 2.5 + (top[1] - ROSE_Y) * 1.3])
        t, s = np.meshgrid(np.linspace(0, 1, 7), np.linspace(-1, 1, 7), indexing='ij')
        t, s = t.reshape(-1, 1), s.reshape(-1, 1)
        v = top + (foot - top) * t + np.array([.55, 0, 0]) * s * (1 + 2.0 * t)
        out.append(Geo().add(v, grid(7, 7), mix(GLASS[i], [1, .9, .7], .15) * ((1 - t) ** 1.4 * np.cos(s * math.pi / 2) ** 2), True))
    return out


# ── columns, cloth and rubble ────────────────────────────────────────────────
N = 48                                                                        # points around a fluted column


def column(height: float, whole: bool, seed: int = 0) -> Geo:
    g, rng = Geo(), np.random.default_rng(seed)
    lathe(g, [(.001, 0), (.86, 0), (.86, .28), (.74, .34), (.76, .48), (.60, .60)], [STONE2, STONE2, STONE, TRIM, STONE, STONE2], 24, smooth=False)
    a = np.linspace(0, math.tau, N, endpoint=False)
    flute = .52 - .055 * np.abs(np.sin(a * 6))
    ys = np.linspace(.6, height, max(2, int(height * .7)))
    v, c = [], []
    for k, y in enumerate(ys):
        top = 0 if whole or k < len(ys) - 1 else rng.uniform(-.55, .25, 8).repeat(N // 8)
        r = flute * (1 - .10 * y / max(height, 6))
        v.append(np.stack([np.sin(a) * r, np.full(N, y) + top, np.cos(a) * r], -1))
        c.append(np.tile(mix(STONE2, STONE, min(1, .2 + y / 8)), (N, 1)))
    m = len(v)
    g.add(np.vstack([*v, [[0, height - (0 if whole else .25), 0]]]), grid(m, N, True) + [[(m - 1) * N + j, (m - 1) * N + (j + 1) % N, m * N] for j in range(N)], np.vstack([*c, STONE2]))
    if whole:
        lathe(g, [(.48, height - .1), (.56, height), (.52, height + .1), (.80, height + .55), (.92, height + .60), (.92, height + .86), (.001, height + .86)], [STONE, TRIM, STONE, STONE, TRIM, STONE, STONE2], 20, smooth=False)
        for k in range(8):                                                     # curled leaves
            q = k * math.tau / 8
            d = np.array([math.sin(q), 0, math.cos(q)])
            sweep(g, [d * .46 + [0, height + .05, 0], d * .70 + [0, height + .38, 0], d * .98 + [0, height + .46, 0]], (.10, .10, .03), TRIM, 5, 8)
    return g


def flame(at: tuple, size: float, outer: np.ndarray, inner: np.ndarray) -> Geo:
    g = Geo()
    for dx, h, r in ((0, 1.25, .24), (-.17, .80, .15), (.18, .92, .16)):
        p = np.asarray(at, float)
        sweep(g, [p + np.array(q) * size for q in ((dx * .6, 0, 0), (dx * 1.3, h * .35, .02), (dx * .8 - .05, h * .68, 0), (dx * 1.4 + .07, h, 0))], [r * size * k for k in (.65, 1.0, .55, .02)], inner, 7, 14,
              lambda t, n: np.tile(mix(inner, outer, t), (len(n), 1)))
    return g


def columns() -> tuple:
    """Columns along the sides with fire bowls. Returns the stone and the places of the fires."""
    g, spots = Geo(), []
    for deg, h, whole, bowl in ((-116, 9.4, True, False), (116, 6.2, False, False), (-88, 6.6, True, False), (88, 3.4, False, False), (-60, 1.55, False, True), (60, 1.55, False, True)):
        a = math.radians(deg)
        p = np.array([math.sin(a) * 7.45, 0, math.cos(a) * 7.45])
        g.merge(column(h, whole, int(deg) + 180), p, scale=1.0)
        if bowl:
            lathe(g, [(.10, h - .2), (.22, h + .1), (.66, h + .42), (.74, h + .62), (.66, h + .62), (.30, h + .34), (.001, h + .3)], [TRIM, TRIM, ROCK3, TRIM, TRIM, ROCK3, ROCK3], 24, p)
            spots.append(p + [0, h + .46, 0])
    a0, a1 = math.radians(-116), math.radians(-88)                              # one arch still stands
    p0, p1 = (np.array([math.sin(a) * 7.45, h, math.cos(a) * 7.45]) for a, h in ((a0, 10.2), (a1, 7.4)))
    top = (p0 + p1) / 2 + [0, 2.2, 0]
    sweep(g, [p0, p0 + (top - p0) * .45 + [0, .75, 0], top, p1 + (top - p1) * .5 + [0, .8, 0], p1], (.34, .32, .32, .32, .34), STONE, 9, 10)
    return g, spots


def banner(at: tuple, length: float, rng: np.random.Generator) -> tuple:
    """A torn wall hanging with the dragon's sign. Returns cloth and gold thread."""
    g, gold = Geo(), Geo()
    n, m = 14, 9
    t, s = np.meshgrid(np.linspace(0, 1, n), np.linspace(-1, 1, m), indexing='ij')
    torn = 1 - .16 * rng.random(m) * (np.arange(m) % 2)
    wave = lambda s, t: .13 * np.sin(s * 3 + t * 5) * (.3 + t)
    y = -t * length * (torn - .10 * (1 - np.abs(s)))
    v = np.stack([s * .72, y, wave(s, t)], -1) + np.asarray(at, float)
    edge = (np.abs(s) > .80)[..., None]
    col = np.where(edge, INLAY, mix(hx('#a51f4a'), hx('#4d1236'), t[..., None]))
    g.add(v.reshape(-1, 3), grid(n, m), col.reshape(-1, 3), True).face(np.array([0, 0, 1.]))
    for r, a0, a1 in ((.44, .6, 5.7), (.26, 2.4, 7.2)):
        a = np.linspace(a0, a1, 9)
        q = np.stack([np.cos(a) * r, -length * .36 + np.sin(a) * r * 1.3, np.full(9, .20)], -1) + at
        ribbon(gold, q, np.linspace(.075, .01, 9), (0, 0, 1), INLAY)
    g.tube(np.asarray(at) + [-.9, .04, 0], np.asarray(at) + [.9, .04, 0], .06, .06, TRIM, 10)
    return g, gold


def rubble(rng: np.random.Generator) -> Geo:
    """Fallen blocks."""
    g = Geo()
    for deg, r in ((66, 7.9), (72, 7.2), (80, 7.8), (98, 6.9), (104, 7.7), (-72, 7.9), (-100, 7.1), (126, 7.4), (134, 6.6)):
        a, s = math.radians(deg), rng.uniform(.35, .75)
        b = Geo().box((0, 0, 0), (s * 1.6, s, s * 1.1), mix(STONE2, STONE, rng.random()), bevel=.06, wobble=.04)
        g.merge(posed(b, (math.sin(a) * r, s * .45, math.cos(a) * r), rng.uniform(0, 3), rng.uniform(-.3, .3), rng.uniform(-.3, .3)))
    return g


def drift(rng: np.random.Generator) -> Geo:
    """Pieces that hang in the air around the ruin."""
    g = Geo()
    for x, y, z, s in ((5.2, 13.6, -6.8, .60), (6.3, 11.7, -6.2, .85), (7.5, 10.1, -6.6, .55), (6.9, 14.9, -7.2, .42), (8.3, 12.6, -7, .36), (8.7, 8.6, -5.4, .34), (-9.6, 3.0, -2, .5), (-9.3, 5.2, -3, .3), (9.5, 1.2, 0, .5), (4.4, 15.4, -7.4, .3)):
        b = Geo().box((0, 0, 0), (s * 1.7, s, s * 1.2), mix(STONE2, STONE, rng.random()), bevel=.06, wobble=.05)
        g.merge(posed(b, (x, y, z), rng.uniform(0, 3), rng.uniform(-.6, .6), rng.uniform(-.7, .7)))
    return g


def ivy(rng: np.random.Generator) -> Geo:
    """Night ivy over the old stones."""
    g, leaf = Geo(), Geo()
    leaf.add(np.array([[0, 0, -.5], [.42, .08, -.1], [0, .02, .62], [-.42, .08, -.1]], float), [[0, 1, 2], [0, 2, 3]], np.array([hx('#1f6f6a'), hx('#2f9a86'), hx('#4fc7a4'), hx('#2f9a86')]))
    for x, y, long in ((-5.7, 10.0, 6.5), (-5.0, 11.0, 4.0), (-6.4, 9.2, 7.5), (4.9, 9.9, 5.5), (5.6, 9.0, 7.0), (6.2, 7.4, 6.0), (-7.4, 11.8, 6.0)):
        n = int(long * 14)
        t = rng.random(n) ** .8
        p = np.stack([x + .5 * np.sin(t * 5 + x) + rng.normal(0, .20, n), y - t * long, WALL_Z + (.75 if abs(x) > 6 else .10) + rng.uniform(0, .16, n)], -1)
        scatter(g, leaf, p, np.stack([rng.normal(0, .5, n), rng.normal(.4, .3, n), np.ones(n)], -1), rng.uniform(0, 6.28, n), rng.uniform(.22, .40, n), rng.uniform(.6, 1.2, n))
    return g


# ── far away ─────────────────────────────────────────────────────────────────
def cloud(seed: int, light: np.ndarray, dark: np.ndarray) -> Geo:
    """A long, layered bank of cloud, about 8 wide."""
    g, rng = Geo(), np.random.default_rng(seed)
    for k in range(44):
        x = rng.normal(0, 2.1)
        y = rng.uniform(-.20, .75) * math.exp(-((x - .5) / 2.0) ** 2)
        r = rng.uniform(.28, .70) * (1.15 - min(1, abs(x) / 6))
        g.ball((x, y, rng.uniform(-.6, .6)), (r * 2.3, r * .62, r), light, 22, 14, lambda u: mix(dark, light, np.clip(.45 + .75 * u[:, 1], 0, 1)[:, None]))
    for s in (-1, 1):
        sweep(g, [(s * 1.6, -.25, 0), (s * 3.8, -.30, .1), (s * 6.4, -.16, 0)], (.34, .17, .01), mix(dark, light, .5), 8, 14)
    return g


def spires(seed: int, color: np.ndarray, top: np.ndarray) -> Geo:
    """Far ruins of the same city, only shapes in the haze."""
    g, rng = Geo(), np.random.default_rng(seed)
    for k in range(7):
        x, h, r = (k - 3) * .62 + rng.uniform(-.15, .15), rng.uniform(1.4, 4.2) * (1.25 - abs(k - 3) * .18), rng.uniform(.16, .32)
        lathe(g, [(r, -.4), (r, h * .7), (r * 1.3, h * .72), (r * 1.3, h * .78), (.01, h * 1.25)], [color, mix(color, top, .6), top, top, top], 8, (x, 0, rng.uniform(-.4, .4)), False)
    lathe(g, [(.02, -3.3), (.5, -2.4), (1.5, -1.3), (2.5, -.35), (2.7, 0)], [color, color, color, color, top], 12, smooth=False)
    return g
