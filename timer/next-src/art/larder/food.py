"""What is in The Larder: ten kinds of food, the great cheese and its glass dome, from the approved drawing.
Each food stands on y = 0; larder/food.ts holds how high it is and from which end it is bitten."""
from __future__ import annotations

import math
from collections.abc import Callable

import numpy as np
from shapes import Geo, grid_faces, hx, lathe, mix, posed, spline, sweep

LEAF, LEAF2, CRUST, CRUST2, CREAM, WHITE = hx('#4f9a3c'), hx('#86c257'), hx('#d08a45'), hx('#f0bd74'), hx('#fff2dc'), hx('#ffffff')
GOLDEN = 2.39996


def bitten(g: Geo, bites: list, flesh: np.ndarray) -> Geo:
    """Presses round bites into a shape. bites: (centre, radius) or (centre, radius, point to press towards)."""
    out = Geo().merge(g)
    for centre, r, *goal in bites:
        centre = np.asarray(centre, float)
        for k, v in enumerate(out.v):
            rel = v - centre
            d = np.linalg.norm(rel, axis=1)
            if goal:                                                            # slide inwards to the far side of the bite
                way = np.asarray(goal[0], float) - centre
                way /= np.linalg.norm(way)
                along = rel @ way
                moved = v + way * (np.sqrt(np.clip(along ** 2 + r * r - d ** 2, 0, None)) - along)[:, None]
            else:
                moved = centre + rel * (r / np.maximum(d, 1e-6))[:, None]
            out.v[k] = np.where((d < r)[:, None], moved, v)
            tint = out.c[k].copy(); tint[d < r * 1.01, :3] = flesh; out.c[k] = tint
    return out


def stalk(g: Geo, points: list, radii: tuple, colour: str) -> Geo:
    return sweep(g, points, radii, hx(colour), 4, 7)


def strawberry() -> Geo:
    red, dark, g = hx('#ee3346'), hx('#c81c38'), Geo()
    lathe(g, [(.02, 0), (.24, .09), (.44, .34), (.53, .62), (.44, .86), (.18, .95), (.01, .94)], [dark, dark, red, red, red, hx('#ff7a6a'), hx('#ff7a6a')], 24)
    n = 38
    for i in range(n):
        a, y = i * GOLDEN, .10 + .72 * (i + .5) / n
        r = np.interp(y, [.0, .09, .34, .62, .86], [.02, .24, .44, .53, .44]) * 1.005
        g.ball((math.sin(a) * r, y, math.cos(a) * r), (.030, .044, .030), hx('#ffd98a'), 5, 4)
    for k in range(7):
        q = k * math.tau / 7
        sweep(g, [(0, .95, 0), (math.sin(q) * .26, 1.0, math.cos(q) * .26), (math.sin(q) * .47, .86, math.cos(q) * .47)], (.06, .085, .008), LEAF if k % 2 else LEAF2, 3, 6)
    return stalk(g, [(0, .93, 0), (.02, 1.10, 0), (.09, 1.20, .02)], (.045, .04, .05), '#4f9a3c')


def acorn() -> Geo:
    nut, light, cup = hx('#c98a3e'), hx('#e8b566'), hx('#86592f')
    shape = spline([(.02, 0), (.07, .05), (.28, .16), (.42, .42), (.44, .66), (.40, .74)], 3)
    g = lathe(Geo(), shape.tolist(), [mix(light, nut, min(1, .2 + y * 1.6)) for _, y in shape], 26)
    lathe(g, [(.47, .64), (.53, .70), (.50, .86), (.34, 1.02), (.10, 1.09), (.01, 1.09)], cup, 24)
    for row in range(4):
        y, r, n = .73 + row * .095, (.525, .50, .41, .28)[row], (15, 14, 11, 8)[row]
        for k in range(n):
            a = (k + .5 * (row % 2)) * math.tau / n
            g.ball((math.sin(a) * r, y, math.cos(a) * r), (.095, .060, .080), mix(cup, light, .25 + .2 * (k % 2)), 6, 4)
    return stalk(g, [(0, 1.06, 0), (.02, 1.20, 0), (.08, 1.28, 0)], (.05, .04, .055), '#5e3d22')


def carrot() -> Geo:
    a, b, g = hx('#ff8a2a'), hx('#e96a14'), Geo()
    lathe(g, [(.02, 0), (.10, .12), (.24, .48), (.34, .86), (.30, .98), (.10, 1.02), (.01, 1.02)], [b, a, a, a, a, b, b], 22)
    for y, r in ((.22, .15), (.42, .225), (.58, .27), (.74, .315)):
        g.torus((0, y, 0), r, .014, b, 20, 4)
    for k in range(6):
        q = k * 1.05
        sweep(g, [(0, 1.0, 0), (math.sin(q) * .10, 1.22, math.cos(q) * .10), (math.sin(q) * .26, 1.42, math.cos(q) * .22)], (.045, .07, .015), LEAF2 if k % 2 else LEAF, 4, 6)
    return g


def pear() -> Geo:
    a, b = hx('#b9cf4a'), hx('#e6b84a')
    shape = spline([(.02, .02, 0), (.22, .0, 0), (.44, .16, .1), (.52, .40, .6), (.42, .66, 1), (.27, .86, 1), (.21, 1.02, 1), (.10, 1.12, 1), (.01, 1.12, 1)], 2)
    g = lathe(Geo(), np.maximum(shape[:, :2], [.004, 0]).tolist(), [mix(b, a, np.clip(t, 0, 1)) for t in shape[:, 2]], 26)
    stalk(g, [(0, 1.08, 0), (.03, 1.24, 0), (.11, 1.34, .02)], (.032, .028, .04), '#6b4526')
    return g.ball((.20, 1.24, .02), (.17, .03, .09), LEAF, 10, 6, tilt=(0, .35))


def cupcake() -> Geo:
    g, paper, cream = Geo(), hx('#58b7c4'), hx('#ffb7c5')
    n = 64; a = np.linspace(0, math.tau, n, endpoint=False)
    k = 1 + .05 * np.cos(a * 16)
    v = np.vstack([np.stack([np.sin(a) * r * k, np.full(n, y), np.cos(a) * r * k], -1) for r, y in ((.30, 0), (.44, .46))])
    g.add(v, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], np.where((np.cos(np.tile(a, 2) * 16) > 0)[:, None], paper, WHITE))
    t = np.linspace(0, 1, 44)
    line = np.stack([np.sin(t * 19) * .40 * (1 - t) ** .8, .52 + .52 * t, np.cos(t * 19) * .40 * (1 - t) ** .8], -1)
    sweep(g, line, .165 * (1 - .5 * t), cream, 1, 9, lambda s, u: mix(cream, WHITE, .35 * np.clip(u[:, 1:2], 0, 1)))
    lathe(g, [(.42, .45), (.36, .62), (.01, .80)], cream, 16)
    g.ball((0, 1.14, 0), .135, hx('#e5273f'), 14, 10)
    rng = np.random.default_rng(3)
    for _ in range(18):
        q, h = rng.uniform(0, 6.28), rng.uniform(.05, .7)
        r = .42 * (1 - h) + .14
        g.ball((math.sin(q) * r, .55 + .5 * h, math.cos(q) * r), .030, hx(('#ffd54a', '#62c7ff', '#8ee27a')[rng.integers(3)]), 5, 4)
    return g


def corn() -> Geo:
    g, rows, across = Geo(), 11, 12
    for row in range(rows):
        t = row / (rows - 1); r = .30 * math.sin(math.pi * (.16 + .80 * t)) ** .6
        for k in range(across):
            q = (k + .5 * (row % 2)) * math.tau / across
            g.ball((math.sin(q) * r, .20 + t * .98, math.cos(q) * r), (.086, .066, .082), hx('#ffcf3f') if (k * 7 + row * 5) % 6 else hx('#ffe48a'), 6, 4)
    lathe(g, [(.05, .1), (.27, .22), (.28, .7), (.18, 1.12), (.01, 1.2)], hx('#f0b428'), 14)
    for s in range(4):
        q = s * math.tau / 4 + .5
        sweep(g, [(0, .02, 0), (math.sin(q) * .36, .22, math.cos(q) * .36), (math.sin(q) * .46, .62, math.cos(q) * .46), (math.sin(q) * .60, .94, math.cos(q) * .60)], (.10, .16, .12, .01), LEAF2 if s % 2 else LEAF, 4, 7)
    return g


def honey() -> Geo:
    pot, dark, gold = hx('#e2703a'), hx('#b9502a'), hx('#ffb81f')
    g = lathe(Geo(), [(.28, 0), (.42, .06), (.51, .20), (.54, .36), (.51, .62), (.40, .80), (.44, .88), (.44, .95), (.34, .95)], [dark, dark, pot, pot, pot, pot, CREAM, CREAM, CREAM], 26)
    lathe(g, [(.36, .92), (.30, 1.0), (.01, 1.05)], gold, 20)
    for a, long in ((.1, .40), (.75, .22), (-.6, .30), (2.4, .3), (-1.5, .2)):
        x, z = math.sin(a), math.cos(a)
        sweep(g, [(x * .38, .97, z * .38), (x * .47, .90, z * .47), (x * .52, .92 - long * .6, z * .52), (x * .57, .88 - long, z * .57)], (.07, .075, .06, .085), gold, 3, 8)
    g.ball((0, .42, .50), (.24, .15, .06), CREAM, 14, 8)
    return g.ball((0, .42, .555), (.055, .075, .02), hx('#e9a21a'), 8, 6)


def apple() -> Geo:
    red, gold = hx('#d92b33'), hx('#c9d056')
    streak = lambda u: mix(red, gold, np.clip((u[:, 1] - .62) * 2.6 + .22 * np.sin(np.arctan2(u[:, 0], u[:, 2]) * 13) * (u[:, 1] > .35), 0, 1)[:, None])
    g = Geo().ball((0, .50, 0), (.56, .50, .56), red, 32, 22, streak)
    v = g.v[0]; r = np.hypot(v[:, 0], v[:, 2])
    v[:, 1] -= np.where(v[:, 1] > .5, .20 * np.exp(-(r / .17) ** 2), -.12 * np.exp(-(r / .16) ** 2))
    stalk(g, [(0, .82, 0), (.02, 1.04, 0), (.09, 1.16, .02)], (.035, .03, .045), '#6b4526')
    return g.ball((.20, 1.05, .02), (.19, .03, .10), LEAF, 10, 6, tilt=(0, .30))


def bun() -> Geo:
    """Cinnamon bun with icing, standing on its edge so the swirl shows."""
    g = lathe(Geo(), [(.01, 0), (.44, 0), (.58, .10), (.60, .30), (.52, .42), (.01, .40)], [CRUST, CRUST, CRUST, CRUST2, hx('#a8602c'), hx('#a8602c')], 30)
    q = np.linspace(.6, 20.6, 56)
    sweep(g, [(math.sin(a) * .0262 * a, .43, math.cos(a) * .0262 * a) for a in q], [.066] * 56, CRUST2, 1, 7, lambda t, n: np.where((n[:, 1] > -.2)[:, None], CRUST2, CRUST))
    for x, long in ((-.30, .40), (-.10, .52), (.12, .50), (.32, .38)):
        sweep(g, [(x - .05, .50, -long), (x + .06, .52, -long * .4), (x - .05, .52, long * .2), (x + .05, .50, long * .85)], (.03, .05, .045, .055), WHITE, 4, 7)
    return posed(g, (0, .62, -.18), pitch=1.22, scale=1.04)


def pie() -> Geo:
    """A cherry pie with a woven lid, standing on its edge with the lid to the front."""
    red, g = hx('#c81f3c'), Geo()
    lathe(g, [(.0, .02), (.56, .02), (.72, .36), (.80, .44), (.74, .50), (.66, .46), (.0, .50)], [CRUST, CRUST, CRUST2, CRUST2, CRUST2, red, red], 36)
    for i in range(5):
        for turn in (0, 1):
            x = (i - 2) * .28; z = math.sqrt(max(.01, .70 ** 2 - x * x))
            pts = np.array([(x, .50, -z), (x, .58 + .03 * (i % 2 == turn), 0), (x, .50, z)])
            sweep(g, pts if turn else pts[:, [2, 1, 0]], (.060, .060, .060), CRUST2, 4, 6)
    for i in range(26):
        q = i * math.tau / 26
        g.ball((math.sin(q) * .77, .47, math.cos(q) * .77), (.095, .07, .095), CRUST2 if i % 2 else CRUST, 6, 4)
    return posed(g, (0, .85, -.30), pitch=math.pi / 2)


KINDS = {'strawberry': strawberry, 'acorn': acorn, 'carrot': carrot, 'pear': pear, 'cupcake': cupcake, 'corn': corn, 'honey': honey, 'apple': apple, 'bun': bun, 'pie': pie}


# ── the great cheese ────────────────────────────────────────────────────────
def cheese(nibbled: bool = False, R: float = 1.85, H: float = 1.45, gap: float = .95) -> Geo:
    """A wheel with a wedge cut out towards the viewer and round holes. nibbled: after the party."""
    rind, soft, pale = hx('#ee9a1c'), hx('#ffc236'), hx('#ffd467')
    a0, a1 = gap / 2 + .25, math.tau - gap / 2 + .25
    g = Geo()

    def grid(fn: Callable, n: int, m: int, colour: np.ndarray, towards: np.ndarray | tuple | None = None) -> None:
        p = np.array([fn(i / (n - 1), j / (m - 1)) for i in range(n) for j in range(m)])
        g.add(p, grid_faces(n, m), colour, True).face(p * [1, 0, 1] if towards is None else towards)

    at = lambda a, r, y: (math.sin(a) * r, y, math.cos(a) * r)
    bulge = lambda t: R - .16 * abs(2 * t - 1) ** 4
    grid(lambda s, t: at(a0 + (a1 - a0) * s, bulge(t), H * t), 90, 14, rind)
    grid(lambda s, t: at(a0 + (a1 - a0) * s, bulge(1) * t, H + .04 * (1 - t * t)), 90, 16, soft, (0, 1, 0))
    grid(lambda s, t: at(a0, bulge(t) * s, H * t), 26, 18, pale, (-math.cos(a0), 0, math.sin(a0)))
    grid(lambda s, t: at(a1, bulge(t) * s, H * t), 26, 18, pale, (math.cos(a1), 0, -math.sin(a1)))
    rng, bites = np.random.default_rng(5), []
    for a in (a0, a1):
        for r, y, k in ((.42, .5, .17), (.86, 1.0, .22), (1.22, .42, .25), (1.52, 1.02, .16), (.40, 1.12, .12)):
            bites.append((at(a, r, y), k))
    for _ in range(16):
        bites.append((at(rng.uniform(a0 + .2, a1 - .2), R + .02, rng.uniform(.3, 1.15)), rng.uniform(.13, .24)))
    for _ in range(9):
        bites.append((at(rng.uniform(a0 + .2, a1 - .2), rng.uniform(.5, 1.4), H + .06), rng.uniform(.14, .22)))
    out = bitten(g, bites, hx('#e79a1e'))
    if not nibbled:
        return out
    gone = [((math.sin(a) * 1.55, 1.60 - .25 * (i % 2), math.cos(a) * 1.55), .80, (0, -.2, 0)) for i, a in enumerate((.0, .75, 1.6, 2.4, 3.2, 4.0, 4.8, 5.6))]
    return bitten(out, gone, hx('#ffe27a'))


def wedge() -> Geo:
    """The piece that was cut out, for hungry hands. The tip points to -z."""
    g = Geo()
    a, R, H = .42, 1.0, .62
    v = np.array([(0, 0, 0), (math.sin(-a) * R, 0, math.cos(a) * R), (math.sin(a) * R, 0, math.cos(a) * R), (0, H, 0), (math.sin(-a) * R, H, math.cos(a) * R), (math.sin(a) * R, H, math.cos(a) * R)]) - [0, H / 2, R / 2]
    g.add(v, [[0, 2, 1], [3, 4, 5], [0, 1, 4, 3], [0, 3, 5, 2], [1, 2, 5, 4]], np.array([hx('#ffbe38')] * 6))
    for p, r in (((.16, .05, -.10), .10), ((-.19, -.10, .02), .09), ((.02, .32, .16), .12), ((-.12, .32, -.12), .07), ((.12, .02, .42), .10), ((-.16, -.12, .42), .08)):
        g.ball(p, (r, r * .8, r), hx('#eda022'), 10, 7)
    return g


def dome(R: float = 2.35, H: float = 2.55) -> tuple[Geo, Geo]:
    """Glass bell, and its brass foot and knob."""
    glass = lathe(Geo(), [(R, 0), (R, .9), (R * .97, 1.4), (R * .82, 1.95), (R * .55, 2.35), (R * .2, H), (.02, H + .02)], hx('#d8f4ff'), 40)
    brass = Geo().torus((0, .05, 0), R, .07, hx('#e9b44a'), 44, 6)
    lathe(brass, [(.02, H), (.20, H + .02), (.10, H + .14), (.22, H + .30), (.16, H + .46), (.01, H + .50)], hx('#ffd06a'), 14)
    return glass, brass


def table(R: float = 3.0) -> dict:
    """A slice of a log with a checked cloth. The top is at y = 0."""
    wood, cloth = Geo(), Geo()
    lathe(wood, [(1.05, -2.6), (.85, -2.0), (.80, -1.0), (1.6, -.45), (R - .4, -.36), (R - .3, -.2)], [hx('#7c5230')] * 4 + [hx('#6b4427'), hx('#8a5c35')], 24)
    L, cell, red, white = R + .95, .42, hx('#e0483e'), hx('#fff8ec')
    fold = lambda a, far: (np.minimum(far, R - .02) + np.clip(far - R + .05, 0, None) * (.10 + .12 * np.sin(a * 13)), .015 - np.clip(far - R + .05, 0, None) * .97)
    size = 20                                                                   # squares of the cloth, each with a colour of its own
    for i in range(-size // 2, size // 2):
        for j in range(-size // 2, size // 2):
            s = np.linspace(0, 1, 3)
            x, z = np.meshgrid((i + s) * cell, (j + s) * cell, indexing='ij')
            far, a = np.hypot(x, z), np.arctan2(x, z)
            if far.min() > L:
                continue
            r, y = fold(a, np.minimum(far, L))
            tone = red if i % 2 and j % 2 else mix(red, white, .55) if i % 2 or j % 2 else white
            cloth.add(np.stack([np.sin(a) * r, y, np.cos(a) * r], -1).reshape(-1, 3), grid_faces(3, 3), tone, True).face(np.stack([np.sin(a), np.full_like(a, .6), np.cos(a)], -1).reshape(-1, 3))
    return {'wood': wood, 'cloth': cloth}
