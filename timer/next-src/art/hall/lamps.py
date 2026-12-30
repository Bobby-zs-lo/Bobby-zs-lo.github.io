"""The great chandelier: a golden model of the sky. Three wheels of candles hang around a sun with tilted hoops and its planets."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from mesh import GILT, Build
from pillars import WAX, Candle
from plan import CROWN

LOW = 15.6                                            # height of the largest wheel
WHEELS = ((4.6, 0.0, 24), (3.2, 2.5, 18), (1.8, 4.7, 12))       # radius, height above the lowest, candles
SUN = 1.3                                             # above the lowest wheel


def hoop(b: Build, r: float, at: tuple[float, float, float], thick: float, tilt: float = 0.0, turn: float = 0.0) -> None:
    a = np.linspace(0, math.tau, 65)[:-1]
    x, z = r * np.sin(a), r * np.cos(a)
    y, z = z * math.sin(tilt), z * math.cos(tilt)
    b.rod(np.stack([x * math.cos(turn) + z * math.sin(turn), y, z * math.cos(turn) - x * math.sin(turn)], -1) + at, thick, around=6, closed=True)


def wheel(b: Build, r: float, y: float, count: int) -> list[Candle]:
    hoop(b, r, (0, y, 0), .085)
    hoop(b, r - .20, (0, y + .02, 0), .035)
    hoop(b, r, (0, y + .30, 0), .035)
    out = []
    for i in range(count):
        a = math.tau * (i + .5) / count
        x, z = r * math.sin(a), r * math.cos(a)
        b.rod(np.array([[x, y, z], [x, y + .3, z]]), .022, around=5)
        b.turned([(.02, y + .30), (.13, y + .44), (.145, y + .50), (.03, y + .48)], (x, 0, z), GILT, 'gold', 8)
        b.turned([(.045, y + .48), (.042, y + .92), (0, y + .92)], (x, 0, z), WAX, 'light', 6)
        out.append((x, y + .95, z, 1.5))
        b.turned([(0, y - .52), (.055, y - .40), (.02, y - .12)], (x, 0, z), hx('#cfe4ff'), 'light', 5)          # a drop of crystal
    for i in range(12):
        a = math.tau * i / 12
        b.rod(np.linspace([(r - .2) * math.sin(a), y, (r - .2) * math.cos(a)], [.35 * math.sin(a), y, .35 * math.cos(a)], 5), .028, around=5)
    return out


def chandelier(b: Build) -> list[Candle]:
    out = []
    for r, above, count in WHEELS:
        out += wheel(b, r, LOW + above, count)
        for i in range(6):                                                         # chains to the next wheel, and at last to the crown
            a = math.tau * (i + (r < 4)) / 6 + .2
            top = next(((q, LOW + h) for q, h, _ in WHEELS if LOW + h > LOW + above), (.4, CROWN + 3.0))
            b.rod(np.linspace([r * math.sin(a), LOW + above + .3, r * math.cos(a)], [top[0] * math.sin(a), top[1], top[0] * math.cos(a)], 8), .026, around=4)
    middle = (0, LOW + SUN, 0)
    for r, tilt, turn, thick in ((1.75, 1.32, .4, .055), (1.45, .95, 1.6, .045), (1.15, .55, -.8, .045), (2.05, .20, .9, .04)):
        hoop(b, r, middle, thick, tilt, turn)
        a = turn * 3 + 1
        x, z = r * math.sin(a), r * math.cos(a)
        y, z = z * math.sin(tilt), z * math.cos(tilt)
        b.turned([(0, -.17), (.12, -.12), (.17, 0), (.12, .12), (0, .17)], (x * math.cos(turn) + z * math.sin(turn), LOW + SUN + y, z * math.cos(turn) - x * math.sin(turn)), GILT, 'gold', 10)
    b.turned([(0, -.55), (.40, -.40), (.55, 0), (.40, .40), (0, .55)], middle, hx('#ffd78a'), 'light', 20)
    b.rod(np.linspace([0, LOW - .2, 0], [0, CROWN + 3.0, 0], 20), .045, around=6)
    b.turned([(0, LOW - 1.1), (.10, LOW - .9), (.30, LOW - .5), (.12, LOW - .15), (.35, LOW), (.05, LOW + .15)], (0, 0, 0), GILT, 'gold', 14)
    return out
