"""Bones of the mounts. src/rider/skeletons.json is the one list for the app and for Blender: here every point of a body gets the bones it hangs on."""
from __future__ import annotations

import json
import os
from functools import lru_cache
from typing import NamedTuple

import numpy as np
from mathutils.kdtree import KDTree

FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'rider', 'skeletons.json')
MOST = 3                                    # bones per point


class Bone(NamedTuple):
    name: str
    parent: int
    at: np.ndarray
    to: np.ndarray
    radius: float
    side: int


@lru_cache
def skeleton(frame: str) -> tuple[Bone, ...]:
    """In the order of src/rider/skeleton.ts: a star in a name stands for the left (+) and the right (-) of a pair."""
    with open(FILE, encoding='utf8') as f:
        rows = json.load(f)[frame]
    bones: list[Bone] = []
    for key, (parent, at, to, radius) in rows['bones'].items():
        for mark, side in ((('+', 1), ('-', -1)) if key.endswith('*') else (('', 1),)):
            flip = np.array([side, 1, 1]) * rows['size']
            mother = -1 if parent is None else next(i for i, b in enumerate(bones) if b.name == parent.replace('*', mark))
            bones.append(Bone(key.replace('*', mark), mother, np.array(at) * flip, np.array(to) * flip, radius * rows['size'], side if key.endswith('*') else 0))
    return tuple(bones)


def number(frame: str, name: str) -> int:
    return next(i for i, b in enumerate(skeleton(frame)) if b.name == name)


def _near(p: np.ndarray, b: Bone) -> np.ndarray:
    """How far points are from a bone, measured in its thickness."""
    d = b.to - b.at
    t = np.clip(((p - b.at) @ d) / (d @ d), 0, 1)[:, None]
    far = np.linalg.norm(p - b.at - t * d, axis=1) / b.radius
    return np.where(b.side * p[:, 0] < -.01, far + 4 * np.abs(p[:, 0]) / b.radius, far) if b.side else far


def _smoothed(w: np.ndarray, tri: np.ndarray, rounds: int) -> np.ndarray:
    """Every point takes over half of what its neighbours have."""
    a = np.concatenate([tri[:, [0, 1]], tri[:, [1, 2]], tri[:, [2, 0]]])
    a = np.unique(np.sort(a, 1), axis=0)
    count = np.maximum(np.bincount(a.reshape(-1), minlength=len(w)), 1)[:, None]
    for _ in range(rounds):
        total = np.zeros_like(w)
        np.add.at(total, a[:, 0], w[a[:, 1]])
        np.add.at(total, a[:, 1], w[a[:, 0]])
        w = .5 * w + .5 * total / count
    return w


def weights(frame: str, pos: np.ndarray, tri: np.ndarray, rounds: int = 5, sharp: float = 5) -> np.ndarray:
    """Share of every bone in every point of a body of one skin."""
    far = np.stack([_near(pos, b) for b in skeleton(frame)], 1)
    w = np.exp(-sharp * (far - far.min(1, keepdims=True)))
    w = np.where(w < .02, 0, w)
    w = _smoothed(w / w.sum(1, keepdims=True), tri, rounds)
    return w / w.sum(1, keepdims=True)


def packed(w: np.ndarray) -> np.ndarray:
    """The strongest bones of every point and their shares of 255, as art/glb.py stores them."""
    order = np.argsort(-w, 1)[:, :MOST]
    share = np.take_along_axis(w, order, 1)
    share = np.round(share / share.sum(1, keepdims=True) * 51) * 5                 # even steps pack better
    share[:, 0] += 255 - share.sum(1)
    order = np.where(share > 0, order, 0)
    return np.hstack([order, np.zeros((len(w), 4 - MOST)), share, np.zeros((len(w), 4 - MOST))]).astype(int)


def borrowed(w: np.ndarray, skin: np.ndarray, pos: np.ndarray, near: int = 4) -> np.ndarray:
    """What is worn moves like the skin below it."""
    tree = KDTree(len(skin))
    for i, v in enumerate(skin):
        tree.insert(v, i)
    tree.balance()
    out = np.zeros((len(pos), w.shape[1]))
    for i, v in enumerate(pos):
        for _, j, far in tree.find_n(v, near):
            out[i] += w[j] / (far + .01)
    return out / out.sum(1, keepdims=True)


def rigid(frame: str, name: str, count: int) -> np.ndarray:
    """Everything hangs on one bone."""
    out = np.zeros((count, len(skeleton(frame))))
    out[:, number(frame, name)] = 1
    return out
