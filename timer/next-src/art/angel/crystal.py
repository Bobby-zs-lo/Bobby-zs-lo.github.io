"""The great crystal: a cluster of pointed prisms, broken beforehand into as many pieces as a five-minute timer has seconds.

The pieces are numbered in the order in which they leave, from the top down. Every side knows its piece and its neighbour, so
the scene can show the skin of whatever is left (src/angel/scene/crystal.ts). What a point's colour tells: red is 0 on the rim of
a side and 1 in its middle, green how brightly that side catches the light, blue 1 for a side that was in the open air."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import unit
from models import Mesh

PIECES = 300
PRISMS = (  # middle of the foot, lean, turn, width, height, sides, share of the pieces
    ((0, 0, 0), (0, 0), .20, 2.80, 10.9, 7, .74), ((-2.15, 0, .75), (-.30, .10), .9, .92, 4.9, 6, .08), ((2.35, 0, .35), (.34, .05), .4, .98, 4.3, 6, .08),
    ((1.15, 0, 2.15), (.20, .32), .1, .60, 2.5, 6, .035), ((-1.05, 0, 2.35), (-.16, .34), .6, .55, 2.1, 6, .03), ((-2.95, 0, -.5), (-.55, 0), .2, .62, 2.6, 6, .035))
STRETCH = np.array([1, .52, 1])             # pieces are taller than wide
SUN = unit(np.array([-.45, .62, .64]))
Side = tuple[np.ndarray, int]               # corners, and the piece behind it; below 0 is the open air


def cut(faces: list[Side], normal: np.ndarray, d: float, label: int) -> list[Side]:
    """The part of a convex body with normal * x <= d. The new side gets the label."""
    kept, rim = [], []
    for ring, name in faces:
        s = ring @ normal - d
        if (s <= 1e-9).all():
            kept.append((ring, name))
            continue
        if (s >= -1e-9).all():
            continue
        out = []
        for i in range(len(ring)):
            a, b, sa, sb = ring[i], ring[(i + 1) % len(ring)], s[i], s[(i + 1) % len(ring)]
            if sa <= 0:
                out.append(a)
            if sa * sb < 0:
                q = a + (b - a) * sa / (sa - sb)
                out.append(q); rim.append(q)
        if len(out) > 2:
            kept.append((np.array(out), name))
    side = closing(rim, normal)
    return kept if side is None else [*kept, (side, label)]


def closing(rim: list, normal: np.ndarray) -> np.ndarray | None:
    """The side that closes a cut: its corners in order, or nothing when it is too small to see."""
    if len(rim) < 3:
        return None
    r = np.array(rim)
    x = unit(np.cross(normal, [0, 1, 0] if abs(normal[1]) < .9 else [1, 0, 0]))
    y, q = np.cross(normal, x), r - r.mean(0)
    ring = r[np.argsort(np.arctan2(q @ y, q @ x))]
    ring = ring[np.linalg.norm(ring - np.roll(ring, 1, 0), axis=1) > 1e-7]
    return ring if len(ring) > 2 else None


def prism(foot: tuple, lean: tuple, spin: float, wide: float, high: float, sides: int, rng: np.random.Generator) -> list:
    """Planes of a crystal with a slanted point. Returns (normal, distance)."""
    up = unit(np.array([math.sin(lean[0]), 1, math.sin(lean[1])]))
    x = unit(np.cross(up, [0, 0, 1])); z = np.cross(x, up)
    planes, at = [(np.array([0, -1.0, 0]), .02)], np.asarray(foot, float)
    for i in range(sides):
        a = spin + (i + rng.uniform(-.16, .16)) * math.tau / sides
        side = x * math.sin(a) + z * math.cos(a)
        n = unit(side + up * .035)
        planes.append((n, n @ at + wide * rng.uniform(.93, 1.05)))
        n = unit(side * rng.uniform(.80, 1.25) + up * .80)
        planes.append((n, n @ (at + up * high * rng.uniform(.965, 1.0))))
    return planes


def body(planes: list) -> list[Side]:
    c = np.array([[x, y, z] for x in (-9, 9) for y in (-1, 14) for z in (-9, 9)], float)
    faces = [(c[list(q)], -9) for q in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    for i, (n, d) in enumerate(planes):
        faces = cut(faces, n, d, -1 - i)
    return faces


def seeds_in(planes: list, v: np.ndarray, count: int, rng: np.random.Generator) -> np.ndarray:
    """Points that keep some distance from each other, so that the pieces are of a kind."""
    seeds, apart = np.empty((0, 3)), .62 * .72 * (np.prod(np.ptp(v, axis=0)) / count) ** (1 / 3)
    while len(seeds) < count:
        q = rng.uniform(v.min(0), v.max(0), (400, 3))
        for n, d in planes:
            q = q[q @ n < d - .04]
        for s in q:
            if len(seeds) < count and (not len(seeds) or np.linalg.norm((seeds - s) * STRETCH, axis=1).min() > apart):
                seeds = np.vstack([seeds, s])
            elif rng.random() < .004 and len(seeds) < count:
                seeds = np.vstack([seeds, s])
    return seeds


def split(planes: list, count: int, rng: np.random.Generator, first: int) -> list[list[Side]]:
    """Breaks one prism into pieces: every place belongs to the nearest of the seeds."""
    whole = body(planes)
    seeds = seeds_in(planes, np.vstack([r for r, _ in whole]), count, rng)
    flat, out = seeds * STRETCH, []
    for i, s in enumerate(flat):
        faces, far = whole, np.linalg.norm(flat - s, axis=1)
        for j in np.argsort(far)[1:]:
            reach = max(np.linalg.norm((r - seeds[i]) * STRETCH, axis=1).max() for r, _ in faces)
            if far[j] > 2 * reach:
                break
            n = (flat[j] - s) * STRETCH
            size = np.linalg.norm(n)
            faces = cut(faces, n / size, ((flat[j] + s) / 2) @ (flat[j] - s) / size, first + int(j))
        out.append(faces)
    return out


def pieces() -> list[list[Side]]:
    """All pieces of the cluster in the order in which they leave."""
    rng, found = np.random.default_rng(5), []
    counts = [round(q[-1] * PIECES) for q in PRISMS]
    counts[0] += PIECES - sum(counts)
    for (*form, _), n in zip(PRISMS, counts, strict=True):
        found += split(prism(*form, rng), n, rng, len(found))
    mid = np.array([np.vstack([r for r, _ in q]).mean(0) for q in found])
    late = np.argsort(-(mid[:, 1] + rng.normal(0, .34, len(found)) + .10 * np.hypot(mid[:, 0], mid[:, 2])))
    place = np.empty(len(found), int); place[late] = np.arange(len(found))
    return [[(r, int(place[k]) if k >= 0 else k) for r, k in found[i]] for i in late]


def facet(n: np.ndarray, ring: np.ndarray) -> float:
    """How brightly a flat side shines, 0 to 1: by where it looks, with a little of its own."""
    own = math.sin(ring.sum() * 7.3) * .5 + .5
    return float(np.clip(.12 + .62 * max(0, n @ SUN) ** 1.6 + .26 * own, 0, 1))


def side_mesh(ring: np.ndarray, middle: np.ndarray, open_air: bool) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """One flat side as a fan around its middle."""
    n = np.cross(ring - ring.mean(0), np.roll(ring, -1, 0) - ring.mean(0)).sum(0)
    n = unit(n)
    if n @ (ring.mean(0) - middle) < 0:
        ring, n = ring[::-1], -n
    m = len(ring)
    pos, light = np.vstack([ring, ring.mean(0)]), facet(n, ring)
    col = np.tile([0, light, float(open_air), 0], (m + 1, 1)); col[m, 0] = 1
    return pos, np.tile(n, (m + 1, 1)), col, np.array([[m, i, (i + 1) % m] for i in range(m)])


def stitched(sides: list[tuple]) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    first = np.cumsum([0, *(len(s[0]) for s in sides)])
    return (*(np.vstack([s[k] for s in sides]) for k in range(3)), np.vstack([s[3] + f for s, f in zip(sides, first, strict=False)]))


def cluster() -> Mesh:
    """All sides of all pieces; second coordinates: number of the piece, and number of its neighbour from 1, 0 for the open air."""
    sides, uv = [], []
    for k, faces in enumerate(pieces()):
        middle = np.vstack([r for r, _ in faces]).mean(0)
        for ring, other in faces:
            sides.append(side_mesh(ring, middle, other < 0))
            uv.append(np.tile([k, max(0, other + 1)], (len(ring) + 1, 1)))
    return (*stitched(sides), np.vstack(uv).astype(float))


def spike() -> Mesh:
    """One great spike of the last cage, one high and one wide at its foot, with a few smaller ones that grow out of it."""
    rng, sides = np.random.default_rng(11), []
    for form in (((0, 0, 0), (0, 0), .3, .86, 10, 6), ((.62, 0, .35), (.10, .06), .8, .42, 5.6, 5), ((-.55, 0, .45), (-.09, .08), .1, .38, 4.3, 5), ((-.15, 0, -.65), (-.02, -.10), .5, .44, 6.4, 5)):
        faces = body(prism(*form, rng))
        middle = np.vstack([r for r, _ in faces]).mean(0)
        sides += [side_mesh(ring, middle, True) for ring, _ in faces]
    pos, nrm, col, tri = stitched(sides)
    size = np.array([1, .1, 1])                                                # drawn ten high, kept one high
    return pos * size, unit(nrm / size), col, tri
