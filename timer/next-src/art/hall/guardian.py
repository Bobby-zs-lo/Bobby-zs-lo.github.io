"""The twelve guardians of the hall: hooded figures of pale stone with great wings and golden crowns, their hands on a sword."""
from __future__ import annotations

import math

import numpy as np
from figure import drape, hem, hood, limb
from geo import hx, mix
from mesh import DEEP, GILT, INDIGO, PALE, Build, turned_by, unit
from plan import GUARD_BASE, GUARD_TALL

STONE, STONE_DARK, FEATHER = hx('#c9c4e2'), hx('#6d68a0'), hx('#d8d3ea')


def feather(b: Build, root: np.ndarray, way: np.ndarray, long: float, wide: float, front: float, tone: float, gilt: float) -> None:
    """A curved feather with a ridge; `front` moves it towards the viewer, so that rows lie over each other."""
    t = np.linspace(0, 1, 7)
    side = unit(np.cross([0, 0, 1.0], way))
    w = wide * np.sin(math.pi * (.16 + .84 * t) ** .72)[:, None] * .5 + .002
    middle = root + way * (t * long)[:, None] + side * (np.sin(t * 1.6) * long * .05)[:, None] + np.stack([0 * t, 0 * t, front - .030 * t ** 2], -1)
    p = np.stack([middle - side * w - [0, 0, .010], middle + [0, 0, .006], middle + side * w - [0, 0, .010]], 1)
    color = mix(FEATHER * tone, GILT, (np.clip(t - .72, 0, 1) / .28 * gilt)[:, None])[:, None].repeat(3, 1)
    b.sheet(p, color, 'stone', look=(0, 1, 50))


def wing(b: Build, side: int) -> None:
    """Folded high behind the shoulders; the longest feathers reach down to the knees."""
    bone = np.array([(.05, .74, -.075), (.115, .93, -.115), (.185, 1.18, -.130), (.245, 1.275, -.125), (.290, 1.235, -.115)]) * [side, 1, 1]
    limb(b, bone, (.026, .034, .034, .026, .010), FEATHER, 'stone', 5, 8)
    along = lambda k: np.array([np.interp(k * 4, range(5), bone[:, i]) for i in range(3)])
    for i in range(12):                                                            # the longest feathers
        k = i / 11
        way = unit(np.array([side * (.085 - .26 * (1 - k)), -1.0, 0]))
        feather(b, along(1 - .62 * (1 - k)), way, 1.06 - .36 * (1 - k) ** 1.3 - .10 * k ** 6, .080, .000 + .004 * i, .84 + .16 * (i % 2), 1.0)
    for row, (count, long, front, gilt) in enumerate(((11, .42, .030, 0), (12, .26, .048, 0), (12, .15, .064, 0))):
        for i in range(count):
            k = i / (count - 1)
            way = unit(np.array([side * (.10 - .34 * (1 - k)), -1.0, 0]))
            feather(b, along(.10 + .88 * k) + [0, .012 * row, 0], way, long * (.80 + .25 * k), .070 - .010 * row, front + .003 * i, .90 + .10 * ((i + row) % 2), gilt)


def sword(b: Build) -> None:
    """Point down before the figure; the hands rest on its cross."""
    z = .150
    for s in (-1, 1):
        y = np.linspace(.02, .585, 8)
        lean, wide = z + .085 * (1 - y / .585), np.interp(y, [.02, .10, .585], [0, .021, .026])
        p = np.stack([np.stack([wide * s, y, lean - .001], -1), np.stack([0 * y, y, lean + np.interp(y, [.02, .10], [0, .010])], -1)], 1)
        b.sheet(p, hx('#e6eaf8'), 'iron', look=(0, .3, 50))
    b.rod(np.array([[-.095, .600, z], [-.05, .588, z], [0, .590, z + .004], [.05, .588, z], [.095, .600, z]]), np.array([.013, .010, .014, .010, .013]))
    b.rod(np.array([[0, .590, z], [0, .700, z]]), .010)
    b.turned([(0, .690), (.020, .702), (.026, .720), (.018, .738), (0, .746)], (0, 0, z), GILT, 'gold', 10)


def figure(b: Build) -> None:
    low = drape(b, [(.865, .040, .036, 0, 0), (.835, .100, .060, .01, 0), (.70, .108, .074, .05, .002), (.58, .100, .070, .06, 0), (.40, .126, .100, .11, 0), (.18, .152, .130, .16, 0), (.012, .182, .160, .18, 0)], STONE, STONE_DARK, 'stone')
    hem(b, low, .008, .006)
    edge = drape(b, [(.882, .050, .046, 0, 0), (.850, .118, .074, .01, 0), (.775, .150, .098, .05, 0), (.700, .160, .112, .10, .002)], STONE * 1.05, STONE_DARK, 'stone', folds=11)
    hem(b, edge, .007)
    hood(b, STONE, 'stone', .030)
    for side in (-1, 1):
        limb(b, [(side * .112, .810, .010), (side * .165, .655, .060), (side * .070, .640, .135), (side * .014, .650, .156)], (.046, .044, .032, .022), STONE, 'stone', 4, 10)
        a = np.linspace(0, math.tau, 13)[:-1]
        b.rod(np.stack([side * (.074 + np.cos(a) * .006), .642 + np.sin(a) * .036, .122 + np.cos(a) * .036], -1), .006, closed=True, around=5)
    a = np.linspace(0, math.tau, 25)[:-1]
    b.rod(np.stack([np.sin(a) * .078, .985 + .012 * np.cos(a), np.cos(a) * .080 - .004], -1), .008, closed=True, around=6)
    for i in range(-4, 5):                                                          # a crown of rays
        q, high = i * .36, .105 - .012 * abs(i) + (.05 if i == 0 else 0)
        root = np.array([math.sin(q) * .078, .990, math.cos(q) * .080 - .004])
        b.rod(np.array([root, root + [math.sin(q) * .010, high * .5, math.cos(q) * .010], root + [math.sin(q) * .026, high, math.cos(q) * .026]]), np.array([.010, .007, .001]), around=5)


def pedestal(b: Build) -> None:
    h = GUARD_BASE
    b.cut([(1.02, 0), (1.02, .22), (.94, .26), (.94, .34), (.80, .44), (.74, .52)], (0, 0, 0), INDIGO)
    b.cut([(.74, .52), (.74, h - .42)], (0, 0, 0), DEEP, rows=3)
    b.cut([(.74, h - .42), (.90, h - .28), (.98, h - .22), (.98, h - .10), (.92, h), (.02, h)], (0, 0, 0), PALE)
    for r, y in ((.96, .30), (.765, .54), (.765, h - .43), (.99, h - .16)):
        b.cut([(r, y - .035), (r * 1.03, y), (r, y + .035)], (0, 0, 0), GILT, 'gold')
    a, k = np.meshgrid(np.linspace(0, math.tau, 33), [0, 1], indexing='ij')
    r = .24 * (.34 + .66 * np.abs(np.cos(a * 2)) ** 5) * k
    b.sheet(np.stack([r * np.sin(a), .92 + r * np.cos(a), .745 + .05 * (1 - k)], -1), GILT, 'gold', look=(0, 1, 50))


def guardian() -> Build:
    """In its own directions: it looks to +z."""
    whole, body = Build((0, 5, 60)), Build((0, .5, 60))
    figure(body)
    sword(body)
    for side in (-1, 1):
        wing(body, side)
    pedestal(whole)
    return whole.put(body, turned_by(0, (0, GUARD_BASE, 0), GUARD_TALL))
