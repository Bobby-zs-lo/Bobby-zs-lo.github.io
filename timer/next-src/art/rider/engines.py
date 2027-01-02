"""What rolls: the bike of the last city, whose wheels are clock faces of light, and the chariot of the marble empire. Front is +z."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, grid, plate, spike
from geo import hx, mix
from rider import rig
from rider.skin import SURFACE, Piece, piece
from shapes import lathe, spline, sweep

STEEL, STEEL2, NIGHT, CYAN, ROSE = hx('#4a5692'), hx('#141a40'), hx('#0c1030'), hx('#6af4ff'), hx('#ff5ac0')
IVORY, MARBLE, CRIMSON, CRIMSON2, BRONZE = hx('#fff4e0'), hx('#d8cce0'), hx('#c8203c'), hx('#5a0a26'), hx('#b87838')
HUBS = {'front': (np.array([0, .46, .92]), .44, .115), 'rear': (np.array([0, .48, -.76]), .47, .14)}


def _rigid(frame: str, kit: Kit, bone: str) -> list[Piece]:
    out = []
    for s, g in kit.items():
        if g.n:
            mesh = g.arrays()
            out.append(piece(mesh, *SURFACE[s], rig.rigid(frame, bone, len(mesh[0]))))
    return out


def _loft(g: object, rows: list, tones: tuple, seg: int = 20, sub: int = 4, p: float = 2.8) -> None:
    """Smooth hull along z. rows: z, middle height, half width, up, down."""
    line = spline(rows, sub)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    x, y = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (2 / p), np.sign(np.cos(a)) * np.abs(np.cos(a)) ** (2 / p)
    v = np.vstack([np.stack([x * max(w, .003), my + np.where(y > 0, y * up, y * down), np.full(seg, z)], -1) for z, my, w, up, down in line])
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(len(line) - 1) for j in range(seg)]
    f += [list(range(seg)), [(len(line) - 1) * seg + j for j in range(seg)][::-1]]
    g.add(v, f, mix(tones[1], tones[0], np.clip(.45 + .55 * np.tile(y, len(line)), 0, 1)[:, None]), True)


def _wheel(at: np.ndarray, r: float, wide: float) -> Kit:
    """Twelve marks and two hands of light on both sides."""
    k = Kit()
    turn = lambda v: np.stack([v[..., 1], v[..., 0], v[..., 2]], -1) + at      # from lying around y to standing around x
    t = Kit()
    lathe(t['dark'], [(r * .74, -wide * .8), (r * .88, -wide), (r * .97, -wide * .72), (r, 0), (r * .97, wide * .72), (r * .88, wide), (r * .74, wide * .8), (r * .70, 0), (r * .74, -wide * .8)], NIGHT, 36)
    for i in range(24):
        a = i * math.tau / 24
        d, n = np.array([math.sin(a), 0, math.cos(a)]), np.array([math.cos(a), 0, -math.sin(a)])
        t['dark'].tube(d * r * .99 - [0, wide * .7, 0] + n * .014, d * r * 1.005 + [0, wide * .7, 0] - n * .014, .012, .012, STEEL2 * 2, 4)
    a = np.linspace(0, math.tau, 37)
    for s in (-1, 1):
        ring = lambda q, y: np.stack([np.sin(a) * q, np.full(37, s * y), np.cos(a) * q], -1)
        sweep(t['neon'], ring(r * .83, wide * 1.0), np.full(37, .018), CYAN, 1, 5)
        sweep(t['gold'], ring(r * .70, wide * .82), np.full(37, .018), GOLD, 1, 5)
        sweep(t['gold'], ring(r * .30, wide * .70), np.full(37, .013), GOLD, 1, 4)
        for i in range(12):
            b = i * math.tau / 12
            d = np.array([math.sin(b), 0, math.cos(b)])
            t['neon'].tube(d * r * (.48 if i % 3 == 0 else .56) + [0, s * wide * .75, 0], d * r * .66 + [0, s * wide * .80, 0], *((.013,) * 2 if i % 3 == 0 else (.008,) * 2), CYAN, 4)
        t['gold'].tube((0, 0, 0), (0, s * wide * 1.15, 0), r * .16, r * .11, GOLD, 12)
        t['neon'].ball((0, s * wide * 1.17, 0), (.030, .012, .030), ROSE, 8, 5)
        for b, long in ((.7, .58), (2.9, .42)):
            d = np.array([math.sin(b), 0, math.cos(b)])
            t['gold'].tube([0, s * wide * .95, 0], d * r * long + [0, s * wide * .85, 0], .022, .007, GOLD, 5)
    for s, g in t.items():
        g.v = [turn(v) for v in g.v]
        g.f = [f[::-1] for f in g.f]
        k[s].merge(g)
    return k


def _hull(k: Kit) -> None:
    _loft(k['iron'], [(-1.34, 1.10, .015, .012, .012), (-1.12, 1.03, .09, .045, .06), (-.78, .92, .15, .065, .12), (-.40, .82, .155, .06, .20), (-.06, .86, .18, .12, .30), (.26, .92, .205, .155, .34), (.52, .90, .175, .13, .26), (.80, .80, .115, .11, .15), (1.06, .67, .03, .04, .05)], (STEEL * 1.25, STEEL2), 24, 5)
    _loft(k['dark'], [(-.48, .50, .06, .05, .05), (-.28, .50, .15, .15, .15), (.20, .50, .165, .18, .18), (.44, .56, .06, .08, .08)], (NIGHT * 2, NIGHT), 16, 4, 3.2)
    for i in range(6):                                                         # ribs of the engine
        z = -.24 + .085 * i
        for s in (-1, 1):
            sweep(k['gold'], [(s * .10, .68, z), (s * .172, .58, z), (s * .178, .44, z), (s * .12, .34, z)], (.010, .013, .013, .010), GOLD, 2, 5)
        k['neon'].box((0, .50, z + .042), (.335, .20, .012), ROSE, bevel=.002)
    for s in (-1, 1):
        sweep(k['neon'], [(s * .045, 1.075, -1.22), (s * .135, .96, -.84), (s * .160, .84, -.42), (s * .196, .89, .02), (s * .212, .94, .30), (s * .150, .89, .70), (s * .05, .74, 1.02)], (.008, .014, .015, .015, .015, .013, .005), CYAN, 4, 5)
        sweep(k['gold'], [(s * .100, 1.095, -1.10), (s * .140, .985, -.76), (s * .135, .885, -.40)], (.009, .014, .012), GOLD, 4, 5)
        k['neon'].box((s * .050, 1.045, -1.24), (.055, .030, .05), hx('#ff3a6a'), bevel=.006)
        for i, (long, rise) in enumerate(((.42, .20), (.30, .07))):            # fins at the tail
            spike(k['gold' if i == 0 else 'iron'], (s * .10, .95 - .06 * i, -.92), (s * (.24 + .03 * i), .99 + rise - .1 * i, -.92 - long), .034, GOLD if i == 0 else STEEL, mix(GOLD, 1, .5), (s * .05, -.02, 0), 6, 3)
        sweep(k['iron'], [(s * .17, .50, -.20), (s * .19, .49, -.48), (s * .165, .48, -.76)], (.052, .046, .050), STEEL, 4, 9)   # arms to the hubs
        sweep(k['iron'], [(s * .10, .86, .62), (s * .15, .70, .78), (s * .155, .46, .92)], (.045, .042, .046), STEEL, 4, 9)
        sweep(k['gold'], [(s * .10, .90, .62), (s * .172, .72, .80), (s * .178, .50, .935)], (.013, .013, .011), GOLD, 4, 5)
        for j in (0, 1):                                                       # exhausts
            sweep(k['gold'], [(s * .17, .42 + .11 * j, -.02), (s * .245, .44 + .11 * j, -.34), (s * .25, .60 + .11 * j, -.86), (s * .235, .70 + .11 * j, -1.16)], (.030, .036, .040, .052), mix(GOLD, STEEL, .25), 4, 9)
            k['neon'].ball((s * .233, .712 + .11 * j, -1.19), (.042, .042, .024), CYAN, 8, 5)
        sweep(k['iron'], [(s * .05, 1.02, .55), (s * .22, 1.06, .50), (s * .35, 1.02, .42)], (.022, .022, .026), STEEL2 * 2, 4, 7)   # handlebar
        k['gold'].ball((s * .375, 1.01, .405), (.032, .032, .032), GOLD, 8, 5)
        k['iron'].box((s * .22, .40, -.36), (.16, .035, .07), STEEL, bevel=.01)
    for (hub, r, _), a0, a1 in ((HUBS['front'], -.55, 1.15), (HUBS['rear'], -1.55, .55)):   # mudguards
        a, x = np.meshgrid(np.linspace(a0, a1, 15), np.linspace(-1, 1, 7), indexing='ij')
        q = r * (1.10 + .03 * (1 - x ** 2))
        p = np.stack([x * .135 * np.cos((a - (a0 + a1) / 2) * .9) ** .4, hub[1] + np.cos(a) * q, hub[2] + np.sin(a) * q], -1)
        grid(k['iron'], p, STEEL); grid(k['iron'], p - [0, .012, 0], STEEL2, True)
        for s in (0, -1):
            sweep(k['gold'], p[:, s], np.full(15, .012), GOLD, 1, 5)
    lathe(k['neon'], [(0, 0), (.05, .004), (.07, 0)], hx('#eaffff'), 10, (0, .74, 1.06))


def bike() -> list[Piece]:
    k = Kit()
    _hull(k)
    return _rigid('bike', k, 'loin') + [q for name, (at, r, wide) in HUBS.items() for q in _rigid('bike', _wheel(at, r, wide), name)]


# ── chariot ─────────────────────────────────────────────────────────────────
FLOOR, RAIL, FRONT, REAR, HALF = .63, 1.46, .74, -.56, .62


def _shell(u: np.ndarray, v: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """The body of the car, a shield that stands around him: u -1..1 from one rear edge around the front to the other, v 0..1 upwards."""
    a = u * 1.72
    wide = HALF * (1 + .10 * v)
    x = wide * np.sign(np.sin(a)) * np.abs(np.sin(a)) ** .72
    z = np.where(np.abs(a) < math.pi / 2, FRONT * np.cos(a) ** .8 if np.ndim(a) == 0 else FRONT * np.maximum(np.cos(a), 0) ** .8, 0) + np.minimum(0, (math.pi / 2 - np.abs(a))) * 3.6
    top = RAIL - .46 * np.clip((np.abs(u) - .45) / .55, 0, 1) ** 1.4 + .10 * np.cos(np.clip(u * 3, -1, 1) * math.pi / 2)
    return x, FLOOR + (top - FLOOR) * v, z + .06 * v


def _car(k: Kit) -> None:
    u, v = np.meshgrid(np.linspace(-1, 1, 41), np.linspace(0, 1, 9))
    p = np.stack(_shell(u, v), -1)
    band = (np.abs(v - .5) < .30) & (np.abs(u) < .97)
    c = np.where(band[..., None], mix(CRIMSON2, CRIMSON, v[..., None]), mix(MARBLE, IVORY, v[..., None]))
    grid(k['wax'], p, c, True)
    grid(k['leather'], p * [.965, 1, .965], CRIMSON2 * 1.2)
    for row, r in ((0, .030), (-1, .042)):
        sweep(k['gold'], p[row], np.full(41, r), GOLD, 1, 7)
    for row in (.22, .80):
        q = np.stack(_shell(np.linspace(-.97, .97, 41), np.full(41, row)), -1) * [1.02, 1, 1.02]
        sweep(k['gold'], q, np.full(41, .016), GOLD, 1, 5)
    for i in range(-5, 6):                                                     # a frieze: golden rays and wreaths
        w = i * .17
        q = np.stack(_shell(np.full(2, w), np.array([.28, .74])), -1) * [1.025, 1, 1.025]
        if i % 2:
            sweep(k['gold'], [q[0], (q[0] + q[1]) / 2 * [1.03, 1, 1.03], q[1]], (.010, .024, .010), GOLD, 2, 5)
        else:
            m = (q[0] + q[1]) / 2
            out = np.array([m[0], 0, m[2] * .8]); out /= np.linalg.norm(out) + 1e-9
            x = np.cross([0, 1, 0], out)
            a = np.linspace(0, math.tau, 15)
            sweep(k['gold'], m + out * .01 + x * np.cos(a)[:, None] * .085 + np.array([0, 1, 0]) * np.sin(a)[:, None] * .105, np.full(15, .015), GOLD, 1, 5)
            k['gem'].ball(m + out * .02, (.036, .045, .036), hx('#6ad8ff'), 8, 6)
    for s in (-1, 1):                                                          # eagles' wings sweep back from the sides
        for i in range(5):
            root = np.array([s * (HALF + .05), 1.02 + .05 * i, -.28 - .02 * i])
            spike(k['gold'], root, root + [s * (.10 + .02 * i), .05 + .12 * i, -.62 - .06 * (4 - i)], .052, GOLD, mix(GOLD, 1, .5), (s * .05, -.05, 0), 6, 3)
        sweep(k['gold'], [(s * .16, 1.53, .76), (s * .22, 1.72, .84), (s * .12, 1.84, .98), (s * .02, 1.76, 1.02)], (.024, .026, .018, .006), GOLD, 4, 6)
    k['wood'].box((0, FLOOR - .03, .03), (HALF * 1.95, .07, 1.25), hx('#6a3a24'), bevel=.02)
    k['gold'].tube((-.92, .55, 0), (.92, .55, 0), .045, .045, BRONZE, 9)
    sweep(k['wood'], [(0, .58, .5), (0, .62, 1.2), (0, .98, 2.2), (0, 1.36, 2.95)], (.060, .055, .050, .045), hx('#7a4428'), 4, 8)   # pole and yoke
    sweep(k['wood'], [(-.74, 1.60, 2.86), (-.60, 1.70, 2.88), (-.30, 1.48, 2.92), (0, 1.40, 2.94), (.30, 1.48, 2.92), (.60, 1.70, 2.88), (.74, 1.60, 2.86)], (.026, .038, .040, .046, .040, .038, .026), hx('#7a4428'), 4, 7)
    k['gold'].ball((0, 1.42, 3.02), (.08, .09, .10), GOLD, 12, 8)
    for s in (-1, 1):
        for x in (.42, .88):                                                   # reins from his hand to the bits
            sweep(k['leather'], [(.12, 1.70, .52), (s * x * .8, 1.66, 2.1), (s * x, 2.06, 3.66), (s * (.66 + (x - .65) * .4), 1.82, 4.28)], (.010, .012, .011, .010), CRIMSON2, 5, 4)


def _spoked(at: np.ndarray, side: int) -> Kit:
    k, r = Kit(), .55
    a = np.linspace(0, math.tau, 33)
    ring = lambda q, x: np.stack([np.full(33, at[0] + x), at[1] + np.sin(a) * q, at[2] + np.cos(a) * q], -1)
    sweep(k['wood'], ring(r * .90, 0), np.full(33, .052), hx('#8a4c2c'), 1, 8)
    sweep(k['gold'], ring(r * .97, 0), np.full(33, .030), GOLD, 1, 6)
    for x in (-.045, .045):
        sweep(k['gold'], ring(r * .80, x), np.full(33, .014), GOLD, 1, 4)
    for i in range(8):
        b = i * math.tau / 8
        d = np.array([0, math.sin(b), math.cos(b)])
        sweep(k['wood'], [at + d * .07, at + d * r * .45, at + d * r * .84], (.036, .022, .030), hx('#8a4c2c'), 2, 6)
        k['gold'].ball(at + d * r * .46, (.034, .034, .034), GOLD, 7, 5)
    k['gold'].tube(at - [side * .08, 0, 0], at + [side * .14, 0, 0], .105, .070, GOLD, 12)
    spike(k['gold'], at + [side * .13, 0, 0], at + [side * .36, 0, 0], .055, GOLD, mix(GOLD, 1, .6), seg=7)
    return k


def car() -> list[Piece]:
    k = Kit()
    _car(k)
    return _rigid('car', k, 'loin') + [q for s, mark in ((1, '+'), (-1, '-')) for q in _rigid('car', _spoked(np.array([s * .78, .55, 0]), s), 'wheel' + mark)]
