"""What stands between two windows: the bundle of columns that rises to the vault, and the lights beside every window."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from mesh import DEEP, GILT, INDIGO, PALE, Build
from plan import CANDLES_AT, GALLERY, RADIUS, RIBS

# (sideways, out of the wall, thickness) of the columns in a bundle, the strongest first
SHAFTS = ((0, .62, .40), (-.60, .36, .23), (.60, .36, .23), (-.98, .10, .15), (.98, .10, .15))
MARBLE = hx('#7f82bd')
WAX = hx('#fff0cf')
Candle = tuple[float, float, float, float]            # place and size


def base(r: float) -> list[tuple[float, float]]:
    return [(r * 1.75, 0), (r * 1.75, .55), (r * 1.5, .62), (r * 1.62, .74), (r * 1.62, .84), (r * 1.25, .92), (r * 1.32, 1.0), (r, 1.10)]


def capital(b: Build, r: float, at: tuple[float, float, float], high: float) -> None:
    """A bell of stone in two rings of golden leaves, under a square plate."""
    x, y, z = at
    b.turned([(r * 1.02, 0), (r * 1.28, .05), (r * 1.02, .10)], (x, y, z), GILT, 'gold', 12)
    for low, wide in ((.10, 1.0), (.10 + high * .40, 1.22)):
        b.turned([(r * wide, low), (r * wide * 1.10, low + high * .22), (r * wide * 1.50, low + high * .43), (r * wide * 1.42, low + high * .52), (r * wide * 1.05, low + high * .46)], (x, y, z), GILT, 'gold', 24, (8, .22))
    b.cut([(r, .10), (r * 1.05, high * .6), (r * 1.75, high + .02), (r * 1.9, high + .04), (r * 1.9, high + .16), (r * 1.7, high + .22), (.02, high + .22)], (x, y, z), PALE)


def column(b: Build) -> None:
    """In the directions of its own corner: the hall lies towards +z, the corner of the wall is the origin."""
    for i, (x, z, r) in enumerate(SHAFTS):
        b.turned(base(r), (x, 0, z), PALE if i == 0 else INDIGO, 'stone', 12, soft=False)
        rows = [(r, y) for y in np.linspace(1.10, 11.2, 12)]
        b.turned(rows, (x, 0, z), MARBLE if i == 0 else INDIGO, 'stone', 20 if i == 0 else 10, (10, .13) if i == 0 else (0, 0))
        for y in (4.3, 7.8) if i else (3.9, 7.4):
            b.turned([(r, y - .09), (r * 1.22, y - .03), (r * 1.22, y + .03), (r, y + .09)], (x, 0, z), GILT, 'gold', 12)
        capital(b, r, (x, 11.15, z), .80)
    for x, z, r in SHAFTS[:3]:                                                    # above the gallery only three go on
        b.turned([(r * 1.5, GALLERY), (r * 1.5, GALLERY + .3), (r * .92, GALLERY + .45)], (x * .8, 0, z), PALE, 'stone', 10)
        b.turned([(r * .82, y) for y in np.linspace(GALLERY + .45, RIBS - .8, 9)], (x * .8, 0, z), MARBLE, 'stone', 12)
        capital(b, r * .82, (x * .8, RIBS - .85, z), .72)
    x = np.linspace(-1.35, 1.35, 5)
    for o0, y0, o1, y1, color, kind in ((1.10, 12.10, 1.10, 12.30, GILT, 'gold'), (1.10, 12.30, 1.36, 12.62, PALE, 'stone'), (1.36, 12.62, 1.36, 13.15, PALE, 'stone'), (1.36, 13.15, .2, 13.15, INDIGO, 'stone')):
        b.sheet(np.stack([np.stack([x * (1 - o * .16), np.full(5, y), np.full(5, o)], -1) for o, y in ((o0, y0), (o1, y1))], 1), color, kind, look=(0, 20 if y0 == y1 else 9, 12))


def rail_post(b: Build) -> list[Candle]:
    """A stone post at the corner of the gallery, with a lantern of three candles."""
    z, y = 1.12, GALLERY
    b.cut([(.24, y), (.24, y + .10), (.17, y + .16), (.17, y + 1.0), (.25, y + 1.08), (.25, y + 1.2), (.02, y + 1.22)], (0, 0, z), PALE)
    b.turned([(.05, y + 1.2), (.05, y + 1.5), (.30, y + 1.62), (.33, y + 1.70), (.05, y + 1.68)], (0, 0, z), GILT, 'gold', 10)
    out = []
    for a in (math.pi / 2, math.pi / 2 + math.tau / 3, math.pi / 2 - math.tau / 3):
        x, w = .20 * math.cos(a), z + .20 * math.sin(a)
        b.turned([(.036, y + 1.68), (.034, y + 1.98), (0, y + 1.98)], (x, 0, w), WAX, 'light', 6)
        out.append((x, y + 2.0, w, 1.0))
    return out


def stand(b: Build, side: int) -> list[Candle]:
    """A golden stand for seven candles, in the directions of the hall."""
    x, z, out = side * CANDLES_AT[0], -(RADIUS - CANDLES_AT[1]), []
    b.turned([(.34, 0), (.34, .06), (.20, .14), (.09, .24), (.05, .40), (.045, 1.0), (.10, 1.06), (.045, 1.12), (.04, 1.72), (.11, 1.80), (.04, 1.88), (.035, 2.10)], (x, 0, z), GILT, 'gold', 12)
    for k in range(-3, 4):
        reach, high = .19 * k, 2.42 - .085 * abs(k)
        if k:
            t = np.linspace(0, 1, 9)
            b.rod(np.stack([x + reach * np.sin(t * math.pi / 2), 1.66 + .02 * abs(k) + (high - 1.78 - .02 * abs(k)) * (1 - np.cos(t * math.pi / 2)) + 0 * t, np.full(9, z)], -1), .017, around=5)
        b.turned([(.012, high - .12), (.065, high - .03), (.07, high), (.02, high)], (x + reach, 0, z), GILT, 'gold', 8)
        b.turned([(.028, high), (.026, high + .26), (0, high + .26)], (x + reach, 0, z), WAX, 'light', 6)
        out.append((x + reach, high + .28, z, 1.0))
    return out
