"""Two horses that somebody made: one of iron and steam, and a figurehead of oak that came down from its ship."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, spike, unit
from geo import hx, mix, noise2
from rider.hair import Style, tail
from rider.horse import cap, dressed, eyes, larger, mane, reins, saddle, sash, shape
from rider.skin import Body, Piece, rimmed, sheet, stud
from shapes import lathe, spline, sweep

IRON, IRON2, BRASS, COPPER, FIRE = hx('#4c5674'), hx('#1a1e34'), hx('#e0a24a'), hx('#c8683a'), hx('#ff8a2a')
OAK, OAK2, LEAF, SEA, SEA2, IVORY, RED = hx('#b46c34'), hx('#5c2c18'), hx('#f6c65a'), hx('#1c6ab8'), hx('#0a2a62'), hx('#fff2dc'), hx('#d02a38')


def _iron(v: np.ndarray, _: np.ndarray) -> np.ndarray:
    """Plates of dark iron with seams."""
    seam = np.minimum(np.abs(np.sin(v[:, 2] * 9.5)), np.abs(np.sin(v[:, 1] * 8 + 1)))
    return mix(IRON2 * .8, IRON, np.clip(seam * 7, 0, 1)[:, None]) * (.8 + .4 * noise2(v[:, 2] * 7, v[:, 1] * 7 + v[:, 0] * 5, 3))[:, None]


def iron_body() -> Body:
    return Body('horse', shape(), .021, 5000, _iron)


def wheel(k: Kit, at: np.ndarray, side: int, r: float, teeth: int = 14, spokes: int = 5) -> None:
    """A gear of brass that lies on the flank."""
    a = np.linspace(0, math.tau, 25)
    ring = lambda q, x: np.stack([np.full(25, at[0] + side * x), at[1] + np.sin(a) * q, at[2] + np.cos(a) * q], -1)
    sweep(k['brass'], ring(r, 0), np.full(25, r * .11), BRASS, 1, 6)
    sweep(k['gold'], ring(r * .46, .012), np.full(25, r * .07), GOLD, 1, 5)
    for i in range(teeth):
        b = i * math.tau / teeth
        d = np.array([0, math.sin(b), math.cos(b)])
        k['brass'].tube(at + d * r * 1.02, at + d * r * 1.19, r * .085, r * .06, BRASS, 5)
    for i in range(spokes):
        b = i * math.tau / spokes + .3
        d = np.array([0, math.sin(b), math.cos(b)])
        k['brass'].tube(at, at + d * r, r * .08, r * .06, COPPER, 5, False)
    lathe_side(k, at, side, r)


def lathe_side(k: Kit, at: np.ndarray, side: int, r: float) -> None:
    k['gold'].ball(at + [side * .012, 0, 0], (.030, r * .22, r * .22), GOLD, 10, 6)
    k['glow'].ball(at - [side * .004, 0, 0], (.010, r * .84, r * .84), FIRE, 14, 4)


def steam(b: Body) -> list[Piece]:
    out: list[Piece] = []
    for z in (.36, .05, -.22, -.48):
        k = sash(b, z, 1.25, .024, BRASS, 'brass', 0, 26, .022, None)
        ring = np.linspace(-math.pi, math.pi, 17)[:-1]
        p, n = b.wrap(np.stack([0 * ring, 0 * ring + 1.25, 0 * ring + z], -1)[None], np.stack([np.sin(ring), np.cos(ring), 0 * ring], -1)[None], .030)
        for q, o in zip(p[0], n[0], strict=True):
            stud(k['gold'], q, o, .016)
        out += dressed(b, k)
    k = Kit()
    p, n = cap(b, -.56, 9, 21, .030, 1.15, 1.1)
    sheet(k['iron'], p, mix(IRON * 1.2, IRON2, np.abs(np.linspace(-1, 1, 21))[None, :, None]), n)
    rimmed(k['brass'], p, .016, BRASS)
    for i in range(1, 8, 2):
        for j in range(1, 20, 3):
            stud(k['gold'], p[i, j], n[i, j], .017)
    for s in (-1, 1):
        for j, (y, z0) in enumerate(((1.30, .36), (1.17, .32))):               # pipes along the flanks, open to the back
            path = [(s * .30, y - .10, z0), (s * .365, y, z0 - .24), (s * .385, y + .02, -.45), (s * .36, y + .12, -.95), (s * .33, y + .30 - .05 * j, -1.24)]
            sweep(k['brass'], path, (.030, .040, .042, .044, .060), mix(BRASS, COPPER, .5 * j), 5, 9)
            k['glow'].ball(path[-1], (.050, .045, .030), FIRE, 8, 5)
    out += dressed(b, k)
    for s, mark in ((1, '+'), (-1, '-')):
        a = np.array([s, 1, 1])
        for name, at, r in (('thigh', (.335, 1.27, -.72), .185), ('arm', (.325, 1.22, .46), .135)):
            w = Kit()
            wheel(w, np.array(at) * a, s, r, 14 if r > .15 else 10)
            out += dressed(b, w, name + mark)
        for name, p0, p1, r in (('gask', (.255, .96, -.60), (.245, .64, -.90), .020), ('hank', (.235, .60, -.90), (.235, .24, -.86), .016), ('fore', (.265, 1.00, .46), (.250, .64, .50), .018), ('shank', (.235, .60, .50), (.235, .24, .50), .015)):
            w = Kit()
            p0, p1 = np.array(p0) * a, np.array(p1) * a
            w['steel'].tube(p0, p1, r, r, mix(IRON, 1, .5), 6)
            w['brass'].tube(p0, p0 + (p1 - p0) * .55, r * 1.7, r * 1.7, BRASS, 7)
            for q in (p0, p1):
                w['gold'].ball(q, (.040, .040, .040), GOLD, 8, 6)
            out += dressed(b, w, name + mark)
    return out + _fins(b) + _cables(b) + eyes(b, FIRE, 'light') + saddle(b, metal=BRASS) + reins(b, BRASS, 'brass')


def _fins(b: Body) -> list[Piece]:
    """The mane: fins of brass, and fine wires of copper and brass that stream from between them."""
    k, c = Kit(), spline([(0, 1.66, .46), (0, 1.90, .76), (0, 2.10, 1.03), (0, 2.22, 1.19)], 5)
    d = unit(np.gradient(c, axis=0))
    for i, (p, q) in enumerate(zip(c[1:-1], d[1:-1])):
        up = np.array([0, q[2], -q[1]])
        spike(k['brass'], p - up * .03, p + up * (.17 + .03 * math.sin(i)) - q * .12, .046, COPPER, GOLD, tuple(up * .05), 6, 3)
    rng, n = np.random.default_rng(5), 170
    tone = mix(COPPER, BRASS, rng.random((n, 1)))
    return [*dressed(b, k), mane(b, (tone * .6, tone, hx('#ffc070')), n, (.55, .88), (.024, .044), rng, finish='brass', style=Style(.80, 1.05, .42, 1.1, .020, .08, .5, 5, 5))]


def _cables(b: Body) -> list[Piece]:
    """Its tail: fine wires of copper and brass."""
    rng, n, k = np.random.default_rng(8), 90, Kit()
    sweep(k['brass'], [(0, 1.47, -1.00), (0, 1.50, -1.09)], (.085, .075), BRASS, 2, 12)
    tone = mix(COPPER, BRASS, rng.random((n, 1)))
    return [*dressed(b, k, 'hips'), tail(b, np.array([0, 1.49, -1.06]), .055, n, 12, (1.0, 1.35), (.020, .034), (tone * .7, tone, hx('#ffc070')), rng, 'brass')]


# ── the figurehead ──────────────────────────────────────────────────────────
def _oak(v: np.ndarray, _: np.ndarray) -> np.ndarray:
    grain = noise2(v[:, 2] * 3 + v[:, 0] * 2, v[:, 1] * 26 + v[:, 2] * 4, 2)
    return mix(OAK2, OAK, np.clip(.35 + .75 * grain, 0, 1)[:, None])


def oak_body() -> Body:
    return Body('horse', shape(), .021, 4600, _oak)


def volute(k: Kit, at: np.ndarray, side: int, r: float, turns: float = 1.9, flip: int = 1) -> None:
    """A carved scroll in gold leaf, flat on the flank."""
    a = np.linspace(0, turns * math.tau, 30)
    q = r * (1 - a / a[-1] * .88)
    sweep(k['gold'], np.stack([at[0] + side * .010 * np.sin(a * .5) + 0 * a, at[1] + np.sin(a) * q, at[2] + flip * np.cos(a) * q], -1), r * (.17 - .09 * a / a[-1]), LEAF, 1, 6)
    k['gold'].ball(at, (.03, r * .15, r * .15), LEAF, 8, 6)


def planks(b: Body) -> list[Piece]:
    """The flanks are built like the hull of a ship: every plank overlaps the next."""
    k = Kit()
    for s in (-1, 1):
        for i in range(6):
            z, t = np.meshgrid(np.linspace(.50, -.98, 15), np.linspace(0, 1, 3))
            a = s * (.52 + .30 * i + .33 * t - .05 * np.abs(z + .2))
            p, n = b.wrap(np.stack([0 * z, 0 * z + 1.27, z], -1), np.stack([np.sin(a), np.cos(a), 0 * a], -1), .012 + .020 * t)
            sheet(k['wood'], p, mix(OAK * (1.08 - .07 * (i % 2)), OAK2, (.15 + .5 * (1 - t))[..., None]), n)
            for j in range(1, 14, 3):
                stud(k['gold'], p[1, j], n[1, j], .014, LEAF)
    return dressed(b, k)


def _carved_mane(b: Body) -> list[Piece]:
    k, c = Kit(), spline([(0, 1.64, .44), (0, 1.88, .74), (0, 2.08, 1.01), (0, 2.22, 1.18)], 5)
    for i, p in enumerate(c):
        for s in (-1, 1):
            f = 1 - .25 * (i % 2)
            sweep(k['gold'], [p, p + np.array([s * .07, .10 * f, -.10]), p + np.array([s * .11, .06, -.24 * f]), p + np.array([s * .12, -.05, -.30 * f]), p + np.array([s * .10, -.10, -.24 * f]), p + np.array([s * .09, -.06, -.19 * f])], (.040, .044, .036, .028, .018, .006), mix(LEAF, OAK, .25 * (i % 2)), 3, 6)
    sweep(k['gold'], larger(np.array([(0, 2.20, 1.20), (0, 2.27, 1.30), (0, 2.17, 1.44), (0, 2.10, 1.42)])), (.05, .046, .030, .008), LEAF, 4, 7)
    return dressed(b, k)


def _pennants(b: Body) -> list[Piece]:
    """Its tail: the long flags of a ship."""
    rng, n, k = np.random.default_rng(3), 26, Kit()
    sweep(k['gold'], [(0, 1.47, -.99), (0, 1.50, -1.10)], (.080, .060), LEAF, 2, 12)
    tones = np.array([RED, IVORY, SEA, LEAF, RED])[np.arange(n) % 5]
    flags = tail(b, np.array([0, 1.49, -1.04]), .05, n, 14, (1.15, 1.6), (.050, .075), (tones * .8, tones, mix(tones, tones * .6, .5)), rng, 'cloth', 'cloth', style=Style(.75, .85, .62, 1.5, .015, .02, .1, 4, 9), full=.17, shape=(.5, 1, 1, 1, .9))
    return [*dressed(b, k, 'hips'), flags]


def wooden(b: Body) -> list[Piece]:
    k = Kit()
    for s in (-1, 1):
        volute(k, np.array([s * .345, 1.34, -.78]), s, .185)
        volute(k, np.array([s * .325, 1.26, .44]), s, .150, flip=-1)
        sweep(k['gold'], [(s * .345, 1.16, -.60), (s * .36, 1.10, -.30), (s * .355, 1.11, .02), (s * .34, 1.16, .32)], (.016, .020, .020, .014), LEAF, 4, 6)
    made = dressed(b, k)
    for s in (-1, 1):                                                          # lanterns behind the saddle
        at, lamp = np.array([s * .44, 1.20, -.46]), Kit()
        sweep(lamp['gold'], [(s * .28, 1.52, -.42), (s * .40, 1.50, -.45), at + [0, .13, 0]], (.012, .012, .010), LEAF, 4, 5)
        lathe(lamp['gold'], [(.005, .135), (.030, .115), (.062, .080), (.058, .070)], LEAF, 8, at)
        lathe(lamp['gold'], [(.058, -.060), (.064, -.072), (.030, -.100), (.004, -.120)], LEAF, 8, at)
        lathe(lamp['glow'], [(.050, .072), (.056, 0), (.050, -.062)], hx('#ffd27a'), 8, at)
        for i in range(4):
            d = np.array([math.cos(i * math.pi / 2 + .4), 0, math.sin(i * math.pi / 2 + .4)]) * .058
            lamp['gold'].tube(at + d + [0, .075, 0], at + d - [0, .065, 0], .006, .006, LEAF, 4, False)
        made += dressed(b, lamp, 'loin')
    made += dressed(b, sash(b, .40, 1.25, .030, IVORY, 'leather', .04, 26, .022, None)) + saddle(b, (hx('#7a3420'), hx('#3a140e')), (SEA, SEA2), LEAF)
    return made + planks(b) + _carved_mane(b) + _pennants(b) + eyes(b, hx('#9fe8ff'), 'light') + reins(b, IVORY, 'leather')
