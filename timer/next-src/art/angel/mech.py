"""Aurivane, the angel of the crystal: lean and athletic, silver-white armour over a dark frame, a violin's body for a chest.

An original design. Eleven high; trunk and hips are drawn in the space of the body, every other part at its own joint. All
paired parts are the left ones: the scene mirrors them (src/angel/scene/mech.ts)."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, basis, unit
from geo import hx, mix
from shapes import sweep

from .hard import AQUA, GREY, IRON, IRON2, NAVY, NAVY2, SONG, WHITE, armour, circle, disc, fin, limb, loft, slab

BREAST = [(.10, 8.30), (.52, 8.52), (1.12, 8.50), (1.30, 8.16), (1.12, 7.62), (.50, 7.42), (.10, 7.62)]
RIBS = [(.12, 7.52), (.50, 7.32), (1.02, 7.50), (.86, 7.12), (.52, 6.84), (.10, 6.74)]


# ── trunk ─────────────────────────────────────────────────────────────────────
def sound_hole(k: Kit, s: int) -> None:
    """The f-shaped opening of a violin, with the song glowing in it."""
    path = np.array([(.50, 8.25), (.42, 8.28), (.39, 8.18), (.48, 8.04), (.62, 7.90), (.70, 7.76), (.66, 7.65), (.58, 7.68)]) * [s, 1]
    pts = np.array([(x, y, .945 - .30 * (abs(x) - .68) + .16 * (y - 8.02)) for x, y in path])
    wide = np.array([.012, .020, .030, .050, .050, .030, .020, .012])
    sweep(k['trim'], pts, wide + .024, GOLD, 2, 6)
    sweep(k['song'], pts + [0, 0, .040], wide, SONG, 2, 6)
    for i in (0, -1):
        k['trim'].ball(pts[i], (.068, .068, .05), GOLD, 10, 6)
        k['song'].ball(pts[i] + [0, 0, .035], (.044, .044, .03), SONG, 8, 5)
    mid = pts[3:5].mean(0)
    k['song'].tube(mid + [-s * .10, -.055, .055], mid + [s * .10, .055, .035], .014, .014, SONG, 5)


def heart(k: Kit) -> None:
    """The core: a small eight-sided window."""
    slab(k, 'trim', circle(.31, 8, math.pi / 8) + [0, 7.76], (.4, 1.02), GOLD, cut=.05)
    slab(k, 'iron', circle(.235, 8, math.pi / 8) + [0, 7.76], (.4, 1.035), IRON2, cut=.015)
    k['heart'].ball((0, 7.76, 1.02), (.18, .18, .09), mix(SONG, 1, .5), 14, 8)
    fin(k, 'trim', (0, 8.02, .92), (0, 8.70, .52), .085, .05, GOLD)
    fin(k, 'trim', (0, 7.50, .95), (0, 6.66, .62), .10, .06, GOLD)


def trunk() -> Kit:
    k = Kit()
    limb(k, 'iron', [(8.80, .30, .28, 0, -.02), (8.45, .98, .55, 0, -.05), (7.6, .92, .56), (6.95, .52, .44), (6.35, .40, .36), (5.9, .52, .42)], IRON, IRON2)
    limb(k, 'armor', [(8.5, .70, .34, 0, -.62), (7.9, .85, .42, 0, -.68), (7.1, .55, .32, 0, -.58)], WHITE, GREY)     # pack on the back that carries the wings
    for s in (1, -1):
        m = s < 0
        armour(k, 'navy', BREAST, (-.42, .93), NAVY, lean=(-.30, .16), cut=.11, edge=.036, mirror=m, lines=(((1.28, 8.10), (.98, 8.02), (.90, 7.56)), ((.98, 8.02), (.94, 8.48))))
        armour(k, 'armor', RIBS, (-.30, .80), WHITE, lean=(-.42, -.10), cut=.07, edge=.030, mirror=m, lines=(((.14, 7.14), (.44, 7.04), (.62, 6.94)), ((.44, 7.04), (.52, 7.30))))
        slab(k, 'armor', [(.98, 8.42), (1.14, 8.42), (1.23, 8.18), (1.10, 7.74), (1.00, 7.98)], (.2, .80), WHITE, lean=(-.30, .16), cut=.03, mirror=m)
        slab(k, 'navy', [(.12, 8.62), (.44, 8.92), (.80, 8.76), (1.02, 8.46), (.46, 8.50), (.12, 8.34)], (-.4, .66), NAVY, lean=(-.25, -.40), cut=.05, mirror=m)
        slab(k, 'trim', [(.16, 8.70), (.46, 9.02), (.56, 8.92), (.45, 8.88), (.18, 8.62)], (-.35, .60), GOLD, lean=(-.25, -.40), cut=.02, mirror=m)
        sound_hole(k, s)
        for i in range(4):                                                     # the waist: narrow plates over the frame
            y, w = 6.90 - .24 * i, (.50, .44, .41, .44)[i]
            slab(k, 'navy' if i % 2 else 'armor', [(.05, y), (w * .8, y + .06), (w, y - .06), (w * .82, y - .19), (.05, y - .24)], (.1, (.62, .55, .51, .53)[i]), NAVY if i % 2 else WHITE, lean=(-.40, 0), cut=.035, mirror=m)
    heart(k)
    back = Kit()                                                               # the back is seen in the fight
    for s in (1, -1):
        slab(back, 'navy', [(.10, 8.44), (.62, 8.50), (.74, 8.02), (.46, 7.20), (.10, 7.06)], (.6, 1.13), NAVY, cut=.06, mirror=s < 0, lines=(((.12, 7.80), (.40, 7.92), (.66, 7.90)),))
    fin(back, 'trim', (0, 8.62, 1.06), (0, 6.90, .98), .09, .10, GOLD)
    k.put(back, (0, 0, 0), np.diag([-1., 1., -1.]))
    return k


def hips() -> Kit:
    k = Kit()
    armour(k, 'armor', [(.22, 6.04), (.26, 5.72), (.10, 5.20), (0, 5.02), (-.10, 5.20), (-.26, 5.72), (-.22, 6.04)], (.1, .62), WHITE, cut=.05, edge=.030)
    k['gem'].ball((0, 5.84, .63), (.07, .055, .04), AQUA, 10, 6)
    limb(k, 'iron', [(6.05, .54, .40), (5.60, .60, .44), (5.30, .34, .34)], IRON2, IRON2)
    limb(k, 'armor', [(6.08, .40, .12, 0, -.44), (5.70, .46, .14, 0, -.46), (5.25, .16, .08, 0, -.40)], WHITE, GREY)
    return k


def guard() -> Kit:
    """The small plate in front of the left hip."""
    k = Kit()
    armour(k, 'armor', [(-.24, .02), (.28, .06), (.36, -.52), (.10, -1.06), (-.22, -.70)], (0, .17), WHITE, cut=.055, edge=.030, lines=(((-.20, -.28), (.08, -.40), (.30, -.28)),))
    return k


def skirt() -> Kit:
    """The long blade that hangs from the side."""
    k = Kit()
    armour(k, 'navy', [(-.20, .10), (.20, .10), (.30, -.70), (.24, -2.5), (.0, -3.9), (-.16, -2.5), (-.26, -.70)], (-.05, .13), NAVY, cut=.05, edge=.034, lines=(((-.20, -.9), (.02, -1.1), (.24, -.9)), ((.02, -1.1), (.02, -3.0))))
    slab(k, 'armor', [(-.13, -.02), (.14, -.02), (.18, -.52), (.02, -.80), (-.15, -.52)], (.0, .20), WHITE, cut=.04)
    return k


# ── legs ──────────────────────────────────────────────────────────────────────
def thigh() -> Kit:
    k = Kit()
    limb(k, 'iron', [(.10, .26, .28), (-2.40, .19, .21)], IRON, IRON2)
    limb(k, 'armor', [(.16, .30, .33), (-.32, .43, .47), (-.95, .43, .46), (-1.55, .34, .37), (-1.98, .25, .29)], WHITE, GREY)
    slab(k, 'navy', [(-.16, -.42), (.16, -.42), (.20, -.95), (0, -1.36), (-.20, -.95)], (.2, .505), NAVY, cut=.035, lean=(0, .10))
    for q in (-1, 1):
        slab(k, 'trim', [(q * .30, -1.02), (q * .36, -1.02), (q * .30, -1.66), (q * .24, -1.72)][::q], (.0, .33), GOLD, cut=.015)
    return k


def shin() -> Kit:
    k = Kit()
    disc(k, .25, .225)
    limb(k, 'iron', [(.05, .18, .20), (-2.45, .13, .15)], IRON2, IRON2)
    limb(k, 'armor', [(-.12, .27, .28, 0, .02), (-.50, .35, .40, 0, -.05), (-1.00, .36, .42, 0, -.07), (-1.60, .25, .29, 0, -.02), (-2.10, .21, .24)], WHITE, GREY)
    armour(k, 'armor', [(0, .52), (.17, .30), (.24, -.10), (.13, -.46), (-.13, -.46), (-.24, -.10), (-.17, .30)], (.1, .42), WHITE, cut=.055, edge=.030)
    slab(k, 'armor', [(-.15, -.50), (.15, -.50), (.21, -1.05), (.10, -2.08), (-.10, -2.08), (-.21, -1.05)], (.1, .47), WHITE, cut=.055, lean=(0, .10), lines=(((-.18, -1.0), (0, -1.16), (.18, -1.0)), ((0, -1.16), (0, -2.0))))
    fin(k, 'trim', (0, -.62, .47), (0, -1.10, .47), .045, .03, GOLD)
    for q in (-1, 1):
        slab(k, 'navy', [(q * .20, -.70), (q * .30, -.62), (q * .29, -1.35), (q * .20, -1.62)][::q], (-.30, .30), NAVY, cut=.03)
        fin(k, 'armor', (q * .26, -1.28, -.18), (q * .46, -.18, -.66), .12, .04, WHITE, (q, 0, .35), end=NAVY)
    return k


def foot() -> Kit:
    """Origin at the ankle, +z runs to the toe: a cuff, a short heel and a long point."""
    k = Kit()
    disc(k, .19, .15)
    for key, c, rings in (('armor', WHITE, [(-.30, .16, .10, .02), (-.02, .24, .24, .02), (.30, .25, .22, -.02), (.78, .16, .13, -.05), (1.46, .015, .015, -.10)]), ('trim', GOLD, [(-.36, .13, .05, -.14), (.30, .265, .06, -.18), (.80, .17, .05, -.16), (1.30, .03, .02, -.14)])):
        loops = [[(x, h + y, z) for x, y in ((a, -b * .6), (a, b * .3), (a * .5, b), (-a * .5, b), (-a, b * .3), (-a, -b * .6))] for z, a, b, h in rings]
        loft(k[key], loops, [c] * len(loops))
    cuff = Kit()
    armour(cuff, 'armor', [(-.24, .34), (.24, .34), (.30, .02), (0, -.30), (-.30, .02)], (.05, .32), WHITE, cut=.045, edge=.026)
    k.put(cuff, (0, 0, 0), basis((0, .75, -.66), (0, .66, .75)))
    fin(k, 'navy', (0, 0, -.16), (0, .10, -.72), .10, .05, NAVY, (1, 0, 0))
    return k


# ── arms and swords ───────────────────────────────────────────────────────────
def pauldron() -> Kit:
    k = Kit()
    armour(k, 'armor', [(-.26, .40), (.10, .64), (.56, .56), (.82, .16), (.78, -.42), (.52, -.82), (.12, -.52), (-.22, -.06)], (-.52, .52), WHITE, lean=(-.22, -.08), cut=.10, edge=.034, lines=(((-.16, .22), (.24, .30), (.74, .12)), ((.24, .30), (.36, -.58))))
    slab(k, 'navy', [(.36, .10), (.70, .02), (.68, -.36), (.50, -.62), (.40, -.42)], (.1, .56), NAVY, lean=(-.22, -.08), cut=.035)
    k['gem'].ball((.10, .42, .58), (.055, .085, .035), AQUA, 10, 6)
    outer = Kit()                                                              # tall plate on the outside, with a slit of light
    armour(outer, 'navy', [(-.30, .10), (-.18, .66), (0, .92), (.18, .66), (.30, .10), (.24, -.78), (0, -1.20), (-.24, -.78)], (-.04, .16), NAVY, cut=.05, edge=.034)
    slab(outer, 'song', [(-.05, .42), (.05, .42), (.05, -.42), (-.05, -.42)], (.0, .18), SONG, cut=.015)
    return k.put(outer, (.86, .10, 0), basis((.12, 1, 0), (1, -.1, .42)))


def upper() -> Kit:
    k = Kit()
    k['iron'].ball((0, 0, 0), .30, IRON2, 12, 8)
    limb(k, 'iron', [(.1, .19, .19), (-1.62, .15, .15)], IRON, IRON2)
    limb(k, 'armor', [(-.42, .22, .23), (-.80, .26, .27), (-1.18, .24, .25), (-1.36, .19, .20)], WHITE, GREY)
    for y in (-.30, -1.44):
        limb(k, 'trim', [(y + .03, .20, .20), (y - .03, .20, .20)], GOLD, GOLD)
    return k


def fore() -> Kit:
    k = Kit()
    disc(k, .20, .185)
    limb(k, 'iron', [(0, .14, .14), (-1.6, .11, .11)], IRON2, IRON2)
    limb(k, 'armor', [(-.16, .20, .21), (-.46, .29, .31), (-1.02, .27, .29), (-1.46, .18, .20)], WHITE, GREY)
    armour(k, 'navy', [(-.13, .10), (.13, .10), (.20, -.42), (.12, -1.26), (0, -1.46), (-.12, -1.26), (-.20, -.42)], (.1, .37), NAVY, cut=.045, edge=.028)
    slab(k, 'song', [(-.028, -.30), (.028, -.30), (.018, -1.05), (-.018, -1.05)], (.2, .385), SONG, cut=.01)
    fin(k, 'armor', (0, -.72, -.24), (0, .62, -.62), .17, .05, WHITE, (1, 0, 0), end=NAVY)
    return k


def fist() -> Kit:
    """Origin in the palm; what it holds runs along y, the arm comes from behind (-z)."""
    k = Kit()
    k['iron'].box((0, 0, -.10), (.25, .30, .18), IRON, bevel=.03)
    slab(k, 'armor', [(-.15, .18), (.15, .18), (.18, -.06), (0, -.20), (-.18, -.06)], (-.29, -.17), WHITE, cut=.03)
    for i in range(4):
        y = .112 - .075 * i
        k['iron'].box((.115, y, .04), (.085, .065, .20), IRON, bevel=.018); k['iron'].box((.015, y, .135), (.23, .065, .08), IRON, bevel=.018)
    k['iron'].tube((-.11, .06, -.06), (-.12, .15, .08), .042, .038, IRON, 6)
    return k


BLADE_FROM, BLADE_LONG, BLADE_ROWS = -.72, 5.3, 12


def sword() -> Kit:
    """One long slender sword. Held at the origin, its handle points up and its blade down; the cutting edge faces +x.
    The scene bends it: a little while both are held as one, more when they are free."""
    k = Kit()
    limb(k, 'iron', [(.62, .058, .058), (-.55, .064, .064)], NAVY2, NAVY2, .5)
    for y in np.linspace(-.44, .50, 7):
        limb(k, 'trim', [(y + .016, .076, .076), (y - .016, .076, .076)], GOLD, GOLD, .5)
    slab(k, 'trim', [(0, .92), (.09, .74), (.07, .60), (-.07, .60), (-.09, .74)], (-.07, .07), GOLD, cut=.02)
    slab(k, 'trim', [(-.16, -.54), (.12, -.54), (.46, -.42), (.30, -.66), (.10, -.76), (-.14, -.76)], (-.09, .09), GOLD, cut=.03)
    rows, edge, along = [], [], np.append(np.linspace(0, .9, BLADE_ROWS - 2), (.96, 1))
    for t in along:
        y, w = BLADE_FROM - BLADE_LONG * t, .135 * min(1, (1 - t) * 9) ** .6 + .004
        rows.append([(.02 + w, y, 0), (.02 + w * .1, y, .050), (.02 - w, y, .032), (.02 - w, y, -.032), (.02 + w * .1, y, -.050)])
        edge.append([(.02 + w + q * .020, y, z * .020) for q, z in ((1, 0), (-.5, .87), (-.5, -.87))])
    loft(k['steel'], rows, [mix(hx('#dcecff'), hx('#5fb4ff'), .35 + .65 * t) for t in along])
    loft(k['edge'], edge, [mix(AQUA, 1, .3)] * len(along))
    return k


def string() -> Kit:
    """The string of light between both blades while they are held as one."""
    k = Kit()
    k['song'].tube((0, -.80, 0), (0, -5.4, 0), .026, .014, mix(SONG, 1, .35), 6, False)
    return k


# ── head ──────────────────────────────────────────────────────────────────────
def horns(k: Kit) -> None:
    """Golden horns: two rise outwards and bend in again like the arms of a lyre, two short ones sweep to the sides."""
    for s in (-1, 1):
        path = np.array([(s * .07, 1.02, .66), (s * .62, 1.42, .50), (s * .74, 1.98, .36), (s * .50, 2.62, .26)])
        ways = [unit(path[min(i + 1, 3)] - path[max(i - 1, 0)]) for i in range(4)]
        rings = [[p + side * w, p + [0, 0, w * .55], p - side * w, p - [0, 0, w * .55]] for p, side, w in ((p, unit(np.cross([0, 0, 1], d)), w) for p, d, w in zip(path, ways, (.062, .078, .060, .004), strict=True))]
        loft(k['trim'], rings, [GOLD] * 4)
        fin(k, 'trim', (s * .10, .98, .66), (s * 1.28, 1.36, .12), .070, .045, GOLD, (0, 0, 1))
    slab(k, 'trim', [(0, 1.30), (.16, 1.10), (.10, .86), (0, .78), (-.10, .86), (-.16, 1.10)], (.45, .74), GOLD, cut=.04)
    k['gem'].ball((0, 1.06, .745), (.070, .115, .045), AQUA, 10, 6)


def face(k: Kit) -> None:
    """Deep brow, two slanting lights, and a faceplate with slits."""
    limb(k, 'iron', [(1.02, .40, .44), (.30, .40, .44), (.06, .26, .30)], IRON2, IRON2)
    slab(k, 'armor', [(0, .74), (.20, .70), (.27, .52), (.19, .22), (.08, .10), (-.08, .10), (-.19, .22), (-.27, .52), (-.20, .70)], (.30, .62), WHITE, lean=(0, -.12), cut=.07, lines=(((.0, .72), (.0, .40)),))
    slab(k, 'trim', [(.10, .24), (.055, .02), (-.055, .02), (-.10, .24)], (.36, .665), GOLD, cut=.03)
    for s in (-1, 1):
        for i in range(2):                                                     # two slanting slits
            k['groove'].tube((s * .055, .46 - .13 * i, .630 - .015 * i), (s * .185, .53 - .13 * i, .612 - .015 * i), .017, .012, IRON2 * .4, 5)
        slab(k, 'navy', (np.array([(.20, .70), (.27, .54), (.20, .26), (.15, .30), (.20, .54)]) * [s, 1])[::s], (.30, .63), NAVY, cut=.015)
        slab(k, 'eye', (np.array([(.045, .775), (.345, .895), (.360, .850), (.300, .760), (.070, .725)]) * [s, 1])[::s], (.40, .555), mix(SONG, 1, .35), lean=(-s * .30, 0), cut=.012, dark=SONG * .02)


def head() -> Kit:
    """Origin at the neck."""
    k = Kit()
    face(k)
    slab(k, 'armor', [(0, .84), (.16, .93), (.40, 1.02), (.47, 1.18), (.34, 1.50), (.14, 1.62), (-.14, 1.62), (-.34, 1.50), (-.47, 1.18), (-.40, 1.02), (-.16, .93)], (-.55, .60), WHITE, lean=(0, -.42), cut=.13)
    limb(k, 'armor', [(1.58, .24, .40, 0, -.10), (1.34, .45, .60, 0, -.08), (.95, .50, .62, 0, -.10), (.45, .44, .50, 0, -.16)], WHITE, GREY)
    slab(k, 'navy', [(.075, 1.20), (.085, 1.62), (.05, 1.88), (-.05, 1.88), (-.085, 1.62), (-.075, 1.20)], (-.62, .50), NAVY, lean=(0, -.70), cut=.03)
    for s in (-1, 1):                                                          # guards along the cheeks, round ear with a blade
        slab(k, 'armor', [(s * .30, .92), (s * .50, 1.02), (s * .56, .62), (s * .42, .16), (s * .27, .06), (s * .29, .40), (s * .40, .72)][::s], (-.10, .47), WHITE, lean=(-s * .55, 0), cut=.05)
        k['iron'].tube((s * .46, .90, -.08), (s * .60, .90, -.08), .21, .17, IRON, 10)
        k['trim'].tube((s * .58, .90, -.08), (s * .64, .90, -.08), .11, .09, GOLD, 10)
        fin(k, 'armor', (s * .56, .92, -.06), (s * .98, 1.96, -.72), .125, .05, WHITE, (s * .9, 0, .5), end=NAVY)
        fin(k, 'armor', (s * .54, .72, -.10), (s * 1.12, 1.28, -.82), .10, .04, WHITE, (s * .9, 0, .5), end=NAVY)
    horns(k)
    limb(k, 'iron', [(.25, .22, .22), (-.35, .28, .28)], IRON2)
    return k


def parts() -> dict[str, Kit]:
    return {'trunk': trunk(), 'hips': hips(), 'head': head(), 'string': string(), 'guard': guard(), 'skirt': skirt(), 'pauldron': pauldron(), 'upper': upper(), 'fore': fore(), 'fist': fist(),
            'thigh': thigh(), 'shin': shin(), 'foot': foot(), 'sword': sword()}
