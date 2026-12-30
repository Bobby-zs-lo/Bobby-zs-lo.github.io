"""The drowned spire of The Dive, the lost city behind and beside it, the sea floor and the reefs."""
from __future__ import annotations

import math

import numpy as np
from geo import noise2
from kit import unit
from shapes import Geo, cut, grid_faces, hx, lathe, mix, posed, sweep

SURFACE, FLOOR = 9.2, -12.4                    # heights of the sea and its floor; src/dive/water.ts knows them too
STONE, STONE2, MOSS = hx('#f2e6da'), hx('#bfb0bc'), hx('#6fae8c')
GOLD, BRONZE, WHITE = hx('#e9b95c'), hx('#5fae9c'), np.ones(3)
MID, SIDES = -1.5, 8
STOREYS = (.35, -5.35, -10.9)                  # middle of the great windows from the top, in the gaps between the coils
TOP = 4.6
Spot = tuple[np.ndarray, np.ndarray, float]    # place, direction, size


def side(k: float) -> tuple[float, np.ndarray, np.ndarray]:
    a = k * math.tau / SIDES
    return a, np.array([math.sin(a), 0, math.cos(a)]), np.array([math.cos(a), 0, -math.sin(a)])


def apothem(y: float) -> float:
    """Distance from the middle to a side of the tower."""
    return 1.92 - .018 * (y - FLOOR) + .55 * math.exp(-(y - FLOOR) / 1.4)


def corner(y: float) -> float:
    return apothem(y) / math.cos(math.pi / SIDES)


def arch(w: float, h: float, n: int = 13) -> np.ndarray:
    """Outline of a pointed window: from bottom left over the tip to bottom right."""
    t = np.linspace(0, 1, cut(n, 5))
    up = np.stack([-w * np.cos(t * math.pi / 2) ** .9, h * .45 + h * .55 * np.sin(t * math.pi / 2)], -1)
    return np.vstack([[-w, 0], up, up[-2::-1] * [-1, 1], [w, 0]])


def on_side(flat: np.ndarray, k: float, y: float, out: float) -> np.ndarray:
    _, n, x = side(k)
    return n * (apothem(y) + out) + x * flat[:, :1] + np.array([0, 1, 0]) * (flat[:, 1:2] + y)


# ── the spire ────────────────────────────────────────────────────────────────
def windows(stone: Geo, gold: Geo, panes: Geo) -> None:
    """Three storeys of tall pointed windows. Spare channel of the panes: number of the storey, plus the height in the window."""
    for i, y in enumerate(STOREYS):
        for k in range(SIDES):
            out, low = arch(.60, 2.5), y - 1.25
            rim = on_side(out, k, low, .10)
            sweep(stone, rim, np.full(len(rim), .13), STONE, 1, 6); sweep(gold, on_side(out * [.80, .92] + [0, .08], k, low, .16), np.full(len(out), .035), GOLD, 1, 5)
            pane = on_side(out * [.95, .97], k, low, .07)
            v = np.vstack([pane, pane.mean(0)])
            col = np.column_stack([np.ones((len(v), 3)), i + np.clip((v[:, 1] - low) / 2.5, 0, 1) * .9])
            panes.add(v, [[j, (j + 1) % len(pane), len(pane)] for j in range(len(pane))], col, True).face(side(k)[1])
            for a, b in (((0, .05), (0, 2.45)), ((-.55, .85), (.55, .85)), ((-.55, 1.55), (.55, 1.55))):
                p, q = on_side(np.array([a, b]), k, low, .12)
                stone.tube(p, q, .035, .035, STONE2, 5, caps=False)


def brick(g: Geo, at: np.ndarray, x: np.ndarray, n: np.ndarray, wide: float, high: float, tint: np.ndarray) -> None:
    """The outside of one block: its face and four slanted edges."""
    b, up = .05, np.array([0, 1.0, 0])
    ring = np.array([(-1, -1), (1, -1), (1, 1), (-1, 1)]) / 2
    outer, inner = ring * [wide, high], ring * [wide - 2 * b, high - 2 * b]
    v = np.vstack([at + x * outer[:, :1] + up * outer[:, 1:] - n * b * 1.6, at + x * inner[:, :1] + up * inner[:, 1:]])
    g.add(v, [[4, 5, 6, 7]] + [[i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i] for i in range(4)], tint).face(n)


def masonry(rng: np.random.Generator) -> Geo:
    g, high = Geo(), .60
    for row in range(int((TOP - FLOOR) / high)):
        y = FLOOR + high * (row + .5)
        for k in range(SIDES):
            _, n, x = side(k)
            half = apothem(y) * math.tan(math.pi / SIDES)
            if any(abs(y - s) < 1.32 for s in STOREYS):
                w = half - .62
                spots = [(-(half - w / 2), w), (half - w / 2, w)]
            else:
                shift = .25 * (row % 2) * half
                spots = [(-half / 2 - shift / 2, half - shift), (half / 2 - shift / 2, half + shift)]
            for at, w in spots:
                tint = mix(mix(STONE2, STONE, rng.random()), MOSS, .55 * (rng.random() < .16)) * rng.uniform(.86, 1.08)
                brick(g, n * (apothem(y) + .03 + rng.uniform(0, .03)) + x * at + [0, y, 0], x, n, w * .97, high * .95, tint)
    return lathe(g, [(1.55, FLOOR), (1.35, TOP)], hx('#22305c'), SIDES)


def spire(rng: np.random.Generator) -> dict[str, Geo]:
    """The tower with its belfry. Its roof pokes out of the sea. The great bell is separate, for it swings."""
    stone, gold, panes = masonry(rng), Geo(), Geo()
    for y in (-8.0, -2.5, 3.0):                                                # string courses with a gold line
        r = corner(y)
        lathe(stone, [(r - .1, y - .25), (r + .22, y - .1), (r + .26, y + .1), (r - .1, y + .2)], STONE, SIDES, smooth=False)
        lathe(gold, [(r + .24, y - .08), (r + .30, y), (r + .24, y + .08)], GOLD, SIDES, smooth=False)
    for k in range(SIDES):                                                     # corner shafts
        _, n, _ = side(k + .5)
        sweep(stone, [n * corner(y) + [0, y, 0] for y in np.linspace(FLOOR, TOP, 7)], np.linspace(.24, .17, 7), STONE, 1, 6)
    windows(stone, gold, panes)
    belfry(stone, gold)
    return {'stone': stone, 'gold': gold, 'panes': panes}


def belfry(stone: Geo, gold: Geo) -> None:
    """Open lantern under a steep roof."""
    lathe(stone, [(1.5, 4.55), (2.12, 4.7), (2.18, 4.95), (1.6, 5.05), (.01, 5.05)], STONE, SIDES, smooth=False); lathe(gold, [(2.15, 4.75), (2.24, 4.83), (2.15, 4.91)], GOLD, SIDES, smooth=False)
    for k in range(SIDES):
        _, n, _ = side(k + .5)
        stone.tube(n * 1.78 + [0, 5.0, 0], n * 1.72 + [0, 7.1, 0], .15, .13, STONE, 8, caps=False)
        a, b = side(k + .5)[1] * 1.72, side(k + 1.5)[1] * 1.72
        t = np.linspace(0, 1, 7)
        line = a + (b - a) * t[:, None] + np.stack([0 * t, 6.45 + .62 * np.sin(math.pi * t) ** .7, 0 * t], -1)
        sweep(stone, line, np.full(7, .10), STONE2, 1, 5)
        gold.tube(n * 1.98 + [0, 7.2, 0], n * 2.06 + [0, 8.0, 0], .11, .01, GOLD, 5, caps=False, smooth=False)
    lathe(stone, [(1.6, 7.0), (2.02, 7.1), (2.06, 7.3), (1.80, 7.36)], STONE, SIDES, smooth=False)
    tiles = [(1.86 * (1 - t) ** 1.12 + .03, 7.3 + 4.3 * t) for t in np.linspace(0, 1, 13)]
    for (r0, y0), (r1, y1) in zip(tiles, tiles[1:]):
        lathe(stone, [(r0 + .07, y0 - .05), (r1 + .03, y1)], mix(hx('#3f7f9c'), hx('#5fb0a8'), (y0 - 7) / 5), SIDES, smooth=False)
    for k in range(SIDES):
        _, n, _ = side(k + .5)
        sweep(gold, [n * (r / math.cos(math.pi / SIDES) * .99 + .06) + [0, y, 0] for r, y in tiles[::3]], (.06, .055, .045, .035, .02), GOLD, 2, 5)
    gold.ball((0, 11.75, 0), .17, GOLD, 12, 8); gold.tube((0, 11.8, 0), (0, 12.7, 0), .06, .01, GOLD, 6)


def great_bell() -> Geo:
    """Hangs from the origin."""
    g = lathe(Geo(), [(.74, -1.43), (.90, -1.45), (.86, -1.33), (.60, -1.03), (.46, -.65), (.34, -.25), (.22, -.03), (.001, 0)], [BRONZE, GOLD, GOLD, BRONZE, GOLD, BRONZE, BRONZE, BRONZE], 24)
    g.ball((0, -1.47, 0), .17, BRONZE, 10, 7)
    return g


# ── the lost city ────────────────────────────────────────────────────────────
def window(g: Geo, at: np.ndarray, yaw: float, wide: float, high: float, order: float) -> None:
    """One pane with a pointed top. Spare channel: when it lights up, 0 to 1."""
    flat = np.array([(-.5, 0), (.5, 0), (.5, .7), (0, 1), (-.5, .7)]) * [wide, high]
    x, n = np.array([math.cos(yaw), 0, -math.sin(yaw)]), np.array([math.sin(yaw), 0, math.cos(yaw)])
    v = at + x * flat[:, :1] + np.array([0, 1, 0]) * flat[:, 1:]
    g.add(v, [[0, 1, 2, 3, 4]], np.tile([1, 1, 1, order], (5, 1)), True).face(n)


def far_tower(stone: Geo, panes: Geo, seed: int, high: float, at: tuple[float, float, float], scale: float) -> None:
    """A simple tower for the distance."""
    rng = np.random.default_rng(seed)
    one, lit = Geo(), Geo()
    w, y = rng.uniform(1.3, 2.1), 0.0
    while y < high:
        h = high * rng.uniform(.26, .40)
        lathe(one, [(w, y), (w * .95, y + h), (w * 1.16, y + h + .1), (w * 1.16, y + h + .45), (w * .8, y + h + .5)], [STONE2, STONE2, STONE, STONE, STONE2], 8, smooth=False)
        for k in range(8):
            for j in range(int(h / 1.5)):
                a = (k + .5) * math.tau / 8
                window(lit, np.array([math.sin(a), 0, math.cos(a)]) * w * .93 + [0, y + .5 + 1.5 * j, 0], a, .36, .95, rng.random())
        y += h + .5; w *= .80
    lathe(one, [(w * 1.2, y), (w * .5, y + high * .14), (.02, y + high * .30)], [STONE2, STONE, GOLD], 8, smooth=False)
    stone.merge(posed(one, at, seed, scale=scale)); panes.merge(posed(lit, at, seed, scale=scale))


def bridge(stone: Geo, lamps: Geo, a: np.ndarray, b: np.ndarray) -> None:
    """Row of arches between two towers, broken in the middle. The lanterns of the Kings' Arcade stand on it; spare channel: their order."""
    for i in range(7):
        p, q = a + (b - a) * (i / 7), a + (b - a) * ((i + 1) / 7)
        if i == 4:
            continue
        t = np.linspace(0, 1, 7)
        sweep(stone, p + (q - p) * t[:, None] + np.stack([0 * t, -1.5 + 1.2 * np.sin(math.pi * t) ** .6, 0 * t], -1), np.full(7, .20), STONE2, 1, 5)
        stone.tube(p + [0, .1, 0], q + [0, .1, 0], .32, .32, STONE, 5, smooth=False); stone.tube(p + [0, -5, 0], p, .34, .26, STONE2, 6, caps=False)
        one = Geo().ball(p + [0, 1.1, 0], (.26, .36, .26), WHITE, 7, 5)
        one.c[0][:, 3] = i / 7
        lamps.merge(one); stone.tube(p + [0, .3, 0], p + [0, .8, 0], .10, .10, STONE, 5, caps=False)


TOWERS = ((-12.5, -24, 13.5, 1.0, 3), (12.0, -28, 14.6, 1.1, 5), (4.6, -44, 17.0, 1.0, 8), (-7.0, -50, 17.6, 1.1, 12), (17.5, -52, 16.4, 1.2, 17), (-19, -46, 15.2, 1.2, 21))
TOWERS_WIDE = ((-27, -30, 15.0, 1.2, 31), (27, -26, 13.2, 1.1, 34), (-38, -40, 16.8, 1.3, 38), (38, -44, 17.2, 1.3, 41), (31, -58, 18.0, 1.2, 46), (-32, -60, 17.4, 1.2, 49))


def city(spots: tuple, bridges: tuple[tuple[int, int], ...]) -> dict[str, Geo]:
    stone, panes, lamps, tops = Geo(), Geo(), Geo(), []
    for x, z, high, scale, seed in spots:
        at = (x, FLOOR - .6, z)
        far_tower(stone, panes, seed, high, at, scale)
        tops.append(np.array([x, at[1] + high * .52, z]))
    for a, b in bridges:
        bridge(stone, lamps, tops[a], tops[b])
    return {'stone': stone, 'panes': panes, 'lamps': lamps}


# ── beside the spire, for wide screens ───────────────────────────────────────
def king(crown: bool = True) -> dict[str, Geo]:
    """A drowned king of stone, 9 high on his plinth, a lantern held out on his left side. An original figure."""
    stone, gold, lamps = Geo(), Geo(), Geo()
    stone.box((0, .5, 0), (3.2, 1.0, 3.0), STONE2, bevel=.10); stone.box((0, 1.2, 0), (2.6, .5, 2.4), STONE, bevel=.08); lathe(gold, [(1.72, 1.42), (1.80, 1.50), (1.70, 1.58)], GOLD, 4, smooth=False)
    a = np.linspace(0, math.tau, 40, endpoint=False)
    rows = [(1.45, 1.22), (2.4, 1.02), (4.0, .84), (5.6, .88), (6.7, 1.02), (7.2, .62), (7.5, .34)]
    v = [np.column_stack([np.sin(a) * r * 1.12 * (1 + .07 * np.sin(a * 9) * max(0, 1 - (y - 1.4) / 5)), np.full(40, y), np.cos(a) * r * .86 * (1 + .07 * np.sin(a * 9) * max(0, 1 - (y - 1.4) / 5))]) for y, r in rows]
    c = [np.tile(mix(STONE2, STONE, k / 6), (40, 1)) for k in range(7)]
    stone.add(np.vstack(v), [[i * 40 + j, i * 40 + (j + 1) % 40, (i + 1) * 40 + (j + 1) % 40, (i + 1) * 40 + j] for i in range(6) for j in range(40)], np.vstack(c), True)
    for s in (-1, 1):                                                          # cloak and arms
        sweep(stone, [(s * .95, 6.9, -.25), (s * 1.35, 5.2, -.45), (s * 1.45, 3.2, -.55), (s * 1.60, 1.5, -.50)], (.28, .42, .46, .52), STONE2, 4, 8)
    sweep(stone, [(.92, 6.75, .05), (1.35, 5.6, .55), (1.75, 5.9, 1.45)], (.34, .30, .20), STONE, 5, 10)
    sweep(stone, [(-.92, 6.75, .05), (-1.25, 5.4, .55), (-.75, 4.6, 1.15)], (.34, .30, .20), STONE, 5, 10)
    gold.tube((-.75, 1.5, 1.25), (-.75, 8.8, 1.15), .075, .075, GOLD, 7)       # trident
    for x in (-.42, 0, .42):
        gold.tube((-.75 + x, 8.6, 1.15), (-.75 + x * 1.1, 9.7 + .25 * (x == 0), 1.15), .07, .008, GOLD, 5)
    gold.tube((-1.17, 8.6, 1.15), (-.33, 8.6, 1.15), .06, .06, GOLD, 5)
    stone.ball((0, 8.05, .10), (.44, .56, .48), STONE, 16, 12); stone.ball((0, 7.55, .42), (.36, .62, .26), STONE2, 12, 9, lumps=.4, seed=3)
    stone.ball((0, 8.02, .56), (.09, .16, .10), STONE, 7, 5)
    if crown:
        lathe(gold, [(.46, 8.32), (.50, 8.42), (.48, 8.52)], GOLD, 16)
        for k in range(8):
            q = k * math.tau / 8
            gold.tube((math.sin(q) * .47, 8.45, math.cos(q) * .47), (math.sin(q) * .58, 8.95 + .2 * (k % 2 == 0), math.cos(q) * .58), .09, .01, GOLD, 5)
    gold.torus((1.80, 5.9, 1.62), .16, .04, GOLD, 10, 5, 1, (math.pi / 2, 0)); lathe(gold, [(.30, 5.52), (.34, 5.60), (.10, 5.78)], GOLD, 6, (1.80, 0, 1.62), smooth=False); lathe(gold, [(.10, 4.70), (.30, 4.78), (.26, 4.88)], GOLD, 6, (1.80, 0, 1.62), smooth=False)
    lamps.ball((1.80, 5.20, 1.62), (.26, .36, .26), WHITE, 10, 7)
    return {'stone': stone, 'gold': gold, 'lamps': lamps}


def nave(stone: Geo, gold: Geo, panes: Geo, rng: np.random.Generator) -> None:
    """The broken wall of a great hall: high pointed windows between buttresses, away to the left."""
    for i, (x, h) in enumerate(((-30.5, 13.5), (-26.2, 15.0), (-21.9, 12.0), (-17.6, 8.6))):
        z, y = -9.5 + i * .5, FLOOR - .4
        stone.box((x, y + h / 2, z), (.95, h, 1.5), mix(STONE2, STONE, rng.random()), bevel=.08); stone.box((x, y + h * .36, z + .9), (.70, h * .72, .9), STONE2, bevel=.08, taper=.55)
        gold.tube((x, y + h, z), (x, y + h + 1.7, z), .26, .01, GOLD, 5, smooth=False)
        if i == 3:
            break
        w, low = 1.55, y + 2.0
        out = arch(w, h * .66, 13)
        rim = np.column_stack([out[:, 0] + x + 2.15, out[:, 1] + low, np.full(len(out), z + .25)])
        sweep(stone, rim, np.full(len(rim), .24), STONE, 1, 6)
        for q in (-.52, .52):
            stone.tube((x + 2.15 + q, low, z + .2), (x + 2.15 + q, low + h * .44, z + .2), .08, .08, STONE2, 5, caps=False)
        stone.box((x + 2.15, y + 1.0, z), (3.5, 2.0, 1.0), STONE2, bevel=.08)
        for q in (-1.02, 0, 1.02):
            for j in range(3 if i < 2 else 2):
                window(panes, np.array([x + 2.15 + q, low + .15 + 2.1 * j, z + .1]), 0, .86, 1.9, rng.random())


def rotunda(stone: Geo, gold: Geo, panes: Geo, rng: np.random.Generator) -> None:
    """A round temple with a broken dome, away to the right."""
    at, y = np.array([23.5, 0, -9.0]), FLOOR - .3
    lathe(stone, [(6.4, y), (6.4, y + .9), (5.9, y + .9), (5.9, y + 1.5), (5.2, y + 1.5)], [STONE2, STONE2, STONE, STONE, STONE], 24, at, False)
    for k in range(14):
        a = k * math.tau / 14
        p = at + [math.sin(a) * 4.9, 0, math.cos(a) * 4.9]
        stone.tube(p + [0, y + 1.5, 0], p + [0, y + 8.2, 0], .46, .38, mix(STONE2, STONE, rng.random()), 9, caps=False); stone.box(p + [0, y + 8.3, 0], (1.1, .4, 1.1), STONE, r=a, bevel=.05)
        window(panes, at + [math.sin(a + .22) * 3.7, y + 2.4, math.cos(a + .22) * 3.7], a + .22, 1.0, 4.0, rng.random())
    lathe(stone, [(3.6, y + 1.5), (3.6, y + 8.4)], STONE2, 20, at)
    lathe(stone, [(5.4, y + 8.5), (5.6, y + 8.9), (5.5, y + 9.4), (4.7, y + 9.5)], STONE, 24, at, False); lathe(gold, [(5.62, y + 8.9), (5.72, y + 9.05), (5.60, y + 9.2)], GOLD, 24, at, False)
    n = 20                                                                     # the dome, with a bite out of it
    for i in range(6):
        for j in range(n):
            if (i > 2 and 2 <= j <= 5) or (i > 3 and j in (1, 6)):
                continue
            q = [(math.sin(a) * math.cos(e) * 4.7, math.sin(e) * 4.4, math.cos(a) * math.cos(e) * 4.7) for a, e in ((j, i), (j + 1, i), (j + 1, i + 1), (j, i + 1)) for a, e in [(a * math.tau / n, e * math.pi / 12.6)]]
            stone.add(np.array(q) + at + [0, y + 9.4, 0], [[0, 1, 2, 3]], mix(hx('#3f7f9c'), hx('#5fb0a8'), i / 6) * rng.uniform(.9, 1.1)).face(np.mean(q, 0))
        for j in range(0, n, 4):
            if j != 4 or i < 3:
                a, e0, e1 = j * math.tau / n, i * math.pi / 12.6, (i + 1) * math.pi / 12.6
                gold.tube(at + [math.sin(a) * math.cos(e0) * 4.76, y + 9.4 + math.sin(e0) * 4.46, math.cos(a) * math.cos(e0) * 4.76], at + [math.sin(a) * math.cos(e1) * 4.76, y + 9.4 + math.sin(e1) * 4.46, math.cos(a) * math.cos(e1) * 4.76], .10, .10, GOLD, 5, caps=False)


def beside(rng: np.random.Generator) -> dict[str, Geo]:
    """What only wide screens see: a great hall, a round temple and two kings."""
    g = {'stone': Geo(), 'gold': Geo(), 'panes': Geo(), 'lamps': Geo()}
    nave(g['stone'], g['gold'], g['panes'], rng); rotunda(g['stone'], g['gold'], g['panes'], rng)
    for x, z, yaw, scale in ((-14.6, -3.6, .42, 1.12), (14.8, -2.6, -.42, 1.05)):
        for name, part in king().items():
            g[name].merge(posed(part, (x, float(ground_y(x, z)) - .2, z), yaw, scale=scale))
    return g


# ── floor and reefs ──────────────────────────────────────────────────────────
def ground_y(x: float | np.ndarray, z: float | np.ndarray) -> np.ndarray:
    x, z = np.asarray(x, float), np.asarray(z, float)
    hills = 1.7 * noise2(x * .16 + 9, z * .16 + 4, 2) + .5 * noise2(x * .5, z * .5, 6) - 1.0
    bowl = .035 * np.maximum(0, np.minimum(np.abs(x + .8), 13) - 6.5) ** 2
    flat = np.clip((np.hypot(x - MID, z * .9) - 3.5) / 5, 0, 1)
    return FLOOR + hills * flat + bowl + .05 * np.sin(x * 2.2 + z * 4.5 + 2 * noise2(x * .4, z * .4, 3))


def floor() -> Geo:
    s = np.linspace(-1, 1, 66)
    x, z = np.meshgrid(np.sign(s) * (13 * np.abs(s) + 45 * np.abs(s) ** 3), np.concatenate([np.linspace(24, -13, 46), -13 - np.geomspace(1, 60, 12)]))
    y = ground_y(x, z)
    t = np.clip(noise2(x * .7, z * .7, 8) * .6 + .4 * noise2(x * 3, z * 3, 1), 0, 1)[..., None]
    c = mix(hx('#b4c6e6'), hx('#f0ecf2'), t)
    return Geo().add(np.stack([x, y, z], -1).reshape(-1, 3), grid_faces(*x.shape), c.reshape(-1, 3), True).face([0, 1, 0])


def column(g: Geo, foot: np.ndarray, way: np.ndarray, long: float, r: float, rng: np.random.Generator) -> None:
    for i in range(int(long / .8)):
        g.tube(foot + way * .8 * i, foot + way * (.8 * i + .77), r, r * .97, mix(STONE2, STONE, rng.random()), 11, smooth=False)


def rubble(rng: np.random.Generator) -> Geo:
    """Steps, fallen columns and blocks around the foot of the spire."""
    g = Geo()
    for i, r in enumerate((3.0, 2.72, 2.48)):
        lathe(g, [(r, FLOOR - .3), (r, FLOOR + .22 * (i + 1)), (r - .4, FLOOR + .22 * (i + 1) + .01)], [STONE2, STONE, STONE], 8, (MID, 0, 0), False)
    for x, z, yaw, long in ((6.6, -2.5, .5, 3.6), (-7.6, -3.0, -.8, 3.0), (12.4, 3.4, 1.3, 4.2), (-13.0, 4.0, -1.2, 4.0), (19.5, .5, .9, 4.4), (-20.5, 1.0, 1.4, 4.0)):
        column(g, np.array([x, float(ground_y(x, z)) + .45, z]), unit([math.sin(yaw), .10, math.cos(yaw)]), long, .46, rng)
    for x, z, h in ((4.6, -5.5, 6.2), (7.9, -6.5, 8.4), (-6.2, -7.0, 7.4), (-9.2, -5.0, 5.0), (18.6, -4.0, 5.2), (28.5, -2.5, 6.6), (-22.0, -4.5, 4.8), (-28.0, -3.0, 6.4)):
        y = float(ground_y(x, z))
        column(g, np.array([x, y, z]), np.array([0, 1.0, 0]), h, .49, rng)
        if abs(x) > 7.5:
            g.box((x, y + int(h / .8) * .8 + .1, z), (1.35, .35, 1.35), STONE, bevel=.06)
    for _ in range(120):
        x, z = rng.uniform(-30, 30), rng.uniform(-6, 9)
        if math.hypot(x - MID, z) < 4.6 or (-6.5 < x < 6.8 and z > 2.5):
            continue
        s = rng.uniform(.25, .75)
        g.box((x, float(ground_y(x, z)) + s * .3, z), (s * 1.4, s, s), mix(STONE2, STONE, rng.random()) * .95, r=rng.uniform(0, 3), bevel=.06, wobble=.04)
    return g


# x, z, height, thickness
REEFS = ((-9.6, -1.5, 13.5, 1.9), (-8.6, 2.6, 6.2, 1.5), (9.9, -3.5, 10.5, 2.0), (9.0, 2.4, 4.6, 1.5))
REEFS_WIDE = ((-23.0, 2.6, 6.8, 2.2), (-28.6, 1.0, 11.5, 2.6), (20.0, 3.0, 5.6, 2.0), (29.5, .6, 12.0, 2.6), (25.0, 4.2, 4.2, 1.9), (-18.5, 5.2, 3.6, 1.7))


def reefs(rng: np.random.Generator, places: tuple) -> tuple[list[Geo], list[tuple[np.ndarray, np.ndarray]]]:
    """Crooked pillars of rock. Returns them, still to be melted, and the ledges where things grow."""
    rocks, ledges = [], []
    for i, (x, z, high, wide) in enumerate(places):
        one, n = Geo(), int(high / .85)
        for k in range(n):
            t = k / n
            w = wide * (1 - .55 * t) * rng.uniform(.78, 1.22)
            p = np.array([x + .7 * math.sin(k * .8 + i * 2), FLOOR + .3 + high * t, z + .5 * math.cos(k * 1.1 + i)])
            one.ball(p, (w, w * .62, w * .9), mix(hx('#5a4a86'), hx('#3f6f96'), rng.random()), 18, 12, lumps=.7, seed=k + i * 9)
            for _ in range(3):
                a = rng.uniform(-1.5, 1.5)
                ledges.append((p + [math.sin(a) * w * .86, w * .40, math.cos(a) * w * .78], unit([math.sin(a) * .7, .9, math.cos(a) * .7])))
        rocks.append(one)
    return rocks, ledges


__all__ = ['TOWERS', 'TOWERS_WIDE', 'beside', 'city', 'floor', 'great_bell', 'ground_y', 'reefs', 'rubble', 'spire']
