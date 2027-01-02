"""The mammoth of the long winter and the tyrannosaur of the realm of giants, both in war gear. Shoulders as in src/rider/skeletons.json, front is +z."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, spike, unit
from geo import Geo, hx, mix, noise2
from rider.hair import Style, cards, grown, tail, worn
from rider.skin import Body, Piece, belt, dressed, hem, line_through, rimmed, sheet, stud
from shapes import spline, sweep

FUR, FUR2, TIPS, IVORY = hx('#8a4a2c'), hx('#32161a'), hx('#d88a4c'), hx('#fff2d8')
FROST, FROST2, WINE, WINE2 = hx('#4aa8f0'), hx('#123a86'), hx('#a8203c'), hx('#4a0a24')
GREEN, GREEN2, BELLY, STRIPE = hx('#3f8a4a'), hx('#12383a'), hx('#e8c486'), hx('#f0722a')
LEATHER, LEATHER2, BONE = hx('#7a3a2c'), hx('#32141c'), hx('#fff4dc')
TEAL, TEAL2 = hx('#14b0b0'), hx('#075064')


# ── mammoth ─────────────────────────────────────────────────────────────────
def _mammoth() -> Geo:
    g = Geo()
    s_ = lambda p, r, seg=28: sweep(g, p, r, FUR, 8, seg)
    s_([(0, 1.72, -1.72), (0, 1.80, -1.40), (0, 1.90, -.70), (0, 1.98, .10), (0, 2.10, .80), (0, 2.18, 1.25)], (.30, .68, .78, .84, .86, .56))
    g.ball((0, 2.50, .85), (.52, .50, .62), FUR, 24, 16)                        # hump over the shoulders
    s_([(0, 2.28, 1.05), (0, 2.42, 1.45), (0, 2.46, 1.72)], (.58, .54, .44))
    g.ball((0, 2.72, 1.68), (.36, .40, .38), FUR, 22, 16)                       # high skull
    g.ball((0, 2.30, 1.98), (.36, .34, .34), FUR, 20, 14)
    s_([(0, 2.15, 2.18), (0, 1.90, 2.38), (0, 1.60, 2.48), (0, 1.30, 2.50), (0, 1.00, 2.49), (0, .72, 2.55), (0, .47, 2.74)], (.27, .235, .195, .165, .135, .110, .085), 18)
    for s in (-1, 1):
        g.ball((s * .24, 2.10, 2.06), (.16, .20, .20), FUR, 14, 10)            # sockets of the tusks
        s_([(s * .40, 1.90, .96), (s * .44, 1.30, .87), (s * .44, .90, .90), (s * .44, .55, .92), (s * .44, .24, .93)], (.42, .34, .27, .24, .25), 20)
        g.ball((s * .44, .14, .96), (.27, .14, .29), FUR, 18, 10)
        s_([(s * .38, 1.70, -1.10), (s * .43, 1.16, -.98), (s * .43, .80, -1.10), (s * .43, .50, -1.17), (s * .43, .24, -1.13)], (.46, .36, .27, .23, .24), 20)
        g.ball((s * .43, .14, -1.10), (.26, .14, .28), FUR, 18, 10)
        g.ball((s * .52, 2.24, 1.56), (.10, .24, .17), FUR, 14, 12, tilt=(0, s * .35))
    s_([(0, 1.92, -1.74), (0, 1.60, -1.90), (0, 1.28, -1.96), (0, .96, -2.0)], (.14, .085, .060, .050), 10)
    return g


def _wool(v: np.ndarray, n: np.ndarray) -> np.ndarray:
    fine = noise2(v[:, 2] * 7 + v[:, 0] * 4, v[:, 1] * 2.2, 2)
    return mix(FUR2, FUR, np.clip(.30 + .55 * fine + .25 * n[:, 1], 0, 1)[:, None])


def mammoth_body() -> Body:
    return Body('mammoth', _mammoth(), .052, 4600, _wool)


def _coat(b: Body, seed: int = 4) -> list[Piece]:
    """Long wool in layers: it hangs from back, flanks and belly and sways."""
    rng, tones = np.random.default_rng(seed), (FUR2, FUR, TIPS)
    pos, nrm = b.mesh[0], b.mesh[1]
    low = (pos[:, 1] > .75) & (pos[:, 2] < 2.05) & (nrm[:, 1] < .985) & ~((np.abs(pos[:, 2] - .15) < .95) & (pos[:, 1] > 2.2))
    pick = rng.choice(np.flatnonzero(low), 980, replace=False, p=(w := (1 + (pos[low][:, 1] < 1.6) * .5)) / w.sum())
    pick = pick[np.argsort(pos[pick][:, 1])]
    root, n = pos[pick] - nrm[pick] * .02, nrm[pick]
    L = np.where(root[:, 1] < 1.45, 1.06, 1.12) * rng.uniform(.75, 1.25, len(pick)) * np.clip(root[:, 1] / 1.2, .42, 1)
    fall = np.array([0, -.7, -.45])
    wool = Style(1.20, .62, .32, .95, .010, .09, .24, 5, 1.6)
    out = [worn(b, cards(grown(root, fall - n * (fall * n).sum(1, keepdims=True) + n * .22, n, L, 7, wool, rng, b), rng.uniform(.066, .112, len(pick)), (b.mesh[2][pick, :3], b.mesh[2][pick, :3] * 1.06, mix(FUR, TIPS, .45)), rng, (.8, 1, 1, .9, .5), .4), 7)]
    m = 64                                                                     # a tuft on the skull and one on the tail
    a = np.linspace(-1.6, 1.6, m)
    root = np.stack([np.sin(a) * .30, 2.88 + .16 * np.cos(a), rng.uniform(1.40, 1.80, m)], -1)
    face = np.stack([np.sin(a), np.cos(a), 0 * a], -1)
    out.append(worn(b, cards(grown(root, face * .8 + [0, .15, -.5], face, rng.uniform(.5, .8, m), 8, Style(1.0, .8, .4, 1.1, .02, .05, .45, 5, 4), rng, b), rng.uniform(.045, .070, m), tones, rng), 8))
    return [*out, tail(b, np.array([0, 1.12, -1.98]), .05, 30, 7, (.50, .72), (.04, .06), tones, rng, chain=('whip', 'whip'), style=Style(1.6, .3, .3, 1.0, .01, .02, .4, 5, 9), full=.07)]


def _tusks(b: Body) -> list[Piece]:
    k = Kit()
    for s in (-1, 1):
        path = spline([(s * .26, 2.02, 2.16), (s * .48, 1.52, 2.62), (s * .70, 1.30, 3.20), (s * .66, 1.62, 3.72), (s * .34, 2.06, 3.84)], 7)
        r = np.interp(np.linspace(0, 1, len(path)), [0, .25, .7, 1], [.125, .120, .075, .008])
        sweep(k['bone'], path, r, IVORY, 1, 10)
        for i in (5, 9, 14):
            d = unit(path[i + 1] - path[i - 1])
            sweep(k['gold'], [path[i] - d * .07, path[i], path[i] + d * .07], (r[i] * 1.12, r[i] * 1.22, r[i] * 1.10), GOLD, 1, 10)
        k['light'].ball(path[9] + [s * .1, .02, 0], (.025, .035, .035), hx('#9fe8ff'), 6, 5)
        k['dark'].ball((s * .33, 2.42, 2.10), (.030, .042, .050), hx('#0c0810'), 8, 6)
        k['light'].ball((s * .350, 2.435, 2.125), (.012, .014, .014), hx('#ffe9b0'), 5, 4)
    return dressed(b, k, 'head')


def _throne(b: Body, z: float, y: float, cloth: tuple, lift: float, around: float, axis: float, foot: tuple, span: tuple = (.62, -.72), arch: float = .30) -> list[Piece]:
    """Cloth with a hem, a high saddle, and stirrups at `foot`."""
    k, made = Kit(), []
    p, out = belt(b, (z + span[0], z + span[1]), axis, (around, around), 11, 27, lift)
    v, w = np.meshgrid(np.linspace(-1, 1, 27), np.linspace(0, 1, 11))
    c = mix(cloth[0], cloth[1], np.clip(np.abs(v) * 1.1 - .1, 0, 1)[..., None])
    c = np.where(((np.abs(v) > .80) & (np.abs(v) < .88))[..., None], GOLD, c)
    sheet(k['cloth'], p, c, out); rimmed(k['gold'], p, .022)
    for i in (2, 5, 8):
        for j in (3, 5, 21, 23):
            stud(k['gold'], p[i, j], out[i, j], .045)
    for e in (0, -1):
        made += hem(b, line_through(p[:, e].tolist(), 29), .46, (cloth[0], cloth[1]), folds=5, rows=6, flare=.10, trim=.018)
    s = np.linspace(-1, 1, 17)[None, :, None]
    p, out = belt(b, (z + .36, z - .36), axis, (.52, .52), 7, 17, lift + .05 + .05 * np.linspace(-1, 1, 7)[:, None] ** 2 * np.ones((1, 17)))
    sheet(k['leather'], p, mix(LEATHER, LEATHER2, np.abs(s)), out); rimmed(k['gold'], p, .018)
    a = np.linspace(-1.1, 1.1, 15)
    for dz, high, lean in ((-.38, arch, -.14), (.38, arch * .62, .08)):
        q = np.stack([np.sin(a) * .36, y - .10 + np.cos(a) * high, z + dz + lean * np.cos(a)], -1)
        sweep(k['leather'], q, .034 + .030 * np.cos(a), LEATHER2, 1, 8); sweep(k['gold'], q + [0, .052, 0], np.full(15, .019), GOLD, 1, 6)
    for x in (-1, 1):
        sweep(k['leather'], [(x * .34, y - .16, z + .04), (x * (foot[0] - .03), foot[1] + .30, z + .06), (x * foot[0], foot[1] + .12, foot[2])], (.020,) * 3, LEATHER2, 4, 5)
        k['gold'].box((x * foot[0], foot[1] - .05, foot[2]), (.15, .022, .10), GOLD, bevel=.005)
        c_ = np.linspace(-.3, math.pi + .3, 9)
        sweep(k['gold'], np.stack([x * foot[0] + np.cos(c_) * .072, foot[1] - .02 + np.sin(c_) * .095, np.full(9, foot[2])], -1), np.full(9, .014), GOLD, 1, 5)
    return made + dressed(b, k)


def mammoth(b: Body) -> list[Piece]:
    k = Kit()
    s, t = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(0, 1, 6))           # a golden plate on the brow, with a stone of ice
    a = s * .85
    p, out = b.wrap(np.stack([0 * s, 2.86 - .42 * t, 1.70 + .18 * t], -1), np.stack([np.sin(a), .55 - .5 * t, np.cos(a)], -1), .050)
    sheet(k['gold'], p, mix(GOLD, hx('#a86a20'), np.abs(s)[..., None]), out); rimmed(k['gold'], p, .018)
    k['gem'].ball(p[2, 8] + out[2, 8] * .02, (.07, .10, .05), FROST, 10, 8)
    made = dressed(b, k, 'head')
    q = Kit()
    for z in (.92, -.80):
        ring = np.linspace(-math.pi, math.pi, 29)
        rows = [np.stack([0 * ring, 0 * ring + 2.0, 0 * ring + z + o], -1) for o in (.07, 0, -.07)]
        p, out = b.wrap(np.stack(rows), np.stack([np.stack([np.sin(ring), np.cos(ring), 0 * ring], -1)] * 3), .060)
        sheet(q['leather'], p, WINE, out); rimmed(q['gold'], p, .016, sides='ns')
        for i in range(0, 28, 2):
            stud(q['gold'], p[1, i], out[1, i], .040)
    return made + dressed(b, q) + _throne(b, .02, 2.86, (FROST, FROST2), .075, 1.18, 2.0, (.740, 2.460, .111)) + _tusks(b) + _coat(b)


# ── tyrannosaur ─────────────────────────────────────────────────────────────
BACK = [(0, 2.92, -5.1), (0, 2.76, -4.3), (0, 2.60, -3.5), (0, 2.48, -2.65), (0, 2.48, -1.75), (0, 2.56, -.85), (0, 2.66, 0), (0, 2.62, .8), (0, 2.82, 1.42), (0, 3.20, 1.82), (0, 3.52, 2.08)]
THICK = (.03, .11, .20, .32, .47, .58, .60, .57, .47, .39, .35)


def _saurian() -> Geo:
    g = Geo()
    s_ = lambda p, r, seg=28: sweep(g, p, r, GREEN, 9, seg)
    s_(BACK, THICK, 32)
    g.ball((0, 2.38, .55), (.58, .66, .95), GREEN, 26, 18)
    top = [(0, 3.62, 1.90), (0, 3.68, 2.16), (0, 3.68, 2.48), (0, 3.60, 2.82), (0, 3.52, 3.16), (0, 3.44, 3.40), (0, 3.39, 3.50)]
    s_(top, (.24, .34, .33, .25, .215, .16, .05), 24)
    s_([(0, 3.46, 2.10), (0, 3.36, 2.40), (0, 3.27, 2.85), (0, 3.23, 3.18), (0, 3.25, 3.36)], (.22, .20, .155, .125, .05), 20)
    for s in (-1, 1):
        g.ball((s * .235, 3.90, 2.44), (.075, .085, .19), GREEN, 16, 10)       # brow
        g.ball((s * .25, 3.56, 2.10), (.10, .20, .24), GREEN, 16, 10)          # cheek
        g.ball((s * .095, 3.60, 3.38), (.05, .05, .07), GREEN, 12, 8)
        s_([(s * .34, 2.46, -.22), (s * .46, 2.08, .12), (s * .50, 1.72, .38), (s * .50, 1.34, .04), (s * .48, .94, -.26), (s * .49, .56, -.10), (s * .50, .22, .08)], (.56, .50, .31, .25, .140, .125, .145), 24)
        for a in (-.45, 0, .45):
            d = np.array([math.sin(a), 0, math.cos(a)])
            f = np.array([s * .50, .17, .10])
            s_([f, f + d * .24 - [0, .02, 0], f + d * .44 - [0, .09, 0]], (.115, .095, .070), 12)
        s_([(s * .40, 2.36, 1.14), (s * .52, 2.05, 1.40), (s * .46, 1.96, 1.72)], (.16, .105, .070), 14)
    return g


def _scales(v: np.ndarray, _: np.ndarray) -> np.ndarray:
    line = spline(BACK, 20)
    near = np.abs(v[:, 2][:, None] - line[:, 2][None]).argmin(1)
    up = (v[:, 1] - line[near, 1]) / np.interp(v[:, 2], [q[2] for q in BACK], THICK)
    n = noise2(v[:, 2] * 5, v[:, 1] * 5 + v[:, 0] * 5, 8)
    c = mix(GREEN, GREEN2, np.clip(up * .8 + .2 + (n - .5) * .6, 0, 1)[:, None])
    c = mix(c, BELLY, (np.clip(-up * 1.5 - .55, 0, 1) * (v[:, 1] > 1.2))[:, None])
    band = np.abs(np.sin(v[:, 2] * 4.2 + np.abs(v[:, 0]) * 1.2 + (n - .5) * 1.6)) ** 7 * np.clip(up + .55, 0, 1) * (v[:, 2] < 2.2)
    return mix(c, STRIPE, np.clip(band * 1.25, 0, 1)[:, None]) * (.82 + .3 * noise2(v[:, 2] * 22, v[:, 1] * 22 + v[:, 0] * 20, 3))[:, None]


def saurian_body() -> Body:
    return Body('saurian', _saurian(), .046, 6200, _scales)


def _mouth(b: Body) -> list[Piece]:
    top, low = Kit(), Kit()
    for s in (-1, 1):
        for i, z in enumerate(np.linspace(2.46, 3.36, 8)):
            w = np.interp(z, [2.4, 2.82, 3.16, 3.42], [.250, .200, .170, .110])
            y = np.interp(z, [2.4, 2.82, 3.16, 3.42], [3.50, 3.47, 3.40, 3.35])
            spike(top['bone'], (s * w, y, z), (s * w * .97, y - .12 - .04 * (i % 2), z - .03), .030, BONE, BONE, seg=5, sub=2)
            if i < 7:
                spike(low['bone'], (s * w * .80, y - .22, z - .05), (s * w * .84, y - .10, z - .07), .024, BONE, BONE, seg=5, sub=2)
        top['light'].ball((s * .290, 3.80, 2.52), (.032, .045, .055), hx('#ffd23a'), 10, 7)
        top['dark'].ball((s * .314, 3.80, 2.535), (.011, .038, .013), hx('#140a08'), 6, 5)
        for i in range(4):
            spike(top['horn'], (s * .24, 3.96 + .01 * i, 2.48 - .13 * i), (s * (.33 + .02 * i), 4.13 - .01 * i, 2.36 - .17 * i), .045 - .005 * i, hx('#c8a070'), BONE, seg=6, sub=2)
    return dressed(b, top, 'head') + dressed(b, low, 'jaw')


def _plumage(b: Body, n: int = 430) -> list[Piece]:
    """Teal feathers on neck and back, and a fan at the end of the tail."""
    rng = np.random.default_rng(5)
    line = spline(np.column_stack([BACK, THICK]), 24)
    m, i = len(line), np.arange(n)
    far = np.where(i < n * .62, .66 + .33 * rng.random(n), .03 + .42 * rng.random(n))
    far = np.where((far > .56) & (far < .74), far + .18, far)                  # free under the saddle
    j = (m * np.clip(far, 0, .99)).astype(int)
    at, r = line[j, :3], line[j, 3][:, None]
    a = rng.uniform(-1.15, 1.15, n)[:, None]
    d = unit(line[np.minimum(j + 2, m - 1), :3] - line[np.maximum(j - 2, 0), :3])
    up = unit(np.array([0, 1, 0]) - d * d[:, 1:2]); side = np.cross(d, up)
    out = up * np.cos(a) + side * np.sin(a)
    long = rng.uniform(.38, .66, n) * (1.25 - .4 * np.abs(a[:, 0])) * np.where(i < n * .62, 1, .9)
    t = rng.random((n, 1))
    root = at + out * r * .92
    locks = grown(root, -d * .9 + out * .42, out, long, 6, Style(.75, .55, .22, .8, .035, .04, .12, 4, 2), rng, b)          # soft plumes that lie along the back
    return [worn(b, cards(locks, long * .16, (mix(TEAL2, TEAL, t), mix(TEAL2, TEAL, .4 + .6 * t), mix(TEAL, hx('#ffe08a'), t * .9)), rng, (.25, .85, 1, .92, .45)), 6, 'feather', 'feather')]


def saurian(b: Body) -> list[Piece]:
    k = Kit()
    for z, y in ((1.26, 2.66), (-.66, 2.56)):
        a = np.linspace(-2.2, 2.2, 23)
        rows = [np.stack([0 * a, 0 * a + y, 0 * a + z + o], -1) for o in (.07, 0, -.07)]
        p, out = b.wrap(np.stack(rows), np.stack([np.stack([np.sin(a), np.cos(a), 0 * a], -1)] * 3), .055)
        sheet(k['leather'], p, LEATHER, out); rimmed(k['gold'], p, .016)
        for i in range(1, 22, 2):
            stud(k['gold'], p[1, i], out[1, i], .038)
    for s in (-1, 1):
        sweep(k['gold'], [(s * .20, 3.25, .95), (s * .38, 3.30, 1.55), (s * .30, 3.55, 2.20)], (.018,) * 3, GOLD, 6, 5)
    made = dressed(b, k)
    for s, mark in ((1, '+'), (-1, '-')):                                      # claws, and golden rings on the legs
        q, h, r = Kit(), Kit(), Kit()
        for a in (-.45, 0, .45):
            d = np.array([math.sin(a), 0, math.cos(a)]); f = np.array([s * .50, .10, .10]) + d * .46
            spike(q['horn'], f, f + d * .24 - [0, .07, 0], .060, hx('#3a2a2a'), hx('#8a6a58'), (0, .05, 0), 6, 3)
        for a in (-.05, .05):
            spike(h['horn'], (s * .46 + a, 1.96, 1.74), (s * .44 + a * 1.6, 1.80, 1.94), .034, hx('#3a2a2a'), seg=5, sub=2)
        a = np.linspace(0, math.tau, 17)
        for o in (0, .10):
            sweep(r['gold'], np.stack([s * .49 + np.cos(a) * .165, .58 + o + .35 * np.sin(a) * .1, -.09 - o * .3 + np.sin(a) * .165], -1), np.full(17, .026), GOLD, 1, 5)
        made += dressed(b, q, 'toe' + mark) + dressed(b, h, 'claw' + mark) + dressed(b, r, 'meta' + mark)
    return made + _throne(b, .48, 3.24, (TEAL, TEAL2), .05, 1.25, 2.55, (.638, 2.775, .573), (.52, -.62)) + _mouth(b) + _plumage(b)
