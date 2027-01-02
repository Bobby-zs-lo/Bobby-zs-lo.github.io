"""The sea dragon of the drowned world: a long body, webs of light between its spines, horns of coral. It swims over the road.
Joints as in src/rider/skeletons.json, front is +z."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, spike, unit
from geo import Geo, hx, mix, noise2
from rider import rig
from rider.hair import Style, cards, grown, worn
from rider.skin import Body, Piece, belt, dressed, hem, line_through, piece, rimmed, sheet, stud
from shapes import grid_faces, spline, sweep

DEEP, SEA, PEARL, ROSE, GLOW = hx('#0c3a78'), hx('#18a8b8'), hx('#f6ead8'), hx('#ff7ab0'), hx('#7ffff0')
CORAL, VIOLET, VIOLET2 = hx('#ff8a6a'), hx('#7a3ad0'), hx('#2c1262')
LINE = [(0, 1.20, -5.8), (0, 1.20, -4.8), (0, 1.20, -3.9), (0, 1.20, -3.0), (0, 1.20, -2.1), (0, 1.22, -1.2), (0, 1.25, -.30), (0, 1.25, .50), (0, 1.32, 1.15), (0, 1.84, 1.74), (0, 2.34, 2.06)]
THICK = (.03, .12, .20, .28, .36, .43, .48, .50, .44, .32, .27)


def _shape() -> Geo:
    g = Geo()
    s_ = lambda p, r, seg=26: sweep(g, p, r, SEA, 9, seg)
    s_(LINE, THICK, 30)
    s_([(0, 2.34, 1.96), (0, 2.46, 2.20), (0, 2.44, 2.50), (0, 2.34, 2.80), (0, 2.27, 3.05), (0, 2.25, 3.17)], (.22, .30, .27, .205, .165, .05), 22)
    s_([(0, 2.26, 2.10), (0, 2.16, 2.34), (0, 2.08, 2.66), (0, 2.07, 2.92)], (.17, .155, .115, .05), 18)
    for s in (-1, 1):
        g.ball((s * .17, 2.62, 2.38), (.075, .075, .17), SEA, 14, 10)
        g.ball((s * .21, 2.32, 2.16), (.09, .17, .19), SEA, 14, 10)
        g.ball((s * .085, 2.36, 3.02), (.05, .05, .07), SEA, 10, 8)
        s_([(s * .36, 1.14, .80), (s * .80, .98, .58), (s * 1.34, .76, .26), (s * 1.74, .68, -.08), (s * 2.10, .60, -.44)], (.20, .13, .085, .055, .014), 12)
        s_([(s * .28, 1.14, -1.55), (s * .62, 1.00, -1.84), (s * 1.05, .85, -2.20)], (.13, .07, .014), 10)
    return g


def _tones(v: np.ndarray, _: np.ndarray) -> np.ndarray:
    line = spline(np.column_stack([LINE, THICK]), 14)
    near = np.linalg.norm(v[:, None] - line[None, :, :3], axis=2).argmin(1)
    up = (v[:, 1] - line[near, 1]) / line[near, 3]
    n = noise2(v[:, 2] * 4, v[:, 1] * 4 + v[:, 0] * 4, 5)
    c = mix(SEA, DEEP, np.clip(up * .9 + .25 + (n - .5) * .7, 0, 1)[:, None])
    c = mix(c, PEARL, np.clip(-up * 1.6 - .55, 0, 1)[:, None])
    return mix(c, ROSE, (np.clip(np.sin(v[:, 2] * 5 + n * 3) * 2 - 1, 0, 1) * np.clip(.45 - np.abs(up), 0, 1))[:, None] * .9)


def dragon_body() -> Body:
    return Body('dragon', _shape(), .042, 6200, _tones, 6, 4)


def _web(b: Body, root: np.ndarray, tip: np.ndarray, waves: int, tones: tuple, w: np.ndarray, free: float = 1) -> Piece:
    """A skin between two lines, with a scalloped edge: thin, lit from inside."""
    n, rows = len(root), 5
    s, t = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, rows))
    short = 1 - .20 * np.abs(np.sin(s * math.pi * waves)) * t
    p = root[None] + (tip - root)[None] * (t * short)[..., None]
    rib = np.abs(np.cos(s * math.pi * waves)) ** 6
    c = mix(mix(tones[0], tones[1], t[..., None]), np.ones(3), rib[..., None] * .35)
    g = Geo(); g.add(p.reshape(-1, 3), grid_faces(rows, n), c.reshape(-1, 3), True)
    return piece(g, 'glow', 'feather', np.tile(w, (rows, 1)), t.reshape(-1) * free, 0)


def _fins(b: Body) -> list[Piece]:
    out = []
    line = spline(np.column_stack([LINE, THICK]), 16)
    for a, z, high, tones, n in ((.00, .46, .52, (VIOLET, GLOW), 15), (.50, .58, .44, (VIOLET, GLOW), 0), (.80, .985, .46, (VIOLET, GLOW), 7)):
        if not n:
            continue
        m = len(line)
        q = line[int(a * m):int(z * m)][::3]
        d = unit(np.gradient(q[:, :3], axis=0)); up = unit(np.array([0, 1, 0]) - d * d[:, 1:2])
        long = high * np.sin(np.linspace(.25, math.pi - .1, len(q))) ** .7
        root = q[:, :3] + up * q[:, 3:4] * .86
        out.append(_web(b, root, root + up * long[:, None] - d * long[:, None] * .75, n, tones, rig.borrowed(b.bones, b.mesh[0], root), .5))
    for s in (-1, 1):                                                          # the great fins, and the sails on the tail
        for arm, back, waves, tones in ((((.36, 1.12, .80), (.80, .98, .58), (1.34, .76, .26), (1.74, .68, -.08), (2.10, .60, -.44)), ((.44, .98, -.70), (.86, .78, -.92), (1.34, .60, -1.08), (1.76, .54, -1.05), (2.10, .58, -.62)), 7, (DEEP, GLOW)),
                                        (((.28, 1.12, -1.55), (.62, 1.0, -1.84), (1.05, .85, -2.20)), ((.24, 1.02, -2.5), (.55, .84, -2.72), (.98, .78, -2.55)), 4, (DEEP, ROSE))):
            a, c = (line_through((np.array(q) * [s, 1, 1]).tolist(), 22) for q in (arm, back))
            out.append(_web(b, a, c, waves, tones, rig.borrowed(b.bones, b.mesh[0], a), .6))
    end = np.array([0, 1.20, -5.35])                                           # two lobes at the end of the tail
    for s in (-1, 1):
        a = line_through([end + [0, 0, .5], end + [s * .30, .0, -.15], end + [s * .78, .05, -.95]], 14)
        c = line_through([end + [0, 0, -.30], end + [s * .12, 0, -.75], end + [s * .62, .04, -1.15]], 14)
        out.append(_web(b, a, c, 4, (DEEP, ROSE), np.tile(rig.rigid('dragon', 'tail6', 1), (14, 1)), .8))
    return out


def _head(b: Body) -> list[Piece]:
    k, jaw = Kit(), Kit()
    for s in (-1, 1):
        for path, r in (([(.13, 2.64, 2.22), (.30, 2.92, 1.98), (.40, 3.22, 1.66), (.38, 3.50, 1.42)], .060), ([(.28, 2.88, 2.00), (.48, 3.02, 1.90), (.62, 3.24, 1.80)], .036), ([(.38, 3.16, 1.72), (.55, 3.36, 1.58), (.60, 3.56, 1.50)], .030), ([(.19, 2.40, 2.06), (.40, 2.46, 1.78), (.52, 2.62, 1.46)], .045)):
            sweep(k['horn'], np.array(path) * [s, 1, 1], r * np.linspace(1, .18, len(path)), CORAL, 4, 7, lambda t, ring: np.tile(mix(CORAL, PEARL, t), (len(ring), 1)))
        k['light'].ball((s * .225, 2.56, 2.50), (.030, .040, .050), hx('#fff2a0'), 10, 7)
        k['dark'].ball((s * .247, 2.56, 2.515), (.010, .034, .012), hx('#06101c'), 6, 5)
        for i, z in enumerate(np.linspace(2.50, 3.06, 6)):
            w = np.interp(z, [2.4, 2.8, 3.1], [.20, .165, .10])
            spike(k['bone'], (s * w, 2.27, z), (s * w, 2.16 - .03 * (i % 2), z - .02), .022, PEARL, seg=5, sub=2)
        sweep(k['gold'], [(s * .17, 2.52, 2.16), (s * .25, 2.40, 2.44), (s * .16, 2.33, 2.82), (0, 2.42, 2.98)], (.016,) * 4, GOLD, 4, 5)
    rng, n = np.random.default_rng(2), 20                                      # whiskers
    side = np.where(np.arange(n) % 2 == 0, -1., 1.)
    root = np.stack([side * .11, 2.26 - .01 * np.arange(n) / n, np.full(n, 3.02)], -1)
    locks = grown(root, np.stack([side, .1 + 0 * side, -.2 + 0 * side], -1), np.tile([0., 1, 0], (n, 1)), rng.uniform(.9, 1.5, n), 11, Style(.12, .8, .7, 1.4, .03, .02, .4, 4, 3), rng, b)
    beard = worn(b, cards(locks, rng.uniform(.018, .028, n), (GOLD, GOLD, GLOW), rng), 11, 'glow', 'hair', ('head', 'nape', 'nape'))
    return dressed(b, k, 'head') + dressed(b, jaw, 'jaw') + [beard]


def _lanterns(b: Body) -> Kit:
    """Lights along its flanks, as fish of the deep have them."""
    k, line = Kit(), spline(np.column_stack([LINE, THICK]), 8)
    for i in range(6, len(line) - 6, 3):
        for s in (-1, 1):
            p = b.onto(np.array([line[i, :3] + [s * 1.2, -.02, 0]]), np.array([[-s, 0., 0]]))
            k['light'].ball(p[0][0], (.020 + .05 * line[i, 3],) * 3, GLOW, 7, 5)
    return k


def dragon(b: Body) -> list[Piece]:
    k, made = _lanterns(b), []
    p, out = belt(b, (1.02, .18), 1.27, (1.35, 1.35), 10, 25, .035)
    v = np.linspace(-1, 1, 25)[None, :]
    scale = np.abs(np.sin(v * 12) * np.sin(np.linspace(0, 1, 10)[:, None] * 9))
    sheet(k['cloth'], p, mix(VIOLET, VIOLET2, np.clip(scale + .5 * np.abs(v), 0, 1)[..., None]), out); rimmed(k['gold'], p, .018)
    for e in (0, -1):
        made += hem(b, line_through(p[:, e].tolist(), 25), .34, (VIOLET, VIOLET2), folds=4, rows=5, flare=.10, trim=.016)
    p, out = belt(b, (.98, .28), 1.27, (.85, .85), 7, 17, .070 + .045 * np.linspace(-1, 1, 7)[:, None] ** 2 * np.ones((1, 17)))
    sheet(k['leather'], p, mix(hx('#d8c8b0'), hx('#5a4460'), np.abs(np.linspace(-1, 1, 17))[None, :, None]), out); rimmed(k['gold'], p, .016)
    a = np.linspace(-1.5, 1.5, 11)                                             # the back of the saddle is a shell
    fan = np.stack([np.stack([np.sin(a) * .42 * r, 1.74 + .52 * r * np.cos(a * .72), .30 - .22 * r + 0 * a], -1) for r in (.25, .65, 1.0)])
    sheet(k['bone'], fan, mix(PEARL, ROSE, (np.abs(np.cos(a * 6)) * .5)[None, :, None]), np.array([0, .3, 1.]) + 0 * fan, .03); rimmed(k['gold'], fan, .018, sides='nwse')
    for z in (1.16, .06):
        t = np.linspace(-math.pi, math.pi, 27)
        rows = [np.stack([0 * t, 0 * t + 1.26, 0 * t + z + o], -1) for o in (.05, -.05)]
        q, n = b.wrap(np.stack(rows), np.stack([np.stack([np.sin(t), np.cos(t), 0 * t], -1)] * 2), .040)
        sheet(k['leather'], q, hx('#c8b49a'), n); rimmed(k['gold'], q, .014, sides='ns')
        for i in range(0, 26, 2):
            stud(k['gem'], (q[0, i] + q[1, i]) / 2, n[0, i], .034, PEARL)
    for s in (-1, 1):
        sweep(k['leather'], [(s * .38, 1.66, .55), (s * .53, 1.40, .50), (s * .575, 1.24, .46)], (.017,) * 3, hx('#8a7460'), 3, 5)
        k['gold'].box((s * .59, 1.20, .518), (.15, .022, .10), GOLD, bevel=.005)
    return made + dressed(b, k) + _head(b) + _fins(b)
