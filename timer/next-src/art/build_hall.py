"""Builds public/hall.glb: the hall of windows, its front, and the visitor. Every point knows how much light four lamps throw on it.

    python art/hall/pictures.py panes.npz                                        paints the pictures first
    blender -b --factory-startup --python art/build_hall.py -- panes.npz [samples]
"""
from __future__ import annotations

import math
import sys
from collections.abc import Callable
from pathlib import Path


import numpy as np

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE / 'hall')]
import gate
import lamps
import light
import pillars
import vault
import walls
from figure import POSES, visitor
from glb import write_glb
from guardian import guardian
from mathutils.geometry import tessellate_polygon
from mesh import INDIGO, Build, Points, turned_by
from plan import BAYS, CROWN, DOOR, FRONT, GALLERY, GLASS, GROUND, GUARD_AT, HIGH, RADIUS, SILL, SPRING, STEP, UPPER_HIGH, UPPER_SILL, UPPER_WIDE, WIDE, WORLDS

Mesh = tuple[Points, ...]
BRIGHT = 97                                           # this share of all points (percent) stays below full light


def corner(r: float, turn: float = STEP / 2) -> Callable[[Points], Points]:
    """Between two windows, so far from the middle, looking to the middle."""
    return turned_by(-turn, (r * math.sin(turn), 0, -r * math.cos(turn)))


def low_wall() -> tuple[Build, list[pillars.Candle]]:
    b = Build()
    walls.lower(b)
    return b, [c for side in (-1, 1) for c in pillars.stand(b, side)]


def high_wall() -> Build:
    """All that is above the windows."""
    b = Build()
    walls.gallery(b)
    walls.upper(b)
    walls.panes(b, UPPER_WIDE, UPPER_HIGH - UPPER_WIDE * math.sqrt(3) / 2, UPPER_SILL, -1.98, UPPER_HIGH)
    vault.bay(b)
    return b


def between_windows() -> tuple[Build, list[pillars.Candle]]:
    """What stands to the right of a window: column, guardian and lantern."""
    b, post, column = Build(), Build((0, 8, 60)), Build((0, 8, 60))
    pillars.column(column)
    candles = pillars.rail_post(post)
    place = corner(RADIUS / math.cos(STEP / 2))
    b.put(column, place).put(post, place).put(guardian(), corner(GUARD_AT))
    return b, [(*place(np.array([c[:3]]))[0], c[3]) for c in candles]


def middle() -> tuple[Build, list[pillars.Candle]]:
    b = Build((0, 14, 0))
    vault.crown(b)
    return b, lamps.chandelier(b)


def floor() -> Build:
    """One sector, with more points where the light changes most."""
    far, side = np.meshgrid(np.concatenate([[.02], np.linspace(1.0, 13, 22), np.linspace(13.4, 17.2, 10)]), np.linspace(-1, 1, 15), indexing='ij')
    x = far * SLOPE_OF_SECTOR * side
    return Build((0, 8, 0)).sheet(np.stack([x, np.zeros(x.shape), -far], -1), INDIGO, 'paving')


SLOPE_OF_SECTOR = math.tan(STEP / 2)


def even(mesh: Mesh) -> Mesh:
    """The floor of every bay is lit alike, so both edges of a sector must meet, and all sectors in the middle."""
    *rest, values = mesh
    a = values.reshape(-1, 15, light.KEPT)
    a, far = (a + a[:, ::-1]) / 2, np.linalg.norm(rest[0].reshape(-1, 15, 3), axis=-1)[..., None]
    share = np.clip((far - 3) / 4, 0, 1)
    return (*rest, (a * share + a.mean(1, keepdims=True) * (1 - share)).reshape(-1, light.KEPT))


def window(points: Points, sizes: Points, seed: int) -> Mesh:
    """The panes of one window. The colour holds the middle of its pane and a number that belongs to it alone."""
    rng, at, p, c, t = np.random.default_rng(seed), 0, [], [], []
    for n in sizes:
        q = points[at:at + n]
        flat = [(float(x), float(y), 0.0) for x, y in q]
        t += [[at + i for i in tri] for tri in tessellate_polygon([flat])]
        mid = np.append(q.mean(0) + [.5, 0], [rng.random(), 1.0])
        p.append(q); c.append(np.broadcast_to(mid, (n, 4)))
        at += n
    p, c, t = np.vstack(p), np.vstack(c), np.array(t)
    a, b = p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]
    wrong = a[:, 0] * b[:, 1] - a[:, 1] * b[:, 0] < 0
    t[wrong] = t[wrong][:, ::-1]
    return np.stack([p[:, 0] * WIDE, p[:, 1] * HIGH, 0 * p[:, 0]], -1), np.broadcast_to([0., 0, 1], (len(p), 3)), c, t


def facing(mesh: Mesh) -> Mesh:
    """Without what lies behind the front and can never be seen."""
    points, normals, colours, tri, places, values = mesh
    tri = tri[(points[tri][:, :, 2] > 2).any(1)]
    used, tri = np.unique(tri, return_inverse=True)
    return points[used], normals[used], colours[used], tri.reshape(-1, 3), None if places is None else places[used], values[used]


def dots(candles: list[pillars.Candle]) -> Mesh:
    """Places without a shape: where the flames burn, and how large they are."""
    c = np.array(candles)
    return c[:, :3], np.broadcast_to([0., 1, 0], (len(c), 3)), np.hstack([np.zeros((len(c), 3)), c[:, 3:] / 2]), np.array([[0, 0, 0]])


def lit(parts: dict[str, Build], turns: dict[str, tuple[int, ...]], lamp_set: tuple[light.Lamp, ...], samples: int) -> dict[str, Mesh]:
    """Bakes the light and joins each part again with what shines by itself."""
    light.setup(samples)
    split = {name: build.split() for name, build in parts.items()}
    meshes = {name: matt.mesh() for name, (matt, _) in split.items()}
    objects = [light.to_object(name, mesh, turns.get(name, (0,)))[0] for name, mesh in meshes.items()]
    found = [light.calmed(values, mesh[3]) for values, mesh in zip(light.bake(objects, lamp_set), meshes.values())]
    everything = np.vstack(found)
    full = np.array([max(np.percentile(v[v > 0], BRIGHT), 1e-9) if (v > 0).any() else 1 for v in everything.T])
    out = {}
    for (name, mesh), values in zip(meshes.items(), found):
        bright = split[name][1]
        values = np.clip(values / full / 1.6, 0, 1)
        if bright.parts:
            more = bright.mesh()
            mesh = (*(np.vstack([a, b]) for a, b in zip(mesh[:3], more[:3])), np.vstack([mesh[3], more[3] + len(mesh[0])]), np.vstack([mesh[4], more[4]]))
            values = np.vstack([values, np.ones((len(more[0]), light.KEPT))])
        out[name] = (*mesh[:4], mesh[4] if np.abs(mesh[4]).max() > 0 else None, values)
    return out


def inside(samples: int) -> dict[str, Mesh]:
    (low, low_flames), (post, high_flames), (centre, lamp_flames), door = low_wall(), between_windows(), middle(), Build()
    walls.doorway(door)
    door = Build().put(door, turned_by(math.pi))

    def chandelier() -> None:
        for r, above, count in lamps.WHEELS:
            for i in range(count):
                a = math.tau * (i + .5) / count
                light.bulb((r * math.sin(a), lamps.LOW + above + 1.05, r * math.cos(a)), 60, .06)
        light.bulb((0, lamps.LOW + lamps.SUN, 0), 900, .5)

    def windows() -> None:
        light.all_round(lambda s, c: light.sheet_of_light((s * (RADIUS + GLASS - .06), SILL + HIGH * .47, -c * (RADIUS + GLASS - .06)), (0, 2.5, 0), WIDE * .92, HIGH * .86, 1000))

    def sky() -> None:
        light.sheet_of_light((0, CROWN + 2.8, 0), (0, 0, 0), 4.6, 4.6, 2500)
        light.all_round(lambda s, c: light.sheet_of_light((s * (RADIUS + 1.9), UPPER_SILL + UPPER_HIGH * .47, -c * (RADIUS + 1.9)), (0, 12, 0), UPPER_WIDE * .9, UPPER_HIGH * .85, 300))

    def candles() -> None:
        def one(s: float, c: float) -> None:
            for x, y, z, _ in [*low_flames[3::7], *high_flames[:1]]:
                light.bulb((x * c - z * s, y + .06, x * s + z * c), 60, .12)
        light.all_round(one)

    everywhere = tuple(range(BAYS))
    parts = lit({'low': low, 'post': post, 'high': high_wall(), 'middle': centre, 'door-wall': door, 'floor': floor()}, {'low': tuple(k for k in everywhere if k != BAYS // 2), 'post': everywhere, 'high': everywhere, 'floor': everywhere}, (chandelier, windows, sky, candles), samples)
    return parts | {'floor': even(parts['floor']), 'low-flames': dots(low_flames), 'high-flames': dots(high_flames), 'lamp-flames': dots(lamp_flames)}


def outside(samples: int) -> dict[str, Mesh]:
    leaves = {f'leaf-{side}': gate.leaf(side) for side in (-1, 1)}
    closed = Build((0, 5, 90))
    for side, leaf in zip((-1, 1), leaves.values()):
        closed.put(leaf, turned_by(0, (side * 2.3, 0, DOOR)))

    def fires() -> None:
        for x, z in gate.BOWLS:
            light.bulb((x, GROUND + 2.75, z), 900, .35)

    def door_light() -> None:
        light.sheet_of_light((0, 3.6, DOOR + .2), (0, 1.2, DOOR + 9), 4.0, 6.6, 900)

    def moon() -> None:
        light.sun((-.55, .72, .50), 1.0, 3)

    def round_window() -> None:
        light.sheet_of_light((0, gate.ROSE, FRONT + .12), (0, gate.ROSE - 1, FRONT + 9), 2.6, 2.6, 300)

    parts = lit({'front': gate.outside(), 'ground': gate.ground(), 'closed': closed}, {}, (fires, door_light, moon, round_window), samples)
    return {'front': facing(parts['front']), 'ground': parts['ground']} | {name: (*leaf.mesh(),) for name, leaf in leaves.items()}


def people() -> dict[str, Mesh]:
    """The same points in every pose, so that one can become the other."""
    all_poses = {name: visitor(pose).mesh() for name, pose in POSES.items()}
    tri = max((mesh[3] for mesh in all_poses.values()), key=len)
    if len({len(mesh[0]) for mesh in all_poses.values()}) != 1:
        raise ValueError('The poses of the visitor have different points')
    return {f'visitor-{name}': (*mesh[:3], tri) for name, mesh in all_poses.items()}


def main() -> None:
    args = sys.argv[sys.argv.index('--') + 1:]
    panes, samples = np.load(args[0]), int(args[1]) if len(args) > 1 else 512
    meshes = inside(samples) | outside(samples) | people()
    meshes |= {f'{name}-window': window(panes[f'{name}-points'], panes[f'{name}-sizes'], i) for i, name in enumerate(WORLDS)}
    fixed = [name for name in meshes if name.startswith('visitor') or name.endswith('flames')]
    report = write_glb(str(HERE.parent / 'public' / 'hall.glb'), meshes, ordered=fixed, packed=True)
    sys.stdout.write('\n'.join(f'{name:18} {points:7} points {triangles:7} triangles' for name, points, triangles in report) + '\n')


main()
