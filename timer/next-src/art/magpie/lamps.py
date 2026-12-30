"""Things that appear many times: lotus lamps, sky lanterns, clouds, waves, and the roll at the end of the silk path."""
from __future__ import annotations

import math
from collections.abc import Callable

import numpy as np
from geo import hx, noise2
from shapes import detail
from silk import Paint, Silk, dye, oval, pillow, swirl, wire

BUD = .06                                   # how open a closed lotus is
INK, RIM = np.array([0, 0, .5]), np.array([0, 0, 1.])


def mask(way: tuple, span: tuple, seed: int = 0, bulbs: float = .4) -> Paint:
    """For things whose colours come from the scene. Red: from the lower to the upper colour. Green: brightness. Blue: a half means wire, one means the painted rim."""
    def paint(x: np.ndarray, y: np.ndarray, t: np.ndarray) -> np.ndarray:
        k = np.clip((x * way[0] + y * way[1] - span[0]) / (span[1] - span[0]), 0, 1)
        spot = noise2(x * .85 + 11 * seed, y * .85 + 5 * seed, seed)
        shade = (.50 + .50 * np.clip(t * 1.5, 0, 1)) * (1 - bulbs * .45 + bulbs * spot * np.clip(t * 1.4, 0, 1))
        return np.column_stack([k * k * (3 - 2 * k), np.clip(shade, 0, 1), 0 * k])
    return paint


# ── lotus ────────────────────────────────────────────────────────────────────
def petal(o: Silk, open_at: float, shut_at: float, long: float, z: float) -> None:
    """One pointed petal in the open flower. Its way leads into the bud."""
    c, s = math.cos(open_at), math.sin(open_at)
    turned = lambda u, v, a, q: (u * q * math.sin(a) - v * math.cos(a), .02 + u * q * math.cos(a) + v * math.sin(a))
    pts = [(*turned(u, v, open_at, long), *corner) for u, v, *corner in ((0, 0), (.45, .23), (.78, .17), (1.0, 0, 1), (.78, -.17), (.45, -.23))]
    one = Silk()
    pillow(one, pts, dye('#e0247c', '#ffd0e4', (s, c), (.05, long), None, .3), .09, z, [[(0, .05), (.8 * long * s, .02 + .8 * long * c)]], wires=.014, sub=3)
    turn, small = open_at - shut_at, .82
    k, q = math.cos(turn), math.sin(turn)
    for v, w in zip(one.v, one.way):
        x, y = v[:, 0], v[:, 1] - .02
        w[:] = np.column_stack([small * (x * k - y * q) - x, small * (x * q + y * k) - y])
    o.put(one)


def lotus() -> Silk:
    """Open lotus lamp on its leaf, about 2.4 wide. The fourth channel is 1 where it glows only when open."""
    o = Silk()
    o.code = 0.0
    pillow(o, oval(0, -.10, 1.35, .30, 0, 12), dye('#0a7a6a', '#6af0a0', (0, 1), (-.4, .2), '#064a50', .4), .10, -.1, [[(0, -.05), (1.3 * math.cos(a), -.1 + .29 * math.sin(a))] for a in np.linspace(.3, 6.0, 9)], wires=.018, sub=3)
    flower = Silk()
    for k, (n, wide, base, long) in enumerate(((7, 1.15, .10, 1.05), (6, .85, .08, 1.15), (5, .52, .05, 1.18), (3, .22, .03, 1.05))):
        for a in np.linspace(-1, 1, n):
            petal(flower, a * (wide + base), a * (wide * BUD + base), long * (1 - .22 * abs(a) * (wide + base)), .05 + .09 * k)
    heart = pillow(Silk(), oval(0, .22, .20, .15, 0, 9), dye('#ffb42a', '#fff8c0'), .10, .46, wires=.012, sub=3)
    for v, w in zip(heart.v, heart.way):
        w[:] = np.array([0, .30]) - v[:, :2]
    return o.put(flower).put(heart)


# ── tinted things ────────────────────────────────────────────────────────────
def cloud(seed: int) -> Silk:
    """Curled cloud with a flat foot and a long tail, 3 wide."""
    o, rng = Silk(), np.random.default_rng(seed)
    o.ink = INK
    pillow(o, [(-1.55, -.02, 1), (-1.0, .10), (0, .16), (1.0, .10), (1.5, .04, 1), (.9, -.10), (0, -.14), (-.9, -.10)], mask((0, 1), (-.1, .2)), .16, 0, wires=.018)
    for i, (x, y, r) in enumerate([(0, .42, .50), (-.46, .28, .36), (.44, .26, .34), (-.80, .15, .22), (.80, .13, .20)][::-1]):
        r, y, z = r * rng.uniform(.88, 1.10), y * .8, .05 * (i + 1)
        pillow(o, oval(x, y, r, r * .92, 0, 10), mask((0, 1), (y - r, y + r * .6), seed + i), .30 * r, z, wires=.018, sub=4)
        curl(o, x, y, r * .66, z + .32 * r, 1 if x <= 0 else -1, 1.6)
    return o


def curl(o: Silk, x: float, y: float, r: float, z: float, way: int, turns: float) -> None:
    t = np.linspace(0, 1, 18)
    a = way * t * turns * math.tau + (0 if way > 0 else math.pi)
    q = r * (1 - t) ** .8
    wire(o, np.column_stack([x + q * np.cos(a), y + q * np.sin(a), np.full(18, z)]), .016 + .022 * r * np.sin(np.pi * np.clip(t + .1, 0, 1)), RIM)


def sky_lamp() -> Silk:
    """Small paper lantern with a tassel, 1.2 wide."""
    o = Silk()
    o.ink = INK
    pillow(o, [(-.40, -.45, 1), (-.58, 0), (-.46, .52), (0, .66), (.46, .52), (.58, 0), (.40, -.45, 1)], mask((0, -1), (-.6, .4), 0, .3), .30, 0, [[(-.2, -.45), (-.30, .05), (-.2, .6)], [(.2, -.45), (.30, .05), (.2, .6)]], wires=.026, sub=3)
    pillow(o, [(-.42, -.44, 1), (.42, -.44, 1), (.38, -.60, 1), (-.38, -.60, 1)], lambda x, y, t: np.column_stack([0 * x + 1, .8 + .2 * t, 0 * x]), .10, .10, wires=.020)
    line = np.array([(0, -.6, .1), (.03, -.85, .1), (-.02, -1.1, .1)])
    return wire(o, line, (.02, .035, .015), np.array([1, .9, 0]))


WATER = (('#dffcff', '#ffffff'), ('#3ac8f0', '#a8f8ff'), ('#1878dc', '#38b8f0'), ('#123cb4', '#1c78dc'), ('#0c1e7c', '#1648bc'))


def hill(x: float, y: float, r: float, foot: float) -> list[tuple]:
    """Half a disc on a straight foot."""
    return [(x - r, foot, 1)] + [(x - r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(0, math.pi, 8)] + [(x + r, foot, 1)]


def wave(seed: int) -> Silk:
    """Row of waves, 7 wide: arcs of silk behind each other, some of which curl over, with foam along their crests."""
    o, rng, w, foot = Silk(), np.random.default_rng(seed), 3.1, -1.25
    o.ink = hx('#0c1450')
    for i, x in enumerate(np.linspace(-1.02, 1.02, 7)):
        curl, back = i % 3 == (1 + seed) % 3, i % 2
        r, cx, z = w * (rng.uniform(.30, .33) if curl else rng.uniform(.25, .28)), x * w, 0 if back else .55
        cy = w * ((.16 if curl else .06) if back else -.12)
        for k, q in enumerate((1.0, .86, .66, .45) if curl else (1.0, .80, .52)):
            low, high = WATER[k]
            pillow(o, hill(cx, cy, r * q, foot), dye(WATER[min(k + 2, 4)][0], high, (0, 1), (cy - r * .9, cy + r * q), '#0c2480' if k else '#6ad0f0', .25, i), .06 * r, z + .07 * k, wires=.011, sub=2, grain=r * .8)
        if curl:
            swirl(o, cx, cy + r * .10, r * .30, z + .36, 1 if i < 3 else -1, '#c8f8ff', 1.3)
        for a in np.linspace(.45, math.pi - .45, 8 if curl else 5) + rng.uniform(-.08, .08):                      # foam
            b, far = rng.uniform(.045, .085) * r, r * rng.uniform(1.0, 1.10)
            pillow(o, oval(cx + far * math.cos(a), cy + far * math.sin(a), b, b, 0, 6), dye('#bff4ff', '#ffffff', (0, 1), (cy, cy + r)), b * .5, z + .10, wires=0, sub=2, grain=b)
    return o


def roll() -> Silk:
    """The rest of the silk, seen from its end. Radius .66."""
    o = Silk()
    for k, (r, a, b) in enumerate(((.66, '#ffb43a', '#fff4a8'), (.50, '#2ab8ff', '#b0fff0'), (.34, '#c03af0', '#ff8ae0'))):
        pillow(o, oval(0, 0, r, r, 0, 10), dye(a, b), .10, .10 * k, wires=.022, sub=4)
    wire(o, np.array([(.60 * math.cos(a), .60 * math.sin(a), .16) for a in np.linspace(.2, 1.1, 6)]), .012)
    return swirl(o, 0, 0, .24, .36, 1, '#4a1070', 1.4)


def models() -> dict[str, Silk]:
    make: dict[str, Callable[[], Silk]] = {'lotus': lotus, 'sky-lamp': sky_lamp, 'wave-0': lambda: wave(0), 'wave-1': lambda: wave(1), 'roll': roll} | {f'cloud-{k}': (lambda s=k: cloud(s + 2)) for k in range(3)}
    with detail(.9):
        return {name: one() for name, one in make.items()}



