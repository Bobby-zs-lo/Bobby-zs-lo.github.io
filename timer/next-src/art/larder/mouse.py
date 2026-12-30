"""One mouse in parts, for Barley and the nine little ones: original characters of The Larder. Front is +z, a mouse is about 2.8 high.

Fur and cloth are painted with shares instead of colours, so that one model serves everybody: red is the first
colour of a mouse (coat, scarf), green the second (belly, stripes), blue the third (pink skin, yellow patches)."""
from __future__ import annotations

import math

import numpy as np
from bake import soften
from shapes import Geo, grid_faces, hx, lathe, mix, posed, sweep

ONE, TWO, THREE = np.array([1., 0, 0]), np.array([0, 1., 0]), np.array([0, 0, 1.])
NOSE, EYE, WHITE = hx('#ee7f86'), hx('#1c1420'), hx('#ffffff')
CUP, STALK = hx('#8a5a34'), hx('#5c3b26')
HEAD = (0, -1.6, 0)                         # parts of the head are drawn around its middle
VOXEL, ROUNDS = .06, 4


def skull() -> dict:
    """Head with cheeks and ears."""
    g, ears = Geo(), Geo()
    g.ball((0, 1.62, .08), (.80, .68, .70), ONE, 44, 32, lambda u: mix(ONE, TWO, np.clip((u[:, 2] * 1.0 - u[:, 1] * 1.9 - .74) * 9, 0, 1)[:, None]))
    g.ball((0, 1.45, .62), (.33, .25, .34), TWO, 26, 20)
    for s in (-1, 1):
        g.ball((s * .37, 1.42, .42), (.33, .29, .30), TWO, 26, 20)
        g.ball((s * .70, 2.22, -.06), (.50, .52, .13), ONE, 32, 22, tilt=(0, -s * .22))
        ears.ball((s * .70, 2.21, .035), (.37, .39, .075), THREE, 16, 10, tilt=(0, -s * .22))
    return {'fur': posed_mesh(soften(g, .05, 2600, ROUNDS)), 'skin': posed(ears, HEAD)}


def posed_mesh(mesh: tuple) -> tuple:
    return (mesh[0] + np.array(HEAD), *mesh[1:])


def face() -> dict:
    """Nose, whiskers, blush and teeth."""
    shiny, soft = Geo(), Geo()
    shiny.ball((0, 1.565, .965), (.105, .08, .075), NOSE, 14, 10)
    for s in (-1, 1):
        soft.ball((s * .56, 1.47, .60), (.13, .085, .06), hx('#f2907c'), 12, 8)
        for k in range(3):
            soft.tube((s * .26, 1.47 - .05 * k, .84), (s * (.92 - .05 * k), 1.58 - .13 * k, .74), .011, .005, hx('#fff6e8'), 4)
    soft.box((0, 1.355, .915), (.11, .10, .03), WHITE, bevel=.012)
    return {'gloss': posed(shiny, HEAD), 'cloth': posed(soft, HEAD)}


def eyes(kind: str) -> dict:
    """open, happy or shut."""
    dark, light = Geo(), Geo()
    for s in (-1, 1):
        x, y, z = s * .34, 1.72, .70
        if kind == 'open':
            dark.ball((x, y, z), (.135, .175, .095), EYE, 20, 14)
            light.ball((x - .045, y + .07, z + .083), .042, WHITE, 8, 6); light.ball((x + .05, y - .06, z + .085), .020, WHITE, 6, 5)
        else:
            up = 1 if kind == 'happy' else -1
            sweep(dark, [(x - .15, y - .05 * up, z + .02), (x, y + .085 * up, z + .085), (x + .15, y - .05 * up, z)], (.024, .036, .024), EYE, 6, 7)
    return {'gloss': posed(dark, HEAD), 'light': posed(light, HEAD)}


def mouth(kind: str) -> dict:
    g = Geo()
    if kind == 'open':
        g.ball((0, 1.31, .84), (.13, .14, .07), hx('#8e2f3c'), 16, 12, tilt=(.25, 0)); g.ball((0, 1.265, .885), (.08, .055, .04), hx('#f58f92'), 10, 7)
    else:
        for s in (-1, 1):
            sweep(g, [(0, 1.435, .955), (s * .075, 1.375, .935), (s * .16, 1.385, .90), (s * .225, 1.455, .855)], (.018, .021, .020, .010), hx('#6b3a30'), 4, 6)
    return {'cloth': posed(g, HEAD)}


def torso() -> dict:
    g = Geo()
    belly = lambda u: mix(ONE, TWO, np.clip((u[:, 2] - .42) * 4, 0, 1)[:, None])
    g.ball((0, .62, 0), (.62, .66, .55), ONE, 40, 30, belly)
    g.ball((0, 1.05, .02), (.44, .40, .40), ONE, 30, 22, belly)
    for s in (-1, 1):
        g.ball((s * .34, .30, .12), (.27, .27, .32), ONE, 24, 18)
        g.ball((s * .37, 1.08, .06), (.20, .18, .18), ONE, 16, 12)
    return {'fur': soften(g, .05, 2200, ROUNDS)}


def arm(kind: str) -> dict:
    """upper or fore, one long, from its joint at the origin along +y; round at both ends."""
    a, b = (.165, .145) if kind == 'upper' else (.145, .115)
    return {'fur': lathe(Geo(), [(.01, -.26), (a * .62, -.20), (a * .95, -.06), (a, .10), (b, .92), (b * .92, 1.08), (b * .6, 1.19), (.01, 1.24)], ONE, 14)}


def hand() -> dict:
    return {'skin': Geo().ball((0, 0, 0), (.125, .12, .125), THREE, 12, 9)}


def foot() -> dict:
    g = Geo().ball((0, 0, 0), (.17, .10, .30), THREE, 16, 10)
    for x in (-.09, 0, .09):
        g.ball((x, .01, .27 - .03 * (x != 0)), (.052, .05, .055), THREE, 8, 6)
    return {'skin': g}


def tail() -> dict:
    """Begins at the origin."""
    line = np.array([(0, .30, -.42), (.30, .10, -.95), (.95, .16, -1.05), (1.35, .62, -.85), (1.22, 1.02, -.70), (1.46, 1.26, -.62)]) - [0, .30, -.42]
    return {'skin': sweep(Geo(), line, (.085, .075, .065, .055, .045, .03), THREE, 5, 7)}


def scarf() -> dict:
    ring, g = np.linspace(0, math.tau, 13), Geo()
    stripe = lambda t, n: np.tile(ONE if int(t * 16) % 4 else ONE * .3 + TWO * .7, (len(n), 1))
    sweep(g, [(math.sin(a) * .47, 1.13 - .05 * math.cos(a), .06 + math.cos(a) * .43) for a in ring], [.135] * 13, ONE, 3, 9, stripe)
    sweep(g, [(.20, 1.08, .50), (.30, .86, .62), (.34, .58, .66), (.40, .34, .68)], (.09, .125, .14, .13), ONE, 7, 9, stripe)
    return {'cloth': g}


def night_cap() -> dict:
    """Its brim is the origin, so that it can grow."""
    g = Geo()
    stripe = lambda t, n: np.tile(ONE * .25 + TWO * .75 if int(t * 7) % 2 else ONE, (len(n), 1))
    sweep(g, [(0, 1.98, -.04), (.10, 2.40, -.08), (.42, 2.66, -.10), (.86, 2.46, -.02), (1.02, 2.10, .06)], (.62, .50, .30, .17, .07), ONE, 7, 14, stripe)
    g.torus((0, 2.02, -.02), .60, .12, TWO, 22, 8, tilt=(-.10, 0))
    g.ball((1.05, 1.98, .08), .17, TWO, 12, 9, lumps=.3)
    return {'cloth': posed(g, (0, -1.98, 0))}


def cup_hat() -> dict:
    """An acorn cup worn like a beret."""
    def scales(u: np.ndarray) -> np.ndarray:
        a, h = np.arctan2(u[:, 0], u[:, 2]), np.arccos(np.clip(u[:, 1], -1, 1))
        return mix(CUP, hx('#c08a52'), (np.clip(np.cos(a * 9 + np.floor(h * 6) * math.pi) * np.sin(h * 19), 0, 1))[:, None])
    g = Geo()
    g.ball((.16, 2.24, .05), (.52, .26, .50), CUP, 40, 24, scales, tilt=(-.10, -.22))
    g.torus((.14, 2.17, .05), .47, .075, hx('#a8743f'), 26, 8, tilt=(-.10, -.22))
    sweep(g, [(.20, 2.45, .05), (.24, 2.62, .04), (.36, 2.74, .02)], (.05, .045, .06), STALK, 4, 8)
    return {'wood': posed(g, HEAD)}


# ── the bed ─────────────────────────────────────────────────────────────────
def quilt(colours: tuple = (ONE, ONE * .38 + TWO * .62, THREE, TWO)) -> dict:
    """Patchwork over a sleeping body: feet to the right. The foot of the bed is the origin, so that it can be drawn up."""
    n, m, wide, deep = 43, 25, 1.42, .86
    u, v = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij')
    round_ = np.clip(1 - np.maximum(np.abs(u) ** 5, np.abs(v) ** 4), 0, 1) ** .45
    hump = .44 + .34 * np.exp(-((v / .62) ** 2)) * (1 - .35 * u)
    cell_u, cell_v = (u + 1) * 3.5, (v + 1) * 2.0
    puff = np.abs(np.sin(cell_u * math.pi) * np.sin(cell_v * math.pi)) ** .35
    pts = np.stack([(u - 1) * wide, hump * round_ + .07 * puff * round_, v * deep], -1).reshape(-1, 3)
    # Each patch has points of its own, so that its colour ends at the seam.
    middle = lambda k, count, cells_: int(min(cells_ - 1, (k + .5) / (count - 1) * cells_))
    def colour(i: int, j: int) -> np.ndarray:
        a, b = middle(i, n, 7), middle(j, m, 4)
        return colours[2] if (a * 2 + b) % 5 == 0 else colours[0] if (a + b) % 2 else colours[1]
    g = Geo()
    for tint in range(3):
        mine = [f for f in grid_faces(n, m) if colour(*divmod(f[0], m)) is colours[tint]]
        g.add(pts, mine, colours[tint], True).face((0, 1, .2))
    return {'cloth': g}


def mattress() -> dict:
    g = Geo()
    g.ball((.1, .36, 0), (2.05, .20, .92), hx('#fff6e6'), 26, 10)
    g.ball((-1.32, .62, .02), (.72, .27, .80), hx('#fffaf0'), 22, 12)
    return {'cloth': g}


PARTS = {'skull': skull, 'face': face, 'eyes-open': lambda: eyes('open'), 'eyes-happy': lambda: eyes('happy'), 'eyes-shut': lambda: eyes('shut'), 'mouth-smile': lambda: mouth('smile'), 'mouth-open': lambda: mouth('open'),
         'torso': torso, 'upper': lambda: arm('upper'), 'fore': lambda: arm('fore'), 'hand': hand, 'foot': foot, 'tail': tail, 'scarf': scarf, 'cap': night_cap, 'cup': cup_hat}
