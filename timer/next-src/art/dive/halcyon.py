"""The Halcyon, the diving vessel of The Dive: a glass and brass bell with kingfisher fins and an air tank, the ship that lowers it, and the divers."""
from __future__ import annotations

import math

import numpy as np
from kit import feather, loft, ribbon, unit
from numpy.typing import ArrayLike
from shapes import Geo, cut, grid_faces, hx, lathe, mix, posed, sweep

BRASS, BRASS2, DARK = hx('#f0b858'), hx('#a8703a'), hx('#2b2440')
TEAL, BLUE, ORANGE = hx('#1fa8b8'), hx('#1d4fa8'), hx('#ff8a3c')
WARM, GLASS, WHITE = hx('#ffd27a'), hx('#dff8ff'), np.ones(3)
TANK_LOW, TANK_HIGH, TANK_WIDE = 1.62, 4.02, .62                               # src/dive/craft.ts knows these too
Parts = dict[str, Geo]


def parts(*names: str) -> Parts:
    return {name: Geo() for name in names}


# ── the vessel ───────────────────────────────────────────────────────────────
def tank(g: Parts) -> None:
    """The cage of the air tank with its ten marks. The air itself is `air`."""
    r, high = TANK_WIDE, TANK_HIGH - TANK_LOW
    for i in range(11):
        g['brass'].torus((0, TANK_LOW + high * i / 10, 0), r + .02, .040 if i % 5 == 0 else .024, BRASS, 24, 5)
    for a in range(6):
        q = a * math.tau / 6 + .5
        g['brass'].tube((math.sin(q) * (r + .06), TANK_LOW, math.cos(q) * (r + .06)), (math.sin(q) * (r + .06), TANK_HIGH, math.cos(q) * (r + .06)), .036, .036, BRASS, 5, caps=False)
    lathe(g['brass'], [(.95, 1.28), (1.0, 1.42), (.80, 1.50), (.74, 1.62), (.60, 1.64)], [BRASS2, BRASS, BRASS, BRASS2, BRASS], 28)
    lathe(g['brass'], [(.60, 4.0), (.78, 4.06), (.80, 4.18), (.52, 4.30), (.36, 4.62), (.16, 4.74), (.10, 4.95), (.001, 4.97)], [BRASS2, BRASS, BRASS, BRASS2, BRASS, BRASS2, BRASS, BRASS], 28)
    g['brass'].torus((0, 5.10, 0), .17, .045, BRASS, 16, 6, 1, (math.pi / 2, 0))
    for a in range(6):                                                         # little crown on the cap
        q = a * math.tau / 6
        g['brass'].tube((math.sin(q) * .74, 4.15, math.cos(q) * .74), (math.sin(q) * .86, 4.52, math.cos(q) * .86), .05, .006, BRASS, 5)


def air() -> Geo:
    """What fills the tank, from top to bottom. The height is told apart in dive/scene/craft.ts."""
    r, rows = TANK_WIDE * .86, np.linspace(TANK_LOW, TANK_HIGH, 9)
    return lathe(Geo(), [(r, y) for y in rows], WHITE, 24)


def glass() -> Geo:
    """The panes: the tank and the dome over the window."""
    g = lathe(Geo(), [(TANK_WIDE, TANK_LOW), (TANK_WIDE, TANK_HIGH)], GLASS, 28)
    return g.merge(Geo().ball((0, 0, 0), (.90, .90, .34), GLASS, 28, 14), (0, 0, 1.12))


def bell(g: Parts) -> None:
    """Round hull with a great window towards the viewer, ribs, lamps and a keel."""
    R = 1.42
    paint = lambda u: np.where((u[:, 1] > .25)[:, None], TEAL, np.where((u[:, 1] > .05)[:, None], mix(TEAL, WHITE, .75), BLUE))
    g['enamel'].ball((0, 0, 0), R, TEAL, 44, 30, paint)
    g['enamel'].v[-1][:, 2] = np.minimum(g['enamel'].v[-1][:, 2], .98)         # flat where the window sits
    for y in (.25, .05):
        r = R * math.sqrt(1 - y * y) + .01
        q = np.linspace(.80, math.tau - .80, cut(34, 16))                      # open towards the window
        sweep(g['brass'], np.stack([np.sin(q) * r, 0 * q + y * R, np.cos(q) * r], -1), np.full(len(q), .035), BRASS, 1, 6)
    for a in range(8):                                                         # ribs from pole to pole, none in front of the window
        q = .72 + a * (math.tau - 1.44) / 7
        t = np.linspace(.32, math.pi - .25, cut(14, 8))
        sweep(g['brass'], np.stack([np.sin(q) * np.sin(t) * (R + .03), np.cos(t) * (R + .03), np.cos(q) * np.sin(t) * (R + .03)], -1), .045 + .02 * np.sin(t), BRASS, 1, 6)
    z = 1.02                                                                   # the window and the pilot inside
    lathe_z(g['brass'], [(1.02, z - .12), (1.12, z), (1.12, z + .14), (.96, z + .22), (.88, z + .16)], BRASS, 36)
    lathe_z(g['warm'], [(.90, z + .02), (.001, z + .02)], WARM, 28)
    for a in range(12):
        q = a * math.tau / 12
        g['brass'].ball((math.sin(q) * 1.05, math.cos(q) * 1.05, z + .19), .055, BRASS2, 7, 5)
    pilot(g['suit'], z)
    lathe(g['brass'], [(.02, -2.42), (.26, -2.02), (.20, -1.92), (.30, -1.62), (.56, -1.52), (.72, -1.26), (1.0, -1.16), (.95, -1.02)], [BRASS, BRASS, BRASS, BRASS2, BRASS, BRASS2, BRASS, BRASS2], 24)
    lathe(g['glow'], [(.24, -1.72), (.36, -1.70), (.44, -1.60), (.40, -1.55)], WARM, 20)


def lathe_z(g: Geo, profile: list, color: ArrayLike, seg: int) -> None:
    """Turned shape that faces the viewer."""
    one = lathe(Geo(), profile, color, seg)
    one.v = [np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1) for v in one.v]
    one.face([0, 0, 1])
    g.merge(one)


def pilot(g: Geo, z: float) -> None:
    """The captain of the bell in the window: cap, collar and one hand at the lever."""
    coat, skin, cap = hx('#23306e'), hx('#e8a878'), hx('#fff4dc')
    g.ball((0, -.62, z + .10), (.52, .44, .10), coat, 18, 10)
    sweep(g, [(-.20, -.24, z + .17), (0, -.40, z + .20), (.20, -.24, z + .17)], (.05, .06, .05), ORANGE, 4, 6)
    g.ball((0, -.02, z + .12), (.20, .25, .10), skin, 16, 10)
    g.ball((0, -.13, z + .15), (.155, .12, .08), hx('#5a3626'), 14, 8)                                    # beard
    g.ball((0, .24, z + .12), (.30, .12, .11), cap, 16, 8).ball((0, .14, z + .19), (.23, .045, .07), coat, 14, 7)
    for s in (-1, 1):
        g.ball((s * .075, .015, z + .215), (.022, .032, .012), DARK, 7, 5)
    sweep(g, [(.38, -.46, z + .16), (.60, -.30, z + .20), (.56, .02, z + .20)], (.10, .085, .06), coat, 4, 8)
    g.ball((.56, .06, z + .20), (.07, .07, .05), skin, 9, 6)


def fins(g: Parts) -> None:
    """Kingfisher wings at the sides and two arms with lamps."""
    for s in (-1, 1):
        for k in range(6):
            a = .95 - .36 * k
            root = np.array([s * 1.30, .28 - .10 * k, -.10])
            feather(g['wing'], root, root + np.array([s * math.cos(a), math.sin(a), -.45]) * (1.55 - .10 * k), .23, (0, .3, 1), BLUE if k % 2 else TEAL, ORANGE if k > 3 else hx('#7fe8ff'), (.55, .72), 11, 6)
        g['brass'].ball((s * 1.36, .02, -.05), (.20, .36, .26), BRASS, 14, 9)
        arm = [(s * 1.10, -.70, .75), (s * 1.62, -.95, 1.10), (s * 1.62, -1.32, 1.42)]
        sweep(g['brass'], arm, (.075, .065, .075), BRASS2, 5, 7)
        shade = lathe(Geo(), [(.24, -.10), (.28, -.12), (.17, .05), (.13, .24), (.06, .30)], BRASS, 14)
        light = Geo().ball((0, -.06, 0), (.20, .12, .20), hx('#fff3c4'), 12, 8)
        turn = dict(at=arm[-1], pitch=-.55, roll=s * .22)
        g['brass'].merge(posed(shade, **turn)); g['glow'].merge(posed(light, **turn))


def vessel() -> Parts:
    """About 7 high and 5 wide, middle of the bell at the origin."""
    g = parts('brass', 'enamel', 'warm', 'suit', 'glow', 'wing')
    tank(g); bell(g); fins(g)
    return g


def link() -> Geo:
    """One link of the chain, standing."""
    g = Geo().torus((0, 0, 0), .13, .036, BRASS, 10, 5, 1, (math.pi / 2, 0))
    g.v = [v * [.78, 1.18, 1] for v in g.v]
    return g


# ── the ship ─────────────────────────────────────────────────────────────────
def ship() -> Parts:
    """The mother ship, bow towards -x, about 5 long. Water line at 0."""
    g = parts('enamel', 'wood', 'brass', 'glow', 'sail')
    loft(g['enamel'], [(-2.35, .62, .06, .16, .40), (-1.8, .42, .46, .10, .62), (-.8, .28, .66, .06, .70), (.4, .26, .68, .06, .70), (1.4, .44, .60, .10, .72), (1.95, .74, .46, .12, .70)], BLUE, 2.6, 24, 5,
         lambda px, py, z: np.where((py > -.25)[:, None], mix(TEAL, WHITE, .1), BLUE))
    wood, trim, brown = g['wood'], g['brass'], hx('#7a4a38')
    for s in (-1, 1):
        sweep(trim, [(s * .06, .80, -2.38), (s * .47, .54, -1.8), (s * .68, .36, -.8), (s * .70, .34, .4), (s * .62, .56, 1.4), (s * .47, .88, 1.95)], np.full(6, .05), BRASS, 5, 6)
    sweep(trim, [(0, .68, -2.3), (0, 1.02, -2.7), (0, 1.02, -3.05)], (.09, .07, .01), BRASS, 5, 7)
    wood.box((0, .88, 1.62), (.80, .42, .60), brown, bevel=.05)
    for z, h in ((-.95, 3.0), (.55, 3.5)):
        wood.tube((0, .2, z), (0, h, z), .065, .035, brown, 7); trim.ball((0, h + .05, z), .07, BRASS, 8, 6)
        for y0, y1, w in ((.75, h * .60, 1.02), (h * .63, h * .90, .74)):
            sail(g['sail'], z, y0, y1, w)
            wood.tube((-w * 1.05, y1, z), (w * 1.05, y1, z), .035, .035, brown, 6)
    trim.tube((0, 1.0, 1.9), (0, 1.3, 1.98), .03, .03, BRASS, 5)
    g['glow'].ball((0, 1.42, 1.98), (.12, .16, .12), WARM, 10, 7)
    return {name: posed(part, yaw=-math.pi / 2 + .42) for name, part in g.items()}


def sail(g: Geo, z: float, low: float, high: float, wide: float) -> None:
    """Square sail filled by the wind, with a broad stripe. Spare channel: how far it can swell."""
    x, t = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(0, 1, 7))
    full = (1 - x ** 2) ** .8 * np.sin(math.pi * np.clip(t * .85 + .12, 0, 1))
    v = np.stack([x * wide * (1 - .10 * t), low + (high - low) * t - .06 * (1 - x ** 2) * (1 - t), z - .42 * full], -1)
    c = np.where((np.abs(x) < .21)[..., None], ORANGE, hx('#fff4dc'))
    g.add(v.reshape(-1, 3), grid_faces(7, 11), np.concatenate([c, full[..., None]], -1).reshape(-1, 4), True)


# ── divers ───────────────────────────────────────────────────────────────────
POSES = {  # chest, hip, feet, hands; about 2 long. Facing +z
    'swim': dict(chest=(0, 1.0, .25), hip=(0, .80, -.38), feet=((-.13, .95, -1.30), (.15, .52, -1.26)), hands=((-.42, .92, .92), (.40, .72, .55)), nod=-.35),
    'reach': dict(chest=(0, 1.1, .12), hip=(0, .66, -.22), feet=((-.16, .10, -.92), (.18, -.16, -.55)), hands=((-.20, 1.42, .86), (.44, .84, .44)), nod=-.10),
    'cheer': dict(chest=(0, 1.1, 0), hip=(0, .60, .0), feet=((-.17, -.22, .04), (.17, -.22, .0)), hands=((-.48, 1.80, .10), (.48, 1.78, .12)), nod=-.15)}
SUIT, SUIT2, CLOTH = hx('#2f3f86'), hx('#1a2352'), hx('#f4ecd8')
SASH = WHITE                                    # dyed per diver in dive/scene/company.ts


def diver(pose: str) -> tuple[Parts, np.ndarray, np.ndarray]:
    """Slim deep-sea diver: round glass helmet with a fin crest, long flippers, a streaming sash and a lantern staff. Returns also the hip and the way up from it."""
    p, g = POSES[pose], parts('suit', 'brass', 'enamel', 'glow', 'sash', 'visor')
    s_, b = g['suit'], g['brass']
    chest, hip = np.array(p['chest'], float), np.array(p['hip'], float)
    axis = unit(chest - hip)
    lean = (math.atan2(axis[2], axis[1]), 0)
    sweep(s_, [hip - axis * .06, hip + axis * .16, chest - axis * .05, chest + axis * .12, chest + axis * .20], (.17, .15, .21, .17, .10), SUIT, 5, 14, lambda t, n: np.where((np.abs(n[:, 0]) < .30)[:, None], CLOTH if t > .3 else SUIT2, SUIT))
    b.torus(hip + axis * .08, .165, .035, BRASS2, 16, 5, 1, lean).torus(chest + axis * .20, .150, .045, BRASS, 16, 5, 1, lean)
    for s, foot, hand in zip((-1, 1), p['feet'], p['hands']):
        limbs(g, s, np.array(foot, float), np.array(hand, float), chest, hip, axis)
    helmet(g, chest + axis * .43, p['nod'])
    for s in (-1, 1):
        line = [chest + axis * .16 + [s * .06, 0, -.16]] + [chest + axis * .16 + np.array([s * (.08 + .05 * i), .05 * math.sin(i * 1.9 + s), -.16]) - axis * (.42 * i) + [0, .16 * i, -.10 * i] for i in (1, 2, 3)]
        ribbon(g['sash'], line, (.05, .075, .07, .015), (.2, 1, .1), SASH * .85, SASH)
    hold = np.array(p['hands'][0], float)
    b.tube(hold - [0, .75, -.05], hold + [0, .72, .10], .026, .026, BRASS, 5)
    g['glow'].ball(hold + [0, .90, .12], (.13, .17, .13), hx('#a8f6ff'), 12, 9)
    b.torus(hold + [0, .76, .10], .10, .025, BRASS, 10, 4).torus(hold + [0, 1.05, .13], .07, .020, BRASS, 10, 4)
    return g, hip, axis


def limbs(g: Parts, s: int, foot: np.ndarray, hand: np.ndarray, chest: np.ndarray, hip: np.ndarray, axis: np.ndarray) -> None:
    suit, brass = g['suit'], g['brass']
    top = hip + [s * .10, 0, 0]
    knee = (top + foot) / 2 + unit(np.cross([1, 0, 0], foot - top)) * -.10
    sweep(suit, [top, knee, foot], (.115, .090, .065), SUIT2, 5, 9); brass.torus(knee, .092, .022, BRASS, 10, 4)
    out = unit(foot - knee)
    feather(g['enamel'], foot - out * .05, foot + out * .72 + [s * .08, 0, 0], .19, np.cross(out, [1, 0, 0]), TEAL, ORANGE, None, 8, 6)
    shoulder = chest + axis * .08 + [s * .20, 0, 0]
    elbow = (shoulder + hand) / 2 + np.array([s * .13, -.12, -.06])
    sweep(suit, [shoulder, elbow, hand], (.090, .072, .058), SUIT, 5, 9)
    brass.ball(shoulder + [s * .03, .03, 0], (.115, .095, .115), BRASS, 10, 7).torus(hand - unit(hand - elbow) * .08, .070, .022, BRASS, 10, 4)
    suit.ball(hand, .070, SUIT2, 8, 6)


def helmet(g: Parts, at: np.ndarray, nod: float) -> None:
    h = parts('brass', 'visor', 'enamel', 'sash')
    h['brass'].ball((0, 0, 0), .245, BRASS, 20, 13)
    h['visor'].ball((0, .01, .075), (.185, .175, .195), hx('#bff4ff'), 16, 11)
    h['brass'].torus((0, .01, .10), .205, .030, BRASS2, 18, 5, 1, (math.pi / 2, 0))
    for k in range(5):
        feather(h['enamel'], (0, .18 - .05 * k, -.06 - .05 * k), (0, .52 - .12 * k, -.42 - .06 * k), .07, (1, 0, 0), ORANGE, WHITE, None, 6, 5)
    for name, part in h.items():
        g[name].merge(posed(part, at, pitch=nod))
