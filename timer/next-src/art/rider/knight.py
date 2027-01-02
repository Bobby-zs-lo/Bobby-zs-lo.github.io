"""The Hour Rider, an original character: dark steel with gold, a closed helm with swept-back wings and a plume of starlight, and a
lance that is the hand of a clock. One unit tall, front is +z, left is +x. Every function gives one part, drawn around the joint it
hangs on (src/rider/figure.ts); the left one of a pair, its mirror image is the right one. His cape is cloth of the scene."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, column, hoop, plate, spike, unit
from geo import hx, mix
from rider.hair import Style, cards, grown
from rider.skin import SURFACE, Piece, joined, piece
from shapes import detail, sweep

STEEL, STEEL2, NIGHT, TEAL, TEAL2, ICE, WHITE = hx('#8494cc'), hx('#2e3a78'), hx('#12163a'), hx('#10c0bc'), hx('#065070'), hx('#8ff4ff'), np.ones(3)


def torso() -> Kit:
    k = Kit()
    column(k['steel'], [(.318, .040, .036), (.290, .100, .058), (.235, .120, .078, 0, .004), (.16, .104, .072, 0, .004), (.075, .076, .058), (.0, .088, .066), (-.05, .104, .076)], STEEL, 2.3, 28, 3, STEEL2)
    for s in (-1, 1):                                                          # shoulder blades of the back plate
        plate(k, lambda u, v, s=s: (s * (.056 + .040 * u * (1 - .35 * v)), .292 - .190 * v + .020 * (1 - np.abs(u)), -.066 - .024 * np.sin(np.clip(v * 1.2, 0, 1) * math.pi) * (1 - .5 * u * u)), (STEEL2, STEEL), .0042, .006, 'steel', n=9, back=False)
        k['gold'].ball((s * .085, .300, .030), (.022, .022, .022), GOLD, 9, 6)   # clasps of the cape
    for i in range(6):                                                         # spine
        k['gold'].ball((0, .285 - .042 * i, -.080 + .010 * abs(i - 2) * .5), (.014, .017, .012), GOLD, 7, 5)
    for y, rx, rz in ((.052, .084, .064), (.016, .092, .071)):
        hoop(k['gold'], y, rx, rz, .0075)
    for i in range(7):                                                         # tassets
        a = (i - 3) * .62 + math.pi
        plate(k, lambda u, v, a=a: (np.sin(a + u * .30) * (.098 + .055 * v), .002 - .135 * v * (1 - .25 * np.abs(u)), np.cos(a + u * .30) * (.076 + .065 * v)), (STEEL2, STEEL), .0038, .005, 'steel', n=7)
    for i in range(3):                                                         # straps on the breast
        sweep(k['gold'], [(-.10 + .01 * i, .23 - .05 * i, .050), (0, .215 - .05 * i, .082 - .004 * i), (.10 - .01 * i, .23 - .05 * i, .050)], (.004, .0055, .004), GOLD, 3, 4)
    return k


def head() -> Kit:
    """Closed helm. Origin at the neck."""
    k = Kit()
    column(k['steel'], [(.222, .012, .020, 0, -.010), (.206, .050, .066, 0, -.006), (.160, .072, .088), (.110, .072, .086, 0, .002), (.066, .060, .076, 0, .008), (.030, .046, .056, 0, .014), (.012, .030, .036, 0, .02)], STEEL, 2.15, 26, 3, STEEL2)
    column(k['dark'], [(.05, .040, .042), (-.04, .052, .050)], NIGHT, 2, 14, 2)
    for i in range(3):                                                         # neck guard
        plate(k, lambda u, v, i=i: (np.sin(u * 1.7 + math.pi) * (.073 + .010 * i + .012 * v), .070 - .030 * i - .036 * v, np.cos(u * 1.7 + math.pi) * (.083 + .010 * i + .014 * v)), (STEEL2, STEEL), .0034, .004, 'steel', n=9, back=False)
    sweep(k['gold'], [(0, .100, .098), (0, .165, .098), (0, .222, .050), (0, .240, -.020), (0, .214, -.086), (0, .150, -.108)], (.004, .009, .012, .013, .010, .003), GOLD, 4, 6)
    for s in (-1, 1):
        for i, (long, rise) in enumerate(((.235, .125), (.190, .062), (.140, .005))):   # wings of the helm
            root = np.array([s * .070, .152 - .030 * i, .006 - .012 * i])
            tip = root + np.array([s * (.050 - .010 * i), rise, -long])
            spike(k['gold' if i == 0 else 'steel'], root, tip, .020 - .003 * i, GOLD if i == 0 else STEEL, mix(GOLD, 1, .4) if i == 0 else mix(STEEL, 1, .35), (s * .030, -.016, 0), 6, 4)
        k['gold'].ball((s * .074, .136, .004), (.012, .026, .026), GOLD, 9, 6)
        k['light'].ball((s * .084, .136, .004), (.006, .011, .011), ICE, 6, 5)
        sweep(k['light'], [(s * .006, .124, .0925), (s * .034, .130, .0850), (s * .060, .142, .0560)], (.0035, .0060, .0018), ICE, 4, 5)   # eye slit
    return k


def plume(n: int = 90) -> Piece:
    """Starlight that streams from the crest of the helm."""
    rng, m = np.random.default_rng(3), 11
    b = rng.uniform(-1, 1, n)
    root = np.stack([b * .009, .236 - .016 * np.abs(b), .030 - .110 * np.sort(rng.random(n))], -1)
    t = rng.random((n, 1))
    locks = grown(root, np.stack([b * .25, .95 + 0 * b, -.55 + 0 * b], -1), np.stack([np.sign(b), .3 + 0 * b, 0 * b], -1), .66 * rng.uniform(.55, 1, n) ** .8, m, Style(.70, 1.0, .46, 1.2, .01, 0, .55, 5, 14), rng)
    mesh, along = cards(locks, rng.uniform(.011, .019, n), (mix(TEAL2, TEAL, .6), mix(TEAL, ICE, t * .8), mix(ICE, 1, .2 + .6 * t)), rng)
    return piece(mesh, 'glow', 'hair', np.ones((len(along), 1)), along, np.tile([-1., 1.], len(along) // 2))


def guard() -> Kit:
    """Three layered plates with a raised golden rim."""
    k = Kit()
    for i in range(3):
        r, top = .068 + .010 * (2 - i), .2 if i == 0 else .5
        plate(k, lambda u, v, i=i, r=r, top=top: (np.sin(top + (1.55 - top) * v) * r * (1 + .25 * (i == 0) * (1 - v)) + .006, np.cos(top + (1.55 - top) * v) * r - .040 * i + .020 * (i == 0) * (1 - np.abs(u)), u * (.078 - .006 * i) * (1 - .25 * v)), (STEEL2, STEEL), .0050, .006, 'steel', n=9)
    spike(k['gold'], (.030, .062, 0), (.125, .150, -.030), .016, GOLD, mix(GOLD, 1, .5), (.020, -.014, 0), 6, 3)
    return k


def upper() -> Kit:
    k = Kit()
    column(k['dark'], [(.012, .034, .034), (-.05, .040, .040), (-.16, .030, .031)], NIGHT, 2, 12, 2)
    hoop(k['gold'], -.085, .041, .041, .0045)
    return k


def fore() -> Kit:
    k = Kit()
    k['steel'].ball((0, 0, -.004), (.036, .036, .038), STEEL, 10, 7)
    spike(k['gold'], (0, .002, -.030), (0, .030, -.085), .014, GOLD, seg=5, sub=2)
    column(k['steel'], [(-.010, .034, .034), (-.045, .038, .040), (-.110, .028, .030), (-.146, .032, .034)], STEEL, 2.2, 14, 3, STEEL2)
    for y, r in ((-.030, .039), (-.143, .035)):
        hoop(k['gold'], y, r, r, .0048)
    return k


def hand() -> Kit:
    k = Kit()
    k['steel'].ball((0, 0, 0), (.024, .026, .026), STEEL2, 9, 6)
    for i in range(4):
        y = -.021 + .0138 * i
        sweep(k['steel'], [(-.016, y, .010), (-.013, y, .027), (.009, y, .029), (.020, y, .013)], (.0078, .0086, .0080, .0066), STEEL, 2, 5)
    return k


def thigh() -> Kit:
    k = Kit()
    column(k['dark'], [(.03, .060, .062), (-.06, .060, .062), (-.16, .049, .051), (-.25, .042, .044)], NIGHT, 2.1, 14, 3)
    plate(k, lambda u, v: (.064 * np.sin(u * 1.75) * (1 - .25 * v), .000 - .185 * v, .068 * np.cos(u * 1.75) * (1 - .25 * v)), (STEEL2, STEEL), .0045, .005, 'steel', n=9, back=False)
    return k


def shin() -> Kit:
    k = Kit()
    column(k['steel'], [(.01, .042, .044), (-.07, .048, .052, 0, -.006), (-.16, .036, .038), (-.235, .031, .034)], STEEL, 2.2, 16, 3, STEEL2)
    k['steel'].ball((0, .004, .012), (.046, .046, .046), STEEL, 11, 8)
    spike(k['gold'], (0, .010, .046), (0, .085, .078), .018, GOLD, mix(GOLD, 1, .5), seg=5, sub=2)
    for y, r in ((-.030, .050), (-.215, .036)):
        hoop(k['gold'], y, r, r * 1.05, .005)
    return k


def foot() -> Kit:
    k = Kit()
    sweep(k['steel'], [(0, -.012, -.030), (0, -.018, .025), (0, -.028, .072), (0, -.036, .128)], (.034, .036, .029, .004), STEEL2, 4, 10)
    spike(k['gold'], (0, .002, -.040), (0, .012, -.105), .010, GOLD, seg=5, sub=2)
    return k


def lance() -> Kit:
    """The hand of a clock: long shaft, a ring, and a leaf-shaped blade. Held at the origin, points along +y."""
    k = Kit()
    sweep(k['gold'], [(0, -.52, 0), (0, -.30, 0), (0, .10, 0), (0, .62, 0)], (.011, .014, .014, .011), GOLD, 2, 8)
    k['dark'].tube((0, -.10, 0), (0, .12, 0), .0165, .0165, NIGHT, 8)
    for y in (-.30, -.11, .13, .40, .60):
        k['gold'].ball((0, y, 0), (.021, .011, .021), GOLD, 9, 5)
    a = np.linspace(.55, math.tau - .55, 21)                                   # crescent as a counterweight
    sweep(k['gold'], np.stack([np.sin(a) * .058, -.565 + np.cos(a) * .058, 0 * a], -1), .002 + .013 * np.sin(np.linspace(0, math.pi, 21)), GOLD, 1, 6)
    b = np.linspace(0, math.tau, 29)
    sweep(k['gold'], np.stack([np.sin(b) * .070, .690 + np.cos(b) * .070, 0 * b], -1), np.full(29, .0125), GOLD, 1, 7)
    k['light'].ball((0, .690, 0), (.026, .026, .018), ICE, 9, 7)
    for s in (-1, 1):
        spike(k['gold'], (s * .066, .700, 0), (s * .150, .800, 0), .012, GOLD, mix(GOLD, 1, .5), (s * .020, -.014, 0), 5, 3)
    t = np.linspace(0, 1, 16)
    w = .058 * np.sin(np.clip(t * .93 + .07, 0, 1) ** .55 * math.pi) ** .9
    mid = np.stack([0 * t, .765 + .62 * t, 0 * t], -1)
    rows = np.stack([mid + np.stack([w, 0 * t, 0 * t], -1), mid + [0, 0, .010], mid - np.stack([w, 0 * t, 0 * t], -1), mid - [0, 0, .010]], 1).reshape(-1, 3)
    f = [[i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + (j + 1) % 4, i * 4 + (j + 1) % 4] for i in range(15) for j in range(4)]
    k['neon'].add(rows, f, np.tile(np.array([WHITE, ICE, WHITE, ICE]), (16, 1)))
    return k


PARTS = {'torso': torso, 'head': head, 'guard': guard, 'upper': upper, 'fore': fore, 'hand': hand, 'thigh': thigh, 'shin': shin, 'foot': foot, 'lance': lance}


def _told(kit: Kit) -> tuple:
    """One mesh without bones: it hangs on a joint as a whole."""
    rows = []
    for s, g in kit.items():
        if g.n:
            mesh = g.arrays()
            rows.append(piece(mesh, *SURFACE[s], np.ones((len(mesh[0]), 1))))
    return joined(rows)[:5]


def parts() -> dict[str, tuple]:
    with detail(.74):
        made = {name: _told(make()) for name, make in PARTS.items()}
    return made | {'plume': joined([plume()])[:5]}
