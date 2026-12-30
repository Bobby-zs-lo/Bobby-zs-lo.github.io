"""The guild's airship: a dark, slender hull under two sails built like a magpie's wings, held up by a ring of blue light."""
import math

import numpy as np

from hall import grid
from kit import feather
from shapes import Geo, hx, lathe, mix, sweep

HULL, HULL2, DECK = hx('#2a2f66'), hx('#171a3f'), hx('#5b3f4c')
TRIM, NAVY, SHEEN, GLOW = hx('#e0b25e'), hx('#141a40'), hx('#3f8fe0'), hx('#6fe6ff')


def airship() -> tuple:
    """Bow towards +x, about 8 long. Returns the ship and its lights."""
    w, light = Geo(), Geo()
    n, m = 25, 13
    x = np.linspace(-3.0, 3.6, n)
    t = (x + 3.0) / 6.6
    half = 1.08 * np.sin(math.pi * np.clip(t * .86 + .14, 0, 1)) ** .62
    edge = .10 + .85 * np.clip((t - .55) / .45, 0, 1) ** 2.2 + .75 * np.clip((.32 - t) / .32, 0, 1) ** 1.8
    keel = edge - (.25 + 1.20 * np.sin(math.pi * np.clip(t * .9 + .08, 0, 1)) ** .8)
    q = np.linspace(0, math.pi, m)
    for inner in (0, 1):
        k = 1 - .10 * inner
        v = np.stack([np.repeat(x, m), np.repeat(edge, m) - np.repeat((edge - keel) * k, m) * np.tile(np.sin(q) ** .62, n), np.repeat(half * k, m) * np.tile(np.cos(q) * (1 - .25 * np.sin(q) ** 4), n)], -1)
        band = np.tile(np.where(np.isin(np.arange(m), (2, m - 3)), 1, 0), n)[:, None]
        w.add(v, grid(n, m), DECK if inner else np.where(band == 1, TRIM, mix(HULL, HULL2, np.tile(np.sin(q), n)[:, None])), True).face(np.stack([np.zeros(n * m), -np.tile(np.sin(q), n), np.tile(np.cos(q), n)], -1) * (-1 if inner else 1))
    for s in (-1, 1):
        sweep(w, np.stack([x, edge + .02, s * half], -1), np.full(n, .070), TRIM, 1, 6)
        for i in range(3, n - 3, 2):                                           # lit portholes
            light.ball((x[i], edge[i] - .42, s * half[i] * .985), (.075, .075, .04), hx('#ffc766'), 12, 8)
    sweep(w, [(3.5, .85, 0), (4.05, 1.25, 0), (4.75, 1.25, 0), (5.5, .95, 0)], (.30, .30, .18, .01), hx('#f3eee2'), 9, 18)              # beaked figurehead
    w.ball((4.05, 1.32, 0), (.42, .36, .32), HULL2, 24, 18)
    for s in (-1, 1):
        light.ball((4.22, 1.42, s * .26), (.10, .035, .05), GLOW, 12, 8)
    for y, z, l in ((.95, 0, 2.6), (.75, .35, 2.1), (.75, -.35, 2.1)):         # tail
        feather(w, (-2.8, y, z), (-2.8 - l, y + .55, z * 2.0), .30, (0, 1, .15), NAVY, SHEEN, (.35, .72), 14, 10)
    w.tube((.1, -.2, 0), (-.25, 5.2, 0), .12, .06, DECK, 12)
    w.ball((-.26, 5.3, 0), .13, TRIM, 14, 10)
    for s in (-1, 1):                                                          # wing sails
        for k in range(8):
            u = k / 7
            root = np.array([-.02 - .20 * u, 4.7 - 3.1 * u, s * .10])
            a = 1.02 - 1.05 * u
            tip = root + np.array([-math.cos(a) * 1.0 - .4, math.sin(a) * 1.05 + .12, s * .62]) * (3.4 - 1.3 * u)
            feather(w, root, tip, .40, (0, .25, s), NAVY, SHEEN, (.32, .72) if k < 6 else None, 16, 12)
        sweep(w, [(.1, 1.2, s * .12), (.35, 3.0, s * .22), (-.2, 4.9, s * .10)], (.07, .07, .05), TRIM, 8, 10)
        w.tube((-.25, 5.0, 0), (3.2, .95, s * .35), .018, .018, TRIM, 6); w.tube((-.25, 5.0, 0), (-2.6, .85, s * .5), .018, .018, TRIM, 6)
    for px, r in ((-1.55, 1.02), (1.65, .92)):                                 # rings of light under the hull
        light.torus((px, -1.25, 0), r, .055, GLOW, 60, 10); light.torus((px, -1.40, 0), r * .68, .035, GLOW, 50, 8)
        w.torus((px, -1.18, 0), r, .05, TRIM, 60, 8)
    lathe(light, [(.001, 1.62), (.14, 1.70), (.16, 1.95), (.001, 2.08)], hx('#ffc766'), 14, (-2.75, 0, 0))
    lathe(w, [(.17, 1.98), (.21, 2.02), (.03, 2.24)], TRIM, 14, (-2.75, 0, 0)); w.tube((-2.75, .8, 0), (-2.75, 1.64, 0), .035, .035, TRIM, 8)
    return w, light
