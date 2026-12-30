"""Builds public/star.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_star.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'hoard'), os.path.join(HERE, 'star')]
import keeper                               # noqa: E402
import models                               # noqa: E402
import ring                                 # noqa: E402
import terrace                              # noqa: E402
import tree                                 # noqa: E402
from bake import merged, shade              # noqa: E402
from glb import write_glb                   # noqa: E402
from shapes import Geo                      # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'stone': 0, 'rock': 0, 'earth': 0, 'leaf': 12, 'robe': 14, 'skin': 22, 'hair': 46, 'wood': 20, 'cape': 40, 'marks': 60, 'gems': 80, 'gold': 118, 'light': 255}


def join(parts: dict[str, Geo]) -> models.Mesh:
    return models.join(FINISH, parts)


def told(parts: dict[str, ring.Told]) -> models.Mesh:
    """One mesh whose second coordinates hold what the scene must know."""
    meshes = [g.mesh(FINISH[surface]) for surface, g in parts.items()]
    return (*merged([m[:4] for m in meshes]), np.vstack([m[4] for m in meshes]))


def keeper_models() -> dict:
    """Body, arms and cape of every age. All ages of one part have the same points in the same order."""
    out = {}
    for k, age in enumerate(keeper.AGES):
        cloth, places = keeper.cape(age)
        parts = [join(keeper.stooped(p, age)) for p in (keeper.body(age), keeper.arms(age), {'cape': cloth})]
        body, arms, cape = shade(parts, .22, .55)
        out |= {f'body-{k}': body, f'arms-{k}': arms, f'cape-{k}': (*cape, places)}
    for name in ('body', 'arms', 'cape'):
        for k in range(1, len(keeper.AGES)):
            if not np.array_equal(out[f'{name}-{k}'][3], out[f'{name}-0'][3]):
                raise ValueError(f'{name}-{k} is not made like {name}-0')
    return out


def world_models() -> dict:
    kerb, earth = shade([join(terrace.kerb()), join({'earth': terrace.earth()})], .8, .6)
    ring_, stand = told(ring.ring()), join(ring.stand())
    small, wide = (told(ring.needles(p)) for p in (ring.NEEDLES, ring.NEEDLES_WIDE))
    first, second = (join({'gold': g}) for g in ring.bands())
    return {'ring': ring_, 'stand': stand, 'band-0': first, 'band-1': second, 'needles': small, 'needles-wide': wide, 'kerb': kerb, 'earth': earth,
            'branches': tree.lines(), 'leaf': join({'leaf': tree.leaf()}), 'blossom': join({'leaf': tree.blossom()}), 'blade': join({'leaf': terrace.blade()}), 'flower': join({'leaf': terrace.flower()}), 'staff': join(keeper.staff())}


def main(path: str) -> None:
    t0, meshes = time.time(), {}
    for part in (keeper_models, world_models):
        meshes |= part(); print(f'PART {part.__name__} {time.time() - t0:.0f} s', flush=True)
    ordered = frozenset(n for n in meshes if n.split('-')[0] in ('body', 'arms', 'cape', 'branches'))
    report = write_glb(path, meshes, ordered)
    for name, v, t in report:
        print(f'MODEL {name:20s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
