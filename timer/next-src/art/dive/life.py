"""Everything that lives in The Dive: tide flowers, corals, kelp, fish, a manta, moon jellies. The spare colour channel says how far a point can sway."""
from __future__ import annotations

import math

import numpy as np
from kit import unit
from shapes import Geo, cut, grid_faces, hx, lathe, mix, spline, sweep
from spire import MID, Spot, apothem, ground_y, side

WHITE, BLACK = np.ones(3), np.zeros(3)
CORALS = tuple(map(hx, ('#ff7a6b', '#ffb04a', '#c86bff', '#4fd0c0', '#ff6fa4')))


# ── tide flowers ─────────────────────────────────────────────────────────────
def petal(long: float, rise: float) -> Geo:
    """One pointed petal, root at the origin, along +z. Red channel: from root to tip. The colours come from the scene."""
    t = np.linspace(0, 1, 5)
    w = .30 * np.sin(math.pi * np.clip(t * .88 + .10, 0, 1)) ** .8
    mid = np.stack([0 * t, rise * t ** 1.4, long * t], -1)
    v = np.vstack([mid + np.stack([s * w, .10 * abs(s) + 0 * w, 0 * w], -1) for s in (-1, 0, 1)])
    return Geo().add(v, grid_faces(3, 5), np.tile(np.column_stack([t, 0 * t, 0 * t]), (3, 1)), True).face([0, 1, 0])


def flower() -> Geo:
    """Open: two rings of petals around a glowing middle (green channel). dive/scene/garden.ts folds it to a bud."""
    g = Geo()
    for ring, (n, long, rise) in enumerate(((8, 1.0, .30), (6, .66, .62))):
        for k in range(n):
            g.merge(petal(long, rise), r=(k + .5 * ring) * math.tau / n)
    return g.ball((0, .24, 0), (.17, .15, .17), (1, 1, 0), 8, 5)


def spots_mesh(spots: list[Spot]) -> tuple[np.ndarray, ...]:
    """The places of the flowers as triangles: the place, its up, a third point. The highest come first; they open first."""
    order = sorted(spots, key=lambda s: -s[0][1])
    v = np.vstack([[at, at + unit(up) * size, at + np.cross(unit(up), [.3, .1, 1.0]) * size] for at, up, size in order])
    n = len(v)
    return v, np.tile([0, 1, 0], (n, 1)), np.ones((n, 4)), np.arange(n).reshape(-1, 3)


# ── corals and kelp ──────────────────────────────────────────────────────────
def branching(rng: np.random.Generator, col: np.ndarray) -> Geo:
    g = Geo()

    def grow(p: np.ndarray, d: np.ndarray, long: float, r: float, left: int) -> None:
        q = p + d * long
        g.tube(p, q, r, r * (.72 if left else .2), mix(col, WHITE, .15 * (3 - left)), 5, caps=False)
        if not left:
            return
        for _ in range(2 + (left > 1)):
            grow(q, unit(d + rng.normal(0, .55, 3) * [1, .5, .6]), long * .78, r * .70, left - 1)
    grow(np.zeros(3), unit(rng.normal(0, .15, 3) + [0, 1, 0]), .46, .12, 2)
    return g


def coral(rng: np.random.Generator, kind: int) -> Geo:
    """Branching, tube or brain coral, about 1 high."""
    col = CORALS[rng.integers(5)]
    if kind == 0:
        return branching(rng, col)
    g = Geo()
    if kind == 1:
        for _ in range(5):
            a, r, h = rng.uniform(0, 6.3), rng.uniform(0, .34), rng.uniform(.4, 1.05)
            lathe(g, [(.08, 0), (.10, h * .7), (.14, h), (.05, h * .92)], [col * .6, col, mix(col, WHITE, .5), col * .15], 7, (math.sin(a) * r, 0, math.cos(a) * r))
        return g
    return g.ball((0, .22, 0), (.55, .42, .5), col, 16, 9, lambda u: mix(col * .55, col, (.5 + .5 * np.sin(u[:, 0] * 16 + 3 * np.sin(u[:, 2] * 9)))[:, None]))


def kelp(at: np.ndarray, high: float, rng: np.random.Generator) -> Geo:
    """A swaying stem with paired leaves. Spare channel: height above the root."""
    g, n = Geo(), max(5, int(high / 1.1))
    s, a = rng.uniform(0, 6), rng.uniform(.25, .55)
    line = np.array([at + [a * math.sin(s + k * .8), high * k / n, .3 * math.cos(s + k * .7)] for k in range(n + 1)])
    low, tip = hx('#1f5a5e'), hx('#7fd08a')
    sweep(g, line, np.linspace(.08, .03, n + 1), low, 3, 5)
    way = spline(line, 5)
    for i, p in enumerate(way[2:]):
        t, flip = i / len(way), 1 if i % 2 else -1
        out = np.array([flip * rng.uniform(.6, 1.0), rng.uniform(.5, 1.1), rng.uniform(-.4, .4)]) * (1.15 - .5 * t)
        across = unit(np.cross(out, [.2 * flip, .2, 1])) * .17
        mid = p + out * .5 + [0, .12, 0]
        c = [mix(low, tip, t), mix(low, tip, t + .15), mix(low, tip, min(1, t + .35))]
        g.add([p, mid - across, mid + [0, .05, .05], mid + across, p + out], [[0, 1, 2], [0, 2, 3], [1, 4, 2], [2, 4, 3]], [c[0], c[1], c[0], c[1], c[2]], True).face([0, .3, 1])
    for c, v in zip(g.c, g.v):
        c[:, 3] = np.clip(v[:, 1] - at[1], 0, None)
    return g


KELP = ((-8.0, 5.5, 5.2), (-7.2, 6.6, 3.4), (-9.6, 1.0, 9.5), (-6.9, -4.5, 8.6), (8.3, 5.6, 4.2), (7.4, 7.0, 2.8), (9.6, .5, 7.0), (6.6, -6.0, 9.0), (-8.6, 3.6, 7.2), (3.6, -7.5, 7.0))
KELP_WIDE = ((-12.4, 6.0, 6.0), (-13.4, 4.6, 8.4), (-20.4, 5.4, 7.0), (-26.0, 4.5, 9.0), (-31.0, 4.0, 6.0), (12.2, 5.4, 6.6), (17.6, 4.8, 8.6), (22.8, 6.0, 6.2), (27.6, 4.4, 9.2), (32.0, 4.0, 7.0), (-17.0, 7.0, 4.0), (15.2, 7.2, 3.6))
FRONT = ((-6.6, 12.0), (-5.2, 13.6), (6.3, 12.4), (5.0, 14.2), (7.6, 10.4), (-7.6, 10.2))
FRONT_WIDE = ((-13.5, 11.0), (-18.0, 12.2), (-24.0, 11.0), (13.5, 11.4), (18.8, 12.0), (24.5, 10.8), (-10.6, 12.6), (10.8, 13.2))


def growth(rng: np.random.Generator, ledges: list, wide: bool) -> tuple[Geo, list[Geo], list[Spot]]:
    """Corals, the rocks at the very front, and the places of the flowers."""
    corals, rocks, spots = Geo(), [], []
    spots += [(at, up, rng.uniform(.34, .58)) for at, up in ledges if rng.random() < .62]
    if not wide:
        for y in (-8.0, -2.5, 3.0):                                            # on the ledges of the spire
            for k in (-2, -1, 0, 1, 2):
                _, n, _ = side(k + rng.uniform(-.2, .2))
                spots.append((np.array([MID, y + .18, 0]) + n * (apothem(y) + .28), n * .8 + [0, .8, 0], rng.uniform(.26, .36)))
    reach = (10.5, 32.0) if wide else (0, 10.5)
    for i in range(110 if wide else 74):
        x, z = rng.uniform(*reach) * rng.choice((-1, 1)), rng.uniform(-6, 9.5)
        if math.hypot(x - MID, z) < 4.9 or (-7 < x < 7 and 1.8 < z < 8.4):
            continue
        at = np.array([x, float(ground_y(x, z)), z])
        if i % 5 < 2:
            spots.append((at + [0, .05, 0], np.array([0, 1, .35]), rng.uniform(.34, .62)))
        else:
            corals.merge(coral(rng, int(rng.integers(3))), at, rng.uniform(0, 6), rng.uniform(.8, 1.7))
    for at, up in ledges[::3]:
        corals.merge(coral(rng, int(rng.integers(3))), at - up * .1, rng.uniform(0, 6), rng.uniform(.6, 1.15))
    for x, z in FRONT_WIDE if wide else FRONT:                                 # a frame of corals at the front
        at = np.array([x, float(ground_y(x, z)), z])
        rocks.append(Geo().ball(at + [0, .1, 0], (1.15, .62, .9), hx('#5a5f9c'), 14, 9, lumps=.6, seed=int(z * 9)))
        for _ in range(4):
            corals.merge(coral(rng, int(rng.integers(3))), at + [rng.uniform(-.8, .8), .45, rng.uniform(-.4, .6)], rng.uniform(0, 6), rng.uniform(.7, 1.2))
        spots.append((at + [rng.uniform(-.4, .4), .72, .5], np.array([0, 1, .5]), rng.uniform(.40, .55)))
    return corals, rocks, spots


def forest(rng: np.random.Generator, wide: bool) -> Geo:
    g = Geo()
    for x, z, h in KELP_WIDE if wide else KELP:
        g.merge(kelp(np.array([x, float(ground_y(x, z)) - .1, z]), h, rng))
    return g


# ── company ──────────────────────────────────────────────────────────────────
def fish() -> Geo:
    """A slim fish, nose towards +z, about 1 long. White: its own colour; black: its bands and fins. Both come from the scene."""
    g = Geo()
    g.ball((0, 0, .08), (.085, .19, .42), WHITE, 7, 7, lambda u: np.where((np.abs(u[:, 2] - .15) < .20)[:, None], BLACK, WHITE))
    for points in ([(0, -.28), (.24, -.62), (.05, -.50), (-.22, -.62)], [(.16, .15), (.34, -.12), (.12, -.20)], [(-.15, .10), (-.28, -.12), (-.10, -.15)]):
        g.add([(0, y, z) for y, z in points], [list(range(len(points)))], BLACK, True).face([1, 0, 0])
    return g


def manta() -> Geo:
    """Large ray, nose towards +z, about 5 wide. Spare channel: distance from the middle, 0 to 1."""
    g, cols, rows = Geo(), 23, 9
    s, t = np.meshgrid(np.linspace(-1, 1, cols), np.linspace(0, 1, rows))
    k = np.abs(s)
    front, rear = .95 * (1 - k ** 1.5) - .35 * k, -.85 * (1 - k) ** .8 - .45 * k
    z = front + (rear - front) * t
    for top in (1, -1):
        y = top * .24 * (1 - k) ** 1.4 * np.sin(math.pi * t) ** .7
        spots = np.clip(np.sin(s * 14) * np.sin(z * 11) - .35, 0, 1)[..., None] * 1.8
        c = np.clip(mix(mix(hx('#2a56a0'), hx('#66c4e8'), (k ** 1.6)[..., None]), hx('#d8f8ff'), np.clip(spots, 0, .8)), 0, 1) if top > 0 else np.broadcast_to(hx('#dfeefa'), (*s.shape, 3))
        g.add(np.stack([s * 2.5, y, z], -1).reshape(-1, 3), grid_faces(rows, cols), np.concatenate([c, k[..., None]], -1).reshape(-1, 4), True).face([0, top, 0])
    for q in (-1, 1):
        sweep(g, [(q * .22, .02, .85), (q * .30, -.02, 1.15), (q * .20, -.08, 1.35)], (.08, .07, .02), hx('#2a56a0'), 3, 6)
    return sweep(g, [(0, .05, -.8), (.1, .1, -1.8), (-.1, .22, -3.0)], (.06, .035, .006), hx('#2a56a0'), 5, 5)


def jelly() -> Geo:
    """Moon jelly, bell about 1 wide, in white; its tint comes from the scene. Spare channel: length of thread, 0 at the bell."""
    g = Geo()
    prof = [(.30, .20), (.44, .05), (.52, .0), (.50, .12), (.40, .34), (.22, .48), (.001, .52)]
    lathe(g, prof, [WHITE * k for k in (.5, .8, 1.0, .72, .80, .92, 1.0)], 18)
    for k in range(8):
        a = k * math.tau / 8
        p = np.array([math.sin(a) * .42, .02, math.cos(a) * .42])
        one = sweep(Geo(), [p + [.12 * math.sin(i * 1.4 + k), -.42 * i, .10 * math.cos(i * 1.2 + k)] for i in range(5)], (.022, .020, .016, .012, .004), WHITE * .8, 2, 3)
        one.c[0][:, 3] = np.clip(-one.v[0][:, 1], 0, None)
        g.merge(one)
    for k in range(4):                                                         # frills, seen from both sides
        a = k * math.tau / 4 + .4
        t = np.linspace(0, 1, cut(9, 5))
        mid = np.stack([math.sin(a) * .12 + .07 * np.sin(t * 9 + k), .16 - 1.65 * t, math.cos(a) * .12 + .05 * np.cos(t * 7)], -1)
        w = .12 * np.sin(math.pi * np.clip(t * .8 + .2, 0, 1)) + .01
        v = np.vstack([mid + np.array([math.cos(a), 0, -math.sin(a)]) * s * w[:, None] for s in (-1, 1)])
        g.add(v, grid_faces(2, len(t)), np.column_stack([np.full((2 * len(t), 3), .9), np.clip(-v[:, 1], 0, None)]), True).face([math.sin(a), 0, math.cos(a)])
    return g


__all__ = ['coral', 'fish', 'flower', 'forest', 'growth', 'jelly', 'manta', 'spots_mesh']
