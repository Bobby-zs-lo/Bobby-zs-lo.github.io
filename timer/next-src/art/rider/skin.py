"""Bodies of animals with their bones, and what is laid on them: cloth and plates that fit."""
from __future__ import annotations

import math
from collections.abc import Callable
from typing import NamedTuple

import numpy as np
from bake import soften
from duel.kit import GOLD, unit
from geo import mix
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from rider import rig
from shapes import Geo, grid_faces, spline, sweep

# What the shaders of the scene must know about a surface (src/rider/scene/materials.ts): the number stands in uv.x, a second value in uv.y.
KIND = {'plain': 0, 'fur': 1, 'scale': 2, 'lava': 3, 'star': 4, 'hair': 5, 'cloth': 6, 'feather': 7, 'wood': 8, 'neon': 9, 'flame': 10, 'steam': 11}
KINDS = 12
ACROSS = .3
# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own.
FINISH = {'skin': 14, 'hide': 30, 'scale': 74, 'cloth': 12, 'leather': 40, 'gold': 118, 'iron': 92, 'steel': 104, 'brass': 114, 'dark': 46, 'bone': 54, 'horn': 60, 'hair': 34, 'feather': 26, 'wood': 44, 'wax': 70,
          'light': 255, 'glow': 210, 'gem': 200, 'fire': 255}


class Piece(NamedTuple):
    """Part of a mount, ready for the file."""
    pos: np.ndarray
    nrm: np.ndarray
    col: np.ndarray                          # rgb and finish
    tri: np.ndarray
    uv: np.ndarray                           # kind, and a place along a hair or how far a cloth hangs free
    bones: np.ndarray                        # share of every bone


def piece(mesh: tuple, finish: str, kind: str, bones: np.ndarray, along: np.ndarray | float = 0, across: np.ndarray | float = 0) -> Piece:
    """across: -1 to 1 from one edge of a lock to the other; it hides in the same number as the kind."""
    pos, nrm, col, tri = mesh if isinstance(mesh, tuple) else mesh.arrays()
    col = col.copy(); col[:, 3] = FINISH[finish] / 255
    if kind == 'cloth' and np.max(along) <= 1:
        along = np.minimum(along, .98)                                         # a whole number begins the next lock
    return Piece(pos, nrm, col, tri, np.stack([(KIND[kind] + ACROSS * np.broadcast_to(across, len(pos))) / KINDS, np.broadcast_to(along, len(pos))], -1), bones)


def joined(parts: list[Piece]) -> tuple:
    """One mesh for art/glb.py."""
    offset, tris = 0, []
    for p in parts:
        tris.append(p.tri + offset); offset += len(p.pos)
    return (*(np.vstack([p[i] for p in parts]) for i in range(3)), np.vstack(tris), np.vstack([p.uv for p in parts]), None, rig.packed(np.vstack([p.bones for p in parts])))


class Body:
    """A body of one skin. Things laid on it find its surface and its bones."""

    def __init__(self, frame: str, shape: Geo, voxel: float, triangles: int, paint: Callable | None = None, rounds: int = 5, sharp: float = 5, soft: int = 6) -> None:
        self.frame = frame
        pos, nrm, col, tri = soften(shape, voxel, triangles, soft)
        if paint:
            col = np.hstack([paint(pos, nrm), np.zeros((len(pos), 1))])
        self.mesh, self.bones = (pos, nrm, col, tri), rig.weights(frame, pos, tri, rounds, sharp)
        self.tree = BVHTree.FromPolygons(pos.tolist(), tri.tolist(), all_triangles=True)

    def skin(self, finish: str, kind: str) -> Piece:
        return piece(self.mesh, finish, kind, self.bones)

    def worn(self, g: Geo | tuple, finish: str, kind: str = 'plain', along: np.ndarray | float = 0) -> Piece:
        """Something on the skin; it moves like the skin below it."""
        mesh = g if isinstance(g, tuple) else g.arrays()
        return piece(mesh, finish, kind, rig.borrowed(self.bones, self.mesh[0], mesh[0]), along)

    def fixed(self, g: Geo | tuple, finish: str, bone: str, kind: str = 'plain', along: np.ndarray | float = 0) -> Piece:
        mesh = g if isinstance(g, tuple) else g.arrays()
        return piece(mesh, finish, kind, rig.rigid(self.frame, bone, len(mesh[0])), along)

    def onto(self, start: np.ndarray, way: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        """Where rays from outside first meet the skin, and how it faces there. Rays that miss end at their nearest point."""
        at, out = np.empty_like(start), np.empty_like(start)
        for i, (p, d) in enumerate(zip(start, way, strict=True)):
            hit = self.tree.ray_cast(Vector(p), Vector(d))
            if hit[0] is None:
                hit = self.tree.find_nearest(Vector(p))
            at[i], out[i] = hit[0], hit[1]
        return at, out

    def wrap(self, axis: np.ndarray, turn: np.ndarray, lift: np.ndarray | float, far: float = 3) -> tuple[np.ndarray, np.ndarray]:
        """A sheet laid around a line through the body. axis: a point on the line for every row and column (m, n, 3); turn: the way from it to the outside."""
        d = unit(turn)
        at, out = self.onto((axis + d * far).reshape(-1, 3), -d.reshape(-1, 3))
        m, n = axis.shape[:2]
        at, out = at.reshape(m, n, 3), out.reshape(m, n, 3)
        for _ in range(3):                                                     # the sheet does not show every dent of the skin
            soft = out.copy()
            soft[1:-1] += out[:-2] + out[2:]; soft[:, 1:-1] += out[:, :-2] + out[:, 2:]
            out = unit(soft)
        return at + out * (np.broadcast_to(lift, (m, n))[..., None]), out


def belt(body: Body, z: tuple[float, float], y: float, around: tuple[float, float], rows: int, cols: int, lift: np.ndarray | float, hem: Callable | None = None, lean: float = 0) -> tuple[np.ndarray, np.ndarray]:
    """A sheet over the back: from z[0] to z[1], from one side to the other. around: angles from straight up. hem(s -1..1) makes the lower edge longer at some places."""
    s, t = np.meshgrid(np.linspace(-1, 1, cols), np.linspace(0, 1, rows))
    a = np.where(s < 0, s * around[0], s * around[1])
    if hem is not None:
        a = a * hem(t)
    axis = np.stack([0 * a, np.full_like(a, y), z[0] + (z[1] - z[0]) * t + lean * np.abs(a)], -1)
    return body.wrap(axis, np.stack([np.sin(a), np.cos(a), 0 * a], -1), lift)


def sheet(g: Geo, p: np.ndarray, colour: np.ndarray, out: np.ndarray, back: float = 0) -> None:
    """Sheet through points (m, n, 3), with an under side if `back` says how thick it is."""
    m, n = p.shape[:2]
    c = np.broadcast_to(colour, p.shape).reshape(-1, 3)
    g.add(p.reshape(-1, 3), grid_faces(m, n), c, True).face(out.reshape(-1, 3))
    if back:
        g.add((p - out * back).reshape(-1, 3), grid_faces(m, n), c * .5, True).face(-out.reshape(-1, 3))


def stud(g: Geo, at: np.ndarray, out: np.ndarray, r: float, colour: np.ndarray = GOLD) -> None:
    """A rivet: four small faces that look round when they shine."""
    n = unit(out)
    x = unit(np.cross(n, [.31, .9, .22])); y = np.cross(n, x)
    g.add([at + n * r * .9, at + x * r, at + y * r, at - x * r, at - y * r], [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1]], colour, True)


def rimmed(g: Geo, p: np.ndarray, r: float, colour: np.ndarray = GOLD, sides: str = 'nesw', seg: int = 4, step: int = 1) -> None:
    """A bead along the edges of a sheet: n first row, s last row, w first column, e last column."""
    edges = {'n': p[0], 's': p[-1], 'w': p[:, 0], 'e': p[:, -1]}
    if sides == 'nesw':
        ring = np.vstack([p[0, ::step], p[1::step, -1], p[-1, ::-step][1:], p[::-step, 0][1:]])
        ring = np.vstack([ring, ring[:1]])
        ring = ring[np.append(np.linalg.norm(np.diff(ring, axis=0), axis=1) > 1e-6, True)]     # two equal points in a row have no direction
        sweep(g, ring, np.full(len(ring), r), colour, 1, seg)
        return
    for s in sides:
        q = edges[s][::step] if (len(edges[s]) - 1) % step == 0 else edges[s]
        sweep(g, q, np.full(len(q), r), colour, 1, seg)


def line_through(points: list, count: int) -> np.ndarray:
    """Points at even steps along a smooth curve."""
    c = spline(points, 12)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))])
    return np.stack([np.interp(np.linspace(0, s[-1], count), s, c[:, i]) for i in range(c.shape[1])], -1)


def striped(a: np.ndarray, b: np.ndarray, x: np.ndarray, sharp: float = 6) -> np.ndarray:
    """Two colours that take turns along x."""
    return mix(a, b, np.clip(.5 + np.sin(x * math.tau) * sharp, 0, 1)[..., None])


# Surfaces of a kit by name: how they shine, and their kind.
SURFACE = {'gold': ('gold', 'plain'), 'brass': ('brass', 'plain'), 'iron': ('iron', 'plain'), 'steel': ('steel', 'plain'), 'dark': ('dark', 'plain'), 'bone': ('bone', 'plain'), 'horn': ('horn', 'plain'), 'leather': ('leather', 'plain'),
           'cloth': ('cloth', 'cloth'), 'wood': ('wood', 'wood'), 'light': ('light', 'plain'), 'glow': ('glow', 'plain'), 'gem': ('gem', 'plain'), 'neon': ('light', 'neon'), 'fire': ('fire', 'lava'), 'hide': ('hide', 'plain'), 'wax': ('wax', 'plain')}


def dressed(body: Body, kit: dict, bone: str | None = None) -> list[Piece]:
    """Everything of a kit, laid on the skin, or fixed to one bone."""
    return [body.worn(g, *SURFACE[s]) if bone is None else body.fixed(g, SURFACE[s][0], bone, SURFACE[s][1]) for s, g in kit.items() if g.n]


def hem(body: Body, path: np.ndarray, long: float, tones: tuple, drop: tuple = (0, -.85, -.30), flare: float = .10, folds: float = 11, rows: int = 7, trim: float = .012, seed: float = 0, tips: float = .10) -> list[Piece]:
    """The free edge of a cloth hangs from a path and flies in the wind: its second coordinate says how freely."""
    n = len(path)
    middle = path.mean(0)
    out = unit((path - middle) * [1, 0, 1])
    s, t = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, rows))
    wave = np.sin(s * math.tau * folds + 1.4 * np.sin(s * 9 + seed) + seed)
    reach = long * (1 - tips * np.abs(np.sin(s * math.pi * folds * .5)))
    p = path[None] + out[None] * ((.012 + (.30 + .70 * (wave * .5 + .5)) * flare) * t ** .8)[..., None] + (reach * t)[..., None] * unit(np.array(drop, float))
    c = mix(tones[1], tones[0], np.clip(.35 + .65 * (wave * .5 + .5), 0, 1)[..., None])
    c = np.where((t > .999)[..., None], GOLD, c)
    g, bead = Geo(), Geo()
    sheet(g, p, c, out[None] + 0 * p)
    rimmed(bead, p, trim, sides='s', seg=4)
    w = rig.borrowed(body.bones, body.mesh[0], path)
    cloth = g.arrays()
    gold = bead.arrays()
    ring = np.argmin(((gold[0][:, None] - p[-1][None]) ** 2).sum(-1), 1)
    return [piece(cloth, 'cloth', 'cloth', np.tile(w, (rows, 1)), t.reshape(-1)), piece(gold, 'gold', 'cloth', w[ring], 1.0)]
