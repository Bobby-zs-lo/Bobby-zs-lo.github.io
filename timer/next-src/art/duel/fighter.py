"""The fighter, an original character: ivory coat, crimson scarf, midnight hair and a long sword of light. One unit tall, front is +z.
Every function gives one part, drawn around the joint it hangs on (src/duel/fighter.ts). Coat tails and scarf are cloth of the scene."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, basis, column, grid, hoop, mirrored, plate, spike, unit
from geo import hx, mix, noise2
from shapes import cut, spline, sweep

IVORY, IVORY2, NIGHT, NIGHT2 = hx('#fbf6ff'), hx('#a9a3d0'), hx('#2b2a52'), hx('#12112c')
SCARF, SCARF2, SKIN, HAIR, HAIR2, BLUE = hx('#e0203c'), hx('#7a0a2c'), hx('#f2c09c'), hx('#141638'), hx('#4a7ad8'), hx('#2a4a9a')
ICE, WHITE = hx('#4fd8ff'), np.ones(3)


def torso() -> Kit:
    """Coat from the hips to the collar, open at the front over a dark shirt. Origin at the hips."""
    k = Kit()
    rings = [(.318, .040, .036, 0, .002), (.292, .092, .052, 0, 0), (.24, .108, .068, 0, .004), (.16, .092, .064, 0, .004), (.07, .074, .054, 0, .002), (.0, .086, .060, 0, 0), (-.05, .100, .070, 0, 0)]

    def paint(v: np.ndarray) -> np.ndarray:
        a = np.abs(np.arctan2(v[:, 0], v[:, 2]))
        open_ = .22 + .9 * np.clip(v[:, 1] - .10, 0, 1)
        c = mix(IVORY2, IVORY, np.clip(.45 + v[:, 1] * 2.2, 0, 1)[:, None])
        c = np.where(((a > open_) & (a < open_ + .16))[:, None], BLUE, c)
        return np.where(((a < open_) | (v[:, 1] < .035))[:, None], NIGHT2, c)
    column(k['cloth'], rings, IVORY, 2.2, 72, 5, paint=paint)
    line = spline(rings, 10)
    for s in (-1, 1):                                                          # gold edge of the coat, and its collar
        y = np.linspace(.060, .285, 9)
        rx, rz = np.interp(y, line[::-1, 0], line[::-1, 1]), np.interp(y, line[::-1, 0], line[::-1, 2])
        a = s * (.22 + .9 * np.clip(y - .10, 0, 1))
        sweep(k['gold'], np.stack([np.sin(a) * rx * 1.01, y, np.cos(a) * rz * 1.03 + .003], -1), np.full(9, .0052), GOLD, 1, 5)
        plate(k, lambda u, v, s=s: (s * (.030 + .052 * v) + .022 * u, .300 + .055 * (1 - v) + .012 * u * s, -.030 + .070 * v + .004 * u), (BLUE, IVORY), .0045, .006, 'cloth', n=7)
    hoop(k['dark'], .055, .080, .058, .013, NIGHT2)
    k['gold'].box((0, .055, .064), (.040, .034, .014), GOLD, bevel=.004)
    for z in (1, -.86):
        sweep(k['dark'], [(-.095, .27, .035 * z), (-.03, .19, .078 * z), (.045, .10, .070 * z), (.082, .055, .03 * z)], (.0085,) * 4, NIGHT2, 4, 6)
    a = np.linspace(-2.4, .9, 14)                                              # sign on the back: a crescent cut by a blade
    sweep(k['gold'], np.stack([np.cos(a) * .042, .205 + np.sin(a) * .042, np.full(14, -.066)], -1), .001 + .009 * np.sin(np.linspace(0, math.pi, 14)), GOLD, 1, 5)
    spike(k['gold'], (.045, .135, -.066), (-.045, .275, -.062), .007, GOLD, seg=5)
    return k


def eyes(k: Kit) -> None:
    """Large anime eyes; the iris has light of its own."""
    for s in (-1, 1):
        e = Kit()
        e['white'].ball((0, 0, 0), (.0165, .0130, .0042), hx('#dfe6ff'), 14, 8)
        e['iris'].ball((-s * .0015, -.0005, .0026), (.0104, .0126, .0030), mix(hx('#1a7ac8'), ICE, .7), 12, 8)
        e['dark'].ball((-s * .0015, .0005, .0049), (.0040, .0064, .0014), NIGHT2, 8, 5)
        e['white'].ball((-s * .0050, .0058, .0056), (.0026, .0032, .0010), WHITE, 6, 4)
        sweep(e['dark'], [(-s * .0165, .0035, .003), (-s * .006, .0108, .0056), (s * .010, .0122, .004), (s * .0225, .0062, -.003)], (.0014, .0040, .0046, .0008), NIGHT2, 3, 5)
        sweep(e['hair'], [(-s * .0195, .0130, .005), (-s * .004, .0215, .0056), (s * .019, .0275, -.003)], (.0032, .0038, .0008), HAIR, 3, 5)
        k.put(e, (s * .0315, .112, .0668), basis((0, 1, .10), (s * .42, 0, 1)))


def scarf(k: Kit) -> None:
    """Wound around neck and mouth."""
    b, t = np.meshgrid(np.linspace(0, math.tau, cut(40, 14)), np.linspace(0, 1, cut(19, 9)))
    wave = t * 3.1 + .30 * np.sin(b + .6) + .16 * np.sin(b * 2 + 2) + .5 * (noise2(b * 1.2, t * 2, 5) - .5)
    fold = np.abs(np.sin(wave * math.pi)) ** .55
    r = (.050 + .034 * np.sin(np.clip(t * 1.12, 0, 1) * math.pi) ** .6) * (.80 + .24 * fold)
    p = np.stack([np.sin(b) * r, .072 - .118 * t + .012 * np.cos(b) * (1 - t) - .010 * np.cos(b) * t, np.cos(b) * r * 1.06 + .010 * (1 - t)], -1)
    grid(k['cloth'], p, mix(SCARF2 * .7, SCARF, np.clip(fold * 1.15 - .05, 0, 1)[..., None]))


def hair(k: Kit, locks: int) -> None:
    """Wild locks that stand back, as if there were always wind."""
    rng = np.random.default_rng(8)
    k['hair'].ball((0, .150, -.010), (.0715, .0690, .0770), HAIR, 20, 12)
    for _ in range(locks):
        b, wind = rng.uniform(-2.7, 2.7), np.array([0, .12, -.42])
        h = rng.uniform(.0, 1.0 + .42 * (abs(b) < 1.5))
        d = np.array([math.sin(b + math.pi) * math.sin(h * 1.75), math.cos(h * 1.75), math.cos(b + math.pi) * math.sin(h * 1.75)])
        root = d * [.062, .062, .066] + [0, .150, -.010]
        way = unit(d * .80 + np.array([0, .25 - .85 * h, -.30]) + wind + rng.normal(0, .13, 3))
        spike(k['hair'], root - d * .012, root + way * rng.uniform(.080, .160) * (1.1 - .25 * h), rng.uniform(.021, .032), HAIR, mix(HAIR, HAIR2, .15 + .75 * rng.random()), np.array([0, .014, 0]) + d * .012, 4, 1)
    for x, drop, lean in ((-.054, .085, -.012), (-.036, .098, .010), (-.018, .088, -.004), (.000, .108, .016), (.020, .086, .004), (.038, .100, .014), (.056, .092, .008), (-.066, .130, -.006), (.068, .134, .006), (-.027, .070, -.010), (.030, .074, .012)):
        root = np.array([x * .72, .205 - abs(x) * .35, .034 - abs(x) * .40])
        spike(k['hair'], root, root + np.array([x * .42 + lean, -drop, .052 - abs(x) * .24]), .0205, HAIR, mix(HAIR, HAIR2, .45), (x * .12, .012, .022), 5, 2)


def head(locks: int) -> Kit:
    """Origin at the neck."""
    k = Kit()
    column(k['skin'], [(.205, .018, .018, 0, -.004), (.188, .052, .058, 0, -.004), (.140, .0675, .0745, 0, 0), (.095, .0650, .0715, 0, .002), (.062, .0510, .0580, 0, .012), (.040, .0290, .0330, 0, .028), (.030, .0080, .0100, 0, .040)], SKIN, 2.1, 28, 4)
    column(k['skin'], [(.06, .028, .028), (0, .030, .030), (-.04, .036, .036)], SKIN * .82, 2, 14, 2)
    sweep(k['skin'], [(0, .110, .072), (0, .092, .0815), (0, .086, .073)], (.0035, .0048, .003), SKIN, 3, 6)
    for s in (-1, 1):
        k['skin'].ball((s * .068, .098, -.004), (.007, .018, .012), SKIN * .92, 8, 5)
    eyes(k)
    scarf(k)
    hair(k, locks)
    return k


def upper() -> Kit:
    k = Kit()
    column(k['cloth'], [(.012, .036, .036), (-.05, .042, .042), (-.12, .036, .038), (-.165, .031, .032)], IVORY, 2, 16, 3, IVORY2)
    return k


def fore() -> Kit:
    k = Kit()
    column(k['cloth'], [(.012, .032, .032), (-.03, .034, .034), (-.055, .036, .036)], IVORY, 2, 16, 2, IVORY2)
    column(k['dark'], [(-.045, .029, .029), (-.10, .025, .025), (-.150, .020, .020)], NIGHT, 2, 14, 2)
    plate(k, lambda u, v: (.030 * np.sin(u * 1.5) * (1 - .25 * v), .004 - .135 * v + .020 * np.abs(u), .0305 * np.cos(u * 1.5) * (1 - .25 * v) + .006), (IVORY2, IVORY), .0032, .004, 'shell', n=9)
    for y, r in ((-.052, .0375), (-.145, .0235)):
        hoop(k['gold'], y, r, r, .0045)
    return k


def hand() -> Kit:
    """A fist around something that points up."""
    k = Kit()
    k['dark'].ball((0, 0, 0), (.0215, .024, .024), NIGHT, 10, 7)
    for i in range(4):
        y = -.019 + .0125 * i
        sweep(k['dark'], [(.014, y, .010), (.012, y, .024), (-.008, y, .026), (-.018, y, .012)], (.0070, .0078, .0074, .0060), NIGHT, 2, 5)
    return k


def guard() -> Kit:
    """Three layered plates on the left shoulder."""
    k = Kit()
    for i in range(3):
        plate(k, lambda u, v, i=i: ((.050 + .007 * i) * (1 - .12 * u * u) * np.sin(.15 + 1.45 * v) + .004, (.050 + .007 * i) * (1 - .12 * u * u) * np.cos(.15 + 1.45 * v) - .034 * i - .010 * (1 - np.abs(u)) * v, .054 * u * (1 - .18 * v)), (hx('#8f87c0'), IVORY), .0040, .005, 'shell', n=9)
    return k


def thigh() -> Kit:
    k = Kit()
    column(k['dark'], [(.03, .058, .060), (-.06, .058, .060), (-.16, .047, .049), (-.25, .040, .042)], NIGHT, 2.1, 18, 3, NIGHT2)
    return k


def shin() -> Kit:
    k = Kit()
    column(k['dark'], [(.01, .040, .042), (-.07, .043, .046, 0, -.006), (-.16, .033, .035), (-.235, .028, .030)], NIGHT2, 2.1, 18, 3)
    plate(k, lambda u, v: (.040 * np.sin(u * 1.35) * (1 - .30 * v), .050 - .24 * v - .02 * np.abs(u) * (1 - v), .0445 * np.cos(u * 1.35) * (1 - .30 * v) + .008 + .012 * np.clip(1 - np.abs(u) * 3, 0, 1)), (IVORY2, IVORY), .0040, .005, 'shell', n=11)
    hoop(k['gold'], -.055, .047, .050, .0045)
    return k


def foot() -> Kit:
    k = Kit()
    column(k['dark'], [(.020, .028, .030), (-.02, .031, .040, 0, .006), (-.048, .032, .046, 0, .012)], NIGHT2, 2.2, 14, 2)
    sweep(k['dark'], [(0, -.018, -.022), (0, -.020, .030), (0, -.030, .075), (0, -.037, .108)], (.030, .032, .026, .010), NIGHT2, 3, 10)
    sweep(k['gold'], [(.026, -.012, .040), (0, .004, .050), (-.026, -.012, .040)], (.0045, .0050, .0045), GOLD, 3, 5)
    return k


def blade(wide: float = .0195) -> Kit:
    """Only the blade: it is also the shape of the ten swords of light. It points up from the guard, the edge faces +z."""
    k, n = Kit(), 18
    t = np.linspace(0, 1, n) ** .8
    mid = np.stack([0 * t, .082 + t * .80, -.075 * t ** 2 + .008], -1)
    w = wide * np.clip((1.0 - t) * 9, 0, 1) ** .6
    ridge, edge, spine = mid + np.stack([.0052 * np.clip((1 - t) * 9, 0, 1), 0 * t, -w * .1], -1), mid + np.stack([0 * t, 0 * t, w], -1), mid + np.stack([0 * t, 0 * t, -w], -1)
    rows = np.stack([edge, ridge, spine, ridge * [-1, 1, 1]], 1).reshape(-1, 3)
    f = [[i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4] for i in range(n - 1) for j in range(4)]
    k['blade'].add(rows, f, np.tile(np.array([WHITE, mix(ICE, WHITE, .55), ICE, mix(ICE, WHITE, .55)]), (n, 1)))
    return k


def hilt() -> Kit:
    k = Kit()
    k['dark'].tube((0, -.085, 0), (0, .070, 0), .0098, .0108, NIGHT2, 9)
    for y in np.linspace(-.066, .050, 5):
        k['gold'].torus((0, y, 0), .0100, .0024, GOLD, 9, 4, tilt=(.5, 0))
    k['gold'].ball((0, -.090, 0), (.0135, .0125, .0135), GOLD, 9, 6)
    a = np.linspace(-2.2, 2.2, 14)                                             # crescent guard
    sweep(k['gold'], np.stack([0 * a, .078 + (np.cos(a) - 1) * .012, np.sin(a) * .046], -1), .001 + .0088 * np.cos(a / 2.3) ** .5, GOLD, 1, 6)
    return k


def parts(locks: int = 96) -> dict[str, Kit]:
    """Part by the name of the joint that carries it. locks: how many locks of hair there are."""
    left = {'upper': upper(), 'fore': fore(), 'hand': hand(), 'thigh': thigh(), 'shin': shin(), 'foot': foot()}
    both = {f'{name}_{side}': k if side == 'left' else mirrored(k) for name, k in left.items() for side in ('left', 'right')}
    return {'torso': torso(), 'head': head(locks), 'guard': guard(), 'sword': hilt().put(blade()), **both}
