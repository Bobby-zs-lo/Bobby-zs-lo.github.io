"""Cloth that falls in folds, hoods, arms, and the visitor who opens the hall: an original character without a face, it could be
anybody. One unit is the height of the figure, who looks to +z."""
from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from dataclasses import dataclass

import numpy as np
from geo import hx, mix
from mesh import GILT, Build
from shapes import spline

WINE, WINE_DARK, BOOT, GLOVE, NIGHT = hx('#a01c3c'), hx('#3a0a22'), hx('#2a1a22'), hx('#4a2c30'), hx('#05040c')
FOLDS = 9
Row = tuple[float, float, float, float, float]        # height, half width, half depth, depth of the folds, middle z


def drape(b: Build, rows: Sequence[Row], light: np.ndarray, dark: np.ndarray, kind: str, around: int = 72, sub: int = 3, folds: int = FOLDS) -> np.ndarray:
    """Cloth around a body. Gives back the line of its hem."""
    a, s = np.linspace(0, math.tau, around + 1), spline(rows, sub)
    p, c = [], []
    for y, rx, rz, deep, cz in s:
        wave = np.abs(np.cos((a * folds + 1.3 * np.sin(a * 3 + y * 5)) / 2)) ** .7
        k = 1 + deep * (wave - .5) * 2
        p.append(np.stack([np.sin(a) * rx * k, np.full(around + 1, y), cz + np.cos(a) * rz * k], -1))
        c.append(mix(dark, light, np.clip(.18 + .85 * wave * min(1, .35 + deep * 9), 0, 1)[:, None]))
    b._outward(np.stack(p), np.stack(c), kind, np.array([0, float(s[:, 0].mean()), float(s[:, 4].mean())]))
    return p[-1]


def hem(b: Build, line: np.ndarray, thick: float, lift: float = 0.0, inwards: float = 1.0, color: np.ndarray = GILT) -> None:
    b.rod((line * [inwards, 1, inwards] + [0, lift, 0])[:-1], thick, color, 'gold', 5, closed=True)


def hood(b: Build, light: np.ndarray, kind: str, tip: float = .080, face: float = 1.0) -> None:
    """A deep hood that ends in a soft point behind."""
    u, v = np.meshgrid(np.linspace(0, math.tau, 33), np.linspace(.02, math.pi - .55, 18), indexing='ij')
    n = np.stack([np.sin(v) * np.sin(u), np.cos(v), np.sin(v) * np.cos(u)], -1)
    back = np.clip(n @ np.array([0, .34, -.94]), 0, 1)
    p = np.array([0, .940, -.008]) + n * [.079, .094, .090] + (back ** 9 * tip)[..., None] * [0, .15, -1.0] - (back ** 3 * .012)[..., None] * [0, 1, 0]
    b._outward(p.transpose(1, 0, 2), np.asarray(light) * (.86 + .14 * np.cos(u * 4).T[..., None]), kind, np.array([0, .94, -.02]))
    a, k = np.meshgrid(np.linspace(0, math.tau, 25), np.linspace(0, 1, 4), indexing='ij')
    b.sheet(np.stack([np.sin(a) * .055 * k * face, .934 + np.cos(a) * .069 * k * face, .094 - .022 * np.cos(a) * k - .012 * k ** 4], -1), NIGHT, 'dark', look=(0, .9, 9))
    a = np.linspace(0, math.tau, 33)[:-1]
    b.rod(np.stack([np.sin(a) * .058 * face, .935 + np.cos(a) * .073 * face, .082 - .024 * np.cos(a)], -1), .0056, closed=True, around=6)


def limb(b: Build, points: Sequence[Sequence[float]], radii: Sequence[float], color: np.ndarray, kind: str, sub: int = 4, around: int = 10) -> None:
    line = spline(np.column_stack([np.asarray(points, float), radii]), sub)
    b.rod(line[:, :3], line[:, 3], color, kind, around)


# ── the visitor ──────────────────────────────────────────────────────────────
@dataclass(frozen=True)
class Pose:
    """Lean of the body, how far the cloak trails, height of its hem, how much it hangs to the side, how high the body is, place and lift of both feet, and whether the hands are out."""
    lean: float = .0
    trail: float = .05
    hem: float = .034
    side: float = .0
    up: float = .0
    feet: tuple[tuple[float, float, float], ...] = ((.055, 0, 0), (-.055, .02, 0))
    push: bool = False


STRIDE = .175
POSES = {'stand': Pose(), 'push': Pose(.27, .15, .030, feet=((.070, .06, 0), (-.075, -.27, .035)), push=True),
         'walk-0': Pose(.05, .16, .080, .010, -.010, ((.050, STRIDE, .004), (-.050, -STRIDE, .050))), 'walk-1': Pose(.05, .14, .070, .004, .006, ((.050, .0, 0), (-.050, -.01, .070))),
         'walk-2': Pose(.05, .16, .080, -.010, -.010, ((.050, -STRIDE, .050), (-.050, STRIDE, .004))), 'walk-3': Pose(.05, .14, .070, -.004, .006, ((.050, -.01, .070), (-.050, .0, 0)))}


def leg(b: Build, x: float, z: float, up: float, lean: float) -> None:
    limb(b, [(x * .9, .44, z * .15 + lean * .34), (x, .24, z * .45 + .03 + lean * .14), (x, .06 + up, z)], (.050, .040, .031), BOOT, 'cloth', 3, 9)
    limb(b, [(x, .075 + up, z - .012), (x, .028 + up * .7, z + .014), (x * 1.05, .020 + up * .2, z + .060), (x * 1.08, .017, z + .098)], (.034, .034, .026, .010), BOOT, 'cloth', 3, 9)


def arm(b: Build, side: int, push: bool) -> None:
    hand = (side * .140, .860, .285) if push else (side * .085, .62, .030)
    elbow = (side * .185, .755, .115) if push else (side * .095, .70, .005)
    limb(b, [(side * .10, .815, -.005), elbow, hand], (.050, .046, .040), WINE, 'cloth', 4, 10)
    ahead = np.array(hand) + ([0, .020, .040] if push else [0, -.01, .0])
    limb(b, [hand, ahead, ahead + ([0, .040, .012] if push else [0, -.012, 0])], (.024, .027, .016), GLOVE, 'cloth', 3, 8)
    a = np.linspace(0, math.tau, 17)[:-1]
    b.rod(np.stack([hand[0] + np.sin(a) * .041, hand[1] + np.cos(a) * .041, np.full(16, hand[2])], -1), .0055, closed=True, around=5)


def visitor(pose: Pose) -> Build:
    cloth, feet = Build((0, .5, 9)), Build((0, .5, 9))
    low = drape(cloth, [(.865, .045, .042, 0, 0), (.835, .104, .062, .01, 0), (.70, .124, .088, .05, -.006), (.45, .150, .126, .11, -.014), (.20, .182, .166, .16, -.020), (pose.hem, .206, .192, .18, -.024)], WINE, WINE_DARK, 'cloth')
    hem(cloth, low, .0066)
    hem(cloth, low, .0030, .034, .978)
    edge = drape(cloth, [(.880, .052, .048, 0, 0), (.850, .120, .076, .01, 0), (.785, .152, .102, .04, -.004), (.665, .178, .136, .10, -.010)], WINE * 1.12, WINE_DARK * 1.2, 'cloth')
    hem(cloth, edge, .0066)
    hood(cloth, WINE * 1.08, 'cloth')
    for side in (-1, 1):
        arm(cloth, side, pose.push)
    for x, z, up in pose.feet:
        leg(feet, x, z, up, pose.lean)

    def flow(v: np.ndarray) -> np.ndarray:
        t = np.clip((.72 - v[:, 1]) / .68, 0, 1) ** 1.7
        return v + np.stack([.018 * t * np.sin(v[:, 2] * 18 + 1) + pose.side * (.4 + t), np.full(len(v), pose.up) * (1 - t), pose.lean * (v[:, 1] - .10) - (pose.trail + pose.lean * .5) * t], -1)
    return bent(cloth, flow).put(feet, lambda v: v)


def bent(b: Build, flow: Callable[[np.ndarray], np.ndarray]) -> Build:
    """The same sheets in another shape; their directions follow."""
    out, h = Build(b.look), 1e-3
    for p, n, c, t, uv in b.parts:
        side = np.cross(n, np.where(np.abs(n[:, :1]) < .9, [[1., 0, 0]], [[0, 1., 0]]))
        across = np.cross(n, side)
        now = flow(p)
        way = np.cross((flow(p + side * h) - now) / h, (flow(p + across * h) - now) / h)
        out.parts.append((now, way / np.maximum(np.linalg.norm(way, axis=1, keepdims=True), 1e-9), c, t, uv))
    return out
