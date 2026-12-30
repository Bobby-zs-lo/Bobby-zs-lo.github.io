"""A broken pillar and drifting rocks for the arena high above the abyss. The floor itself is laid by the scene."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import Kit
from geo import hx, mix, noise2
from shapes import Geo, cut, lathe

STONE, STONE2 = hx('#8f86b8'), hx('#3a3360')


def pillar(low: bool) -> Kit:
    """A fluted pillar in two pieces: the stump that stays, or the shaft that falls. Origin at its foot."""
    k, seg = Kit(), cut(28, 14)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    flute = 1 - .07 * (np.cos(a * 7) > .2)
    ragged = .35 * noise2(np.cos(a) * 2 + 3, np.sin(a) * 2 + 3, 4) + .12 * np.sin(a * 5)
    ends = (np.full(seg, .5), 2.3 + ragged) if low else (2.3 + ragged, 6.4 + ragged[::-1] * 1.2)
    rows = [np.stack([np.sin(a) * .62 * flute, ends[0] + (ends[1] - ends[0]) * t, np.cos(a) * .62 * flute], -1) for t in np.linspace(0, 1, 5)]
    v = np.vstack([*rows, rows[0].mean(0), rows[-1].mean(0) - [0, .12, 0]])
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(4) for j in range(seg)]
    f += [[5 * seg, (j + 1) % seg, j] for j in range(seg)] + [[5 * seg + 1, 4 * seg + j, 4 * seg + (j + 1) % seg] for j in range(seg)]
    shade = np.clip((v[:, 1:2] - .2) / 5, 0, 1)
    k['stone'].add(v, f, mix(STONE2, STONE, .35 + .65 * shade), False)
    if low:
        lathe(k['stone'], [(0, 0), (.98, 0), (1.0, .16), (.90, .24), (.78, .28), (.80, .40), (.66, .52), (0, .52)], STONE, 20)
        lathe(k['gold'], [(.70, .50), (.74, .56), (.66, .62)], hx('#c98a3c'), 20)
    return k


def rock(seed: int) -> Geo:
    """A lump of broken floor, flat on top so that one can stand on it. About two wide."""
    g, rng = Geo(), np.random.default_rng(seed)
    n = 9
    a = np.linspace(0, math.tau, n, endpoint=False) + rng.uniform(-.2, .2, n)
    r = rng.uniform(.80, 1.12, n)
    rows = [np.stack([np.sin(a) * r * w, np.full(n, y) + rng.uniform(-.06, .06, n) * (y < 0), np.cos(a) * r * w], -1) for w, y in ((.92, .0), (1.0, -.14), (.86, -.52), (.50, -.95))]
    v = np.vstack([*rows, [[0, 0, 0]], [[rng.uniform(-.2, .2), -1.5, rng.uniform(-.2, .2)]]])
    f = [[i * n + j, (i + 1) * n + j, (i + 1) * n + (j + 1) % n, i * n + (j + 1) % n] for i in range(3) for j in range(n)]
    f += [[4 * n, j, (j + 1) % n] for j in range(n)] + [[4 * n + 1, 3 * n + (j + 1) % n, 3 * n + j] for j in range(n)]
    c = mix(STONE2, STONE, np.clip(1 + v[:, 1:2] * .75, 0, 1))
    g.add(v, f, c, False)
    return g


def parts() -> dict[str, Kit]:
    out = {'pillar-low': pillar(True), 'pillar-high': pillar(False)}
    for i in range(3):
        k = Kit(); k['stone'] = rock(11 + i)
        out[f'rock-{i}'] = k
    return out
