"""Parts of the six wings: one feather that the scene bends and lays a hundred and seventy times, and the arms that carry them.

Every arm runs along +y from its joint and is stretched by the scene to the length it needs (src/angel/mech.ts). Left side."""
from __future__ import annotations

import numpy as np
from duel.kit import GOLD, Kit
from shapes import Geo

from .hard import AQUA, GREY, IRON, IRON2, NAVY, SONG, WHITE, fin, limb, slab

LINK, ARM, SMALL = 1.0, 1.6, 1.0            # lengths of the models, as in src/angel/mech.ts
ROWS, ACROSS = 9, np.array([-1, -.10, 0, .10, 1])


def feather() -> Geo:
    """A feather of length and half width 1 that lies in x and y. The scene gives it its size, its bow and its colour."""
    t = np.append(np.linspace(0, .88, ROWS - 2), (.95, 1.0))[:, None]
    shape = np.interp(t, (0, .10, .30, .62, .82, .93, 1), (.34, .62, .92, 1.0, .76, .42, .02))
    x = ACROSS[None] * shape
    z = np.array([-.10, .22, .34, .22, -.10])[None] * shape
    p = np.stack([x, np.broadcast_to(t, x.shape), z], -1)
    tone = np.broadcast_to(np.array([.80, 1, .82, 1, .74])[None, :, None], p.shape)
    g = Geo()
    g.add(p.reshape(-1, 3), [[i * 5 + j, i * 5 + j + 1, (i + 1) * 5 + j + 1, (i + 1) * 5 + j] for i in range(ROWS - 1) for j in range(4)], tone.reshape(-1, 3), True)
    return g


def turbine(k: Kit, at: np.ndarray, r: float) -> None:
    """Round joint that faces the viewer, with a ring of light."""
    def disc(key: str, z0: float, z1: float, r0: float, r1: float, colour: np.ndarray, seg: int) -> None:
        k[key].tube(at + [0, 0, z0], at + [0, 0, z1], r * r0, r * r1, colour, seg)
    disc('iron', -.30, .34, 1, 1, IRON, 18); disc('trim', .30, .40, 1.10, .92, GOLD, 18); disc('iron', .36, .42, .74, .70, IRON2, 18)
    disc('song', .40, .435, .52, .50, SONG, 14); disc('iron', .42, .46, .34, .30, IRON2, 10)


def link() -> Kit:
    k = Kit()
    k['iron'].tube((0, 0, 0), (0, LINK, 0), .17, .20, IRON2, 9)
    turbine(k, np.array([0, LINK, 0]), .36)
    return k


def arm(w0: float, w1: float, gem: bool) -> Kit:
    """A long white plate with a golden edge and a blue inlay. The leading edge looks to the body (-x)."""
    k, long = Kit(), ARM
    slab(k, 'armor', [(-w0 * .55, .18), (-w0 * .80, long * .30), (-w1 * .85, long * .86), (0, long * 1.06), (w1 * .72, long * .80), (w0 * .72, long * .24), (w0 * .40, .10)], (-.10, .26), WHITE, cut=.06, lean=(.10, 0),
         lines=(((-w0 * .1, long * .20), (-w1 * .1, long * .78)), ((-w0 * .1, long * .45), (w0 * .60, long * .38))))
    slab(k, 'trim', [(-(w0 * .55 + .15), .10), (-(w0 * .80 + .20), long * .34), (-(w1 * .85 + .14), long * .92), (-w1 * .5, long * 1.10), (-w1 * .70, long * .82), (-w0 * .70, long * .30)], (-.12, .33), GOLD, cut=.04)
    slab(k, 'navy', [(-w0 * .28, long * .28), (w0 * .04, long * .34), (-w1 * .10, long * .72), (-w1 * .42, long * .70)], (.0, .30), NAVY, cut=.03, lean=(.10, 0))
    if gem:
        k['gem'].ball((0, long, .32), (.12, .12, .07), AQUA, 12, 7)
    return k


def small(r: float) -> Kit:
    """The short arm of a small wing."""
    k = Kit()
    limb(k, 'armor', [(SMALL * 1.05, r * .3, r * .5), (SMALL * .6, r * 1.3, r), (0, r, r)], WHITE, GREY)
    fin(k, 'trim', (-r * .9, .05, .05), (-r * .5, SMALL * 1.15, .05), r * .5, r * .5, GOLD)
    return k


def parts() -> dict[str, Kit]:
    return {'link': link(), 'inner': arm(.46, .40, True), 'outer': arm(.42, .10, False), 'middle': small(.13), 'hip': small(.10)}
