"""The two storeys of one bay: the great window with its deep frame below, the gallery, and the night window above it."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from mesh import DEEP, GILT, INDIGO, PALE, Build, band, ledge, on_wall
from plan import DOOR_SPRING, DOOR_WIDE, GALLERY, GLASS, HIGH, RADIUS, RECESS, RIBS, SILL, SLOPE, SPRING, UPPER_HIGH, UPPER_SILL, UPPER_WIDE, WIDE, arch

STONE, SHADE, LIGHT, GOLD = (INDIGO, 'stone'), (DEEP, 'stone'), (PALE, 'stone'), (GILT, 'gold')
RAIL = hx('#8f8cc4')


def around(b: Build, hole: np.ndarray, foot: float, top: float, half: float, out: float = 0.0, rows: int = 9) -> None:
    """The face of the wall around an opening. hole: its outline with heights in the hall."""
    n = len(hole)
    share = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(hole, axis=0), axis=1))])
    share /= share[-1]
    left = np.interp(share, [0, .28, .72, 1], [0, 1, 2, 3])
    rim = np.stack([np.interp(left, [0, 1, 2, 3], [-half, -half, half, half]), np.interp(left, [0, 1, 2, 3], [foot, top, top, foot])], -1)
    rim[0], rim[-1] = (-half, hole[0, 1]), (half, hole[-1, 1])
    k = np.linspace(0, 1, rows)[None, :, None]
    p = hole[:, None] * (1 - k) + rim[:, None] * k
    b.sheet(on_wall(p[..., 0], p[..., 1], np.full((n, rows), out)), INDIGO)
    if hole[0, 1] > foot:
        x, y = np.meshgrid(np.linspace(-half, half, 15), np.linspace(foot, hole[0, 1], 4), indexing='ij')
        b.sheet(on_wall(x, y, np.full(x.shape, out)), INDIGO)


def outline(wide: float, spring: float, grow: float, foot: float) -> np.ndarray:
    return np.array(arch(wide, spring, grow)) + [0, foot]


def crockets(b: Build, wide: float, spring: float, foot: float, grow: float, out: float, size: float) -> None:
    """Gilded buds climb along the arch, and a cross-shaped flower stands on its point."""
    line = outline(wide, spring, grow, foot)
    curve = line[2:-2]
    far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(curve, axis=0), axis=1))])
    for t in np.linspace(.06, .94, 17):
        if abs(t - .5) < .04:
            continue
        x, y = (np.interp(t * far[-1], far, curve[:, k]) for k in (0, 1))
        b.turned([(0, -size * .5), (size * .62, 0), (size * .30, size * .55), (0, size * .95)], (x, y, -(RADIUS - out)), GILT, 'gold', 6)
    x, y = curve[len(curve) // 2]
    b.turned([(.05, -.1), (.05, size * 1.2), (size * 1.1, size * 2.0), (size * .35, size * 2.7), (size * .5, size * 3.1), (0, size * 4.6)], (x, y, -(RADIUS - out)), GILT, 'gold', 8, (4, .35))


def lower(b: Build) -> None:
    """The window storey, up to the gallery."""
    half = RADIUS * SLOPE
    rings = [(outline(WIDE, SPRING, g, SILL), o) for g, o in ((1.02, 0), (1.02, .16), (.86, .16), (.80, 0), (.80, -.26), (.54, -.26), (.54, -.55), (.28, -.55), (.28, -.84), (.03, -.84), (.03, -GLASS - .05))]
    band(b, rings, (LIGHT, LIGHT, SHADE, STONE, STONE, STONE, SHADE, STONE, STONE, SHADE))
    around(b, outline(WIDE, SPRING, 1.02, SILL), 0, 12.0, half)
    for grow, out, thick, (color, kind) in ((.80, -.02, .075, GOLD), (.54, -.28, .11, LIGHT), (.28, -.57, .085, GOLD), (.05, -.88, .055, GOLD)):
        line = outline(WIDE, SPRING, grow, SILL)
        b.rod(on_wall(line[:, 0], line[:, 1], np.full(len(line), out)), thick, color, kind)
    crockets(b, WIDE, SPRING, SILL, 1.06, .10, .15)
    w = WIDE / 2 + 1.02
    for (o0, y0), (o1, y1), color, kind in (((-GLASS, SILL + .02), (.30, SILL - .06), PALE, 'stone'), ((.30, SILL - .06), (.30, SILL - .18), GILT, 'gold'), ((.30, SILL - .18), (.06, SILL - .38), PALE, 'stone')):
        x = np.linspace(-w, w, 15)
        b.sheet(on_wall(np.stack([x, x], 1), np.array([[y0, y1]]).repeat(15, 0), np.array([[o0, o1]]).repeat(15, 0)), color, kind)
    for i in range(7):                                                            # quatrefoils under the sill
        c, a = -2.55 + .85 * i, np.linspace(0, math.tau, 33)
        r = .19 + .055 * np.abs(np.cos(2 * a))
        b.rod(on_wall(c + r * np.sin(a), .40 + r * np.cos(a), np.full(33, .02)), .024, around=5)
    ledge(b, ((.16, 0), (.16, .10), (.05, .16), (0, .16)), (LIGHT, LIGHT, LIGHT))
    for side in (-1, 1):                                                          # a round with a star in both corners over the arch
        a, cx, cy = np.linspace(0, math.tau, 29), side * 3.12, 10.62
        b.rod(on_wall(cx + .56 * np.sin(a), cy + .56 * np.cos(a), np.full(29, .03)), .055, around=6)
        star = .43 * (.34 + .66 * np.abs(np.cos(a * 2)) ** 5)
        k = np.linspace(0, 1, 3)[:, None]
        b.sheet(on_wall(cx + k * star * np.sin(a), cy + k * star * np.cos(a), .10 * (1 - k) + .012), GILT, 'gold')


def gallery(b: Build) -> None:
    """A row of small arches carries it; stone posts and a golden rail stand at its edge."""
    ledge(b, ((0, 12.0), (.10, 12.04), (.10, 12.14), (.03, 12.18), (.03, 12.42)), (GOLD, GOLD, GOLD, SHADE))
    n, wide = 13, RADIUS * SLOPE * 2 / 13
    for i in range(n):
        c, t = -RADIUS * SLOPE + wide * (i + .5), np.linspace(0, 1, 9)
        x, up = (t - .5) * wide, .34 * (1 - np.abs(2 * t - 1) ** 2.2)
        b.sheet(on_wall(np.stack([c + x, c + x], 1), np.stack([12.30 + up, np.full(9, 12.72)], 1), np.stack([np.full(9, .42)] * 2, 1)), PALE)
        b.sheet(on_wall(np.stack([c + x, c + x], 1), np.stack([12.30 + up, 12.30 + up], 1), np.stack([np.full(9, 0), np.full(9, .42)], 1)), DEEP, look=(0, 0, -12))
    ledge(b, ((.42, 12.72), (.70, 12.80), (.98, 12.88), (.98, 12.98), (1.16, 13.02), (1.16, 13.12), (1.02, GALLERY), (-RECESS, GALLERY)), (STONE, STONE, GOLD, LIGHT, LIGHT, LIGHT, STONE))
    for x in np.linspace(-.945, .945, 19) * (RADIUS - 1.0) * SLOPE:
        b.turned([(.075, 0), (.075, .06), (.035, .12), (.075, .40), (.032, .62), (.06, .86), (.075, .90)], (x, GALLERY, -(RADIUS - 1.0)), RAIL, 'stone', 7)
    ledge(b, ((.88, 14.05), (.88, 14.19), (1.0, 14.24), (1.12, 14.19), (1.12, 14.05)), (LIGHT, GOLD, GOLD, LIGHT))


def upper(b: Build) -> None:
    """The night window behind the gallery, and the wall up to the vault."""
    back, half = -RECESS, (RADIUS + RECESS) * SLOPE
    spring = UPPER_HIGH - UPPER_WIDE * math.sqrt(3) / 2
    rings = [(outline(UPPER_WIDE, spring, g, UPPER_SILL), back + o) for g, o in ((.60, 0), (.60, -.22), (.32, -.22), (.32, -.46), (.03, -.46), (.03, -.66))]
    band(b, rings, (STONE, STONE, SHADE, STONE, SHADE))
    around(b, outline(UPPER_WIDE, spring, .60, UPPER_SILL), GALLERY, 25.4, half, back)
    for grow, out, thick in ((.60, -.02, .06), (.32, -.25, .075), (.05, -.50, .045)):
        line = outline(UPPER_WIDE, spring, grow, UPPER_SILL)
        b.rod(on_wall(line[:, 0], line[:, 1], np.full(len(line), back + out)), thick)
    x = np.linspace(-UPPER_WIDE / 2 - .6, UPPER_WIDE / 2 + .6, 9)
    b.sheet(on_wall(np.stack([x, x], 1), np.array([[UPPER_SILL + .02, UPPER_SILL - .10]]).repeat(9, 0), np.array([[back - .66, back + .16]]).repeat(9, 0)), PALE)
    for side in (-1, 1):                                                          # the piers that carry the vault stand in front of the upper wall
        edge = side * np.array([1.0, .86, .86])
        o = np.array([.05, .05, back])
        for k in range(2):
            y = np.linspace(GALLERY, RIBS + 1.6, 12)
            p = on_wall((edge[k:k + 2] * (RADIUS - o[k:k + 2]) * SLOPE)[None].repeat(12, 0), y[:, None].repeat(2, 1), o[None, k:k + 2].repeat(12, 0))
            b.sheet(p, INDIGO, look=(0, 16, 0) if k == 0 else (0, 16, -RADIUS))


def panes(b: Build, wide: float, spring: float, foot: float, out: float, high: float) -> None:
    """One sheet of glass; its second coordinates are the place in the picture."""
    line = outline(wide, spring, 0, 0)
    half = len(line) // 2
    left, right = line[:half + 1], line[half:][::-1]
    x, y = np.stack([left[:, 0], right[:, 0]], 1), np.stack([left[:, 1], right[:, 1]], 1)
    k = np.linspace(0, 1, 5)[None]
    x, y = x[:, :1] * (1 - k) + x[:, 1:] * k, y[:, :1] * (1 - k) + y[:, 1:] * k
    b.sheet(on_wall(x, y + foot, np.full(x.shape, out)), np.ones(3), 'glass', uv=np.stack([x / wide + .5, y / high], -1))


def doorway(b: Build) -> None:
    """Instead of a window: the wall around the doors, as seen from inside."""
    hole = lambda grow: outline(DOOR_WIDE, DOOR_SPRING, grow, 0)
    band(b, [(hole(g), o) for g, o in ((.70, 0), (.70, -.30), (.24, -.30), (.24, -1.05))], (STONE, STONE, SHADE))
    around(b, hole(.70), 0, 12.0, RADIUS * SLOPE)
    line = hole(.70)
    b.rod(on_wall(line[:, 0], line[:, 1], np.full(len(line), .02)), .09)
