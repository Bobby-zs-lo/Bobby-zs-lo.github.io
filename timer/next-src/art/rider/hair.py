"""Hair that flows. A lock grows out of the skin, lies on the body, falls with its weight, streams back in the wind of the ride and waves
together with its neighbours; neighbours close up towards their tips. The shader splits every lock into strands of their own length."""
from __future__ import annotations

import math
from typing import NamedTuple

import numpy as np
from duel.kit import unit
from geo import mix, noise2
from mathutils import Vector
from rider import rig
from rider.skin import Body, Piece, piece

SEEDS = 8                                      # locks differ: the number of the lock stands in front of the point in uv.y
SHARE = .98
TURNS = 6.0                                    # how fast hair gives way to what pulls at it, per metre


class Style(NamedTuple):
    """How hair moves."""
    fall: float = .9                           # pull of the ground
    wind: float = .9                           # pull of the ride, backwards
    wave: float = .55
    waves: float = 1.3                         # waves along one lock
    lie: float = .012                          # so far above the skin,
    volume: float = .02                        # and the upper locks so much higher
    pinch: float = .5                          # how much neighbours close up
    clump: int = 5                             # locks that go together
    grain: float = 3.0                         # how quickly the waves change from place to place


class Locks(NamedTuple):
    line: np.ndarray                           # (locks, points, 3)
    out: np.ndarray


def _rest_on(body: Body, p: np.ndarray, d: np.ndarray, out: np.ndarray, lift: np.ndarray) -> None:
    """Hair slides over the skin and never goes through it."""
    for i in range(len(p)):
        at, n, _, far = body.tree.find_nearest(Vector(p[i]), .30)
        if at is None:
            continue
        n, at = np.array(n), np.array(at)
        gap = float((p[i] - at) @ n)
        if gap < lift[i]:
            p[i] = p[i] + n * (lift[i] - gap) * .7
            d[i] = unit(d[i] - n * min(0., float(d[i] @ n)))
        out[i] = unit(mix(out[i], n, .5 * max(0, 1 - far / .15)))


def _eased(line: np.ndarray, rounds: int = 3) -> np.ndarray:
    """Without kinks; roots and tips stay where they are."""
    for _ in range(rounds):
        line = np.concatenate([line[:, :1], line[:, 1:-1] * .5 + (line[:, :-2] + line[:, 2:]) * .25, line[:, -1:]], 1)
    return line


def _together(line: np.ndarray, root: np.ndarray, style: Style) -> np.ndarray:
    """Every lock leans towards the first one of its group."""
    guides = np.arange(0, len(root), style.clump)
    mine = guides[np.linalg.norm(root[:, None] - root[None, guides], axis=2).argmin(1)]
    t = np.linspace(0, 1, line.shape[1])[None, :, None] ** 1.6
    return line + (line[mine] - line) * style.pinch * t


def grown(root: np.ndarray, way: np.ndarray, out: np.ndarray, long: np.ndarray, m: int, style: Style, rng: np.random.Generator, body: Body | None = None) -> Locks:
    """root, way, out: where every lock starts, its first direction, and where its flat side looks."""
    n = len(root)
    p, d, o = root.copy(), unit(way), unit(np.broadcast_to(out, (n, 3))).copy()
    step = (np.broadcast_to(long, n) / (m - 1))[:, None]
    phase = math.tau * 1.4 * noise2(root[:, 2] * style.grain + 7, root[:, 1] * style.grain + root[:, 0] * style.grain, 3) + rng.normal(0, .30, n)
    pull, line, outs = np.array([0, -style.fall, -style.wind]), [p.copy()], [o.copy()]
    lift = style.lie + style.volume * rng.random(n)
    for i in range(1, m):
        a = (phase + math.tau * style.waves * i / (m - 1))[:, None]
        side = unit(np.cross(d, o))
        d = unit(d + (pull + side * np.cos(a) * style.wave * 2 + o * np.sin(a) * style.wave * .7) * step * TURNS)
        p = p + d * step
        if body:
            _rest_on(body, p, d, o, lift * min(1, i / (m - 1) * 3))
        o = unit(o - d * (o * d).sum(1, keepdims=True))
        line.append(p.copy()); outs.append(o.copy())
    return Locks(_together(_eased(np.stack(line, 1)), root, style), unit(_eased(np.stack(outs, 1))))


def cards(locks: Locks, wide: np.ndarray, tones: tuple, rng: np.random.Generator, shape: tuple = (.45, 1, 1, .85, .40), uneven: float = 1) -> tuple[tuple, np.ndarray]:
    """Flat bands along the locks: a mesh, and lock number and place along the lock for uv.y. tones: root, middle, tip; one each or one per lock.
    shape: width along the lock. uneven: how much one lock is lighter than the next."""
    line, out = locks
    n, m = line.shape[:2]
    t = np.linspace(0, 1, m)
    d = unit(np.gradient(line, axis=1))
    side = unit(np.cross(d, out))
    w = np.interp(t, np.linspace(0, 1, len(shape)), shape)[None, :] * np.broadcast_to(wide, n)[:, None]
    v = np.stack([line - side * w[..., None], line + side * w[..., None]], 2)
    face = np.cross(side, d)
    nrm = unit(np.stack([face - side * .55, face + side * .55], 2))            # a lock looks round
    c0, c1, c2 = (np.broadcast_to(q, (n, 3))[:, None] for q in tones)
    s = t[None, :, None]
    c = np.where(s < .5, mix(c0, c1, np.clip(s * 2, 0, 1) ** .8), mix(c1, c2, np.clip(s * 2 - 1, 0, 1))) * (1 + (rng.uniform(.84, 1.14, (n, 1, 1)) - 1) * uneven)
    one = np.array([[[i * 2, i * 2 + 2, i * 2 + 3], [i * 2, i * 2 + 3, i * 2 + 1]] for i in range(m - 1)]).reshape(-1, 3)
    tri = (one[None] + (np.arange(n) * m * 2)[:, None, None]).reshape(-1, 3)
    col = np.hstack([np.clip(c, 0, 1)[:, :, None].repeat(2, 2).reshape(-1, 3), np.zeros((n * m * 2, 1))])
    along = (rng.integers(0, SEEDS, n)[:, None] + SHARE * t[None])[:, :, None].repeat(2, 2).reshape(-1)
    return (v.reshape(-1, 3), nrm.reshape(-1, 3), col, tri), along


def worn(body: Body, lock: tuple[tuple, np.ndarray], m: int, finish: str = 'hair', kind: str = 'hair', chain: tuple[str, ...] = ()) -> Piece:
    """A lock moves like the skin at its root. chain: bones that take over one after the other towards the tip."""
    mesh, along = lock
    n, t = len(mesh[0]) // (m * 2), np.mod(along, 1) / SHARE
    if chain:
        k = np.clip(t * 1.15, 0, 1) * (len(chain) - 1)
        w = sum((np.clip(1 - np.abs(k - i), 0, 1)[:, None] * rig.rigid(body.frame, name, len(t)) for i, name in enumerate(chain)), np.zeros((len(t), body.bones.shape[1])))
    else:
        w = rig.borrowed(body.bones, body.mesh[0], mesh[0].reshape(n, m * 2, 3)[:, :2].mean(1)).repeat(m * 2, 0)
    return piece(mesh, finish, kind, w, along, np.tile([-1., 1.], len(along) // 2))


def tail(body: Body, at: np.ndarray, r: float, n: int, m: int, long: tuple[float, float], wide: tuple[float, float], tones: tuple, rng: np.random.Generator, finish: str = 'hair', kind: str = 'hair', chain: tuple[str, ...] = ('hips', 'tail', 'whip', 'whip'),
         style: Style = Style(1.0, .62, .34, 1.15, .015, .02, .42, 6, 9), full: float = .13, shape: tuple = (.5, 1, 1, .9, .42)) -> Piece:
    """A full tail: it leaves the dock in a bow, swells, and closes towards the end."""
    a, q = np.arange(n) * 2.399963, np.sqrt((np.arange(n) + .5) / n)
    ring = np.stack([np.cos(a), np.sin(a), 0 * a], -1)
    root = np.asarray(at) + ring * r * q[:, None]
    L = rng.uniform(*long, n)
    locks = grown(root, np.array([0, .30, -1.]) + ring * .25, ring + [0, .2, 0], L, m, style, rng, body)
    t = np.linspace(0, 1, m)[None, :, None]
    swell = np.sin(np.clip(t * 1.05, 0, 1) ** .75 * math.pi) * full
    locks = Locks(locks.line + ring[:, None] * [1, .55, 0] * swell * q[:, None, None], locks.out)
    return worn(body, cards(locks, rng.uniform(*wide, n), tones, rng, shape), m, finish, kind, chain)
