"""Builds public/duel.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_duel.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import models                               # noqa: E402
from bake import merged, shade              # noqa: E402
from duel import arena, fighter, warden     # noqa: E402
from duel.kit import Kit                    # noqa: E402
from glb import write_glb                   # noqa: E402
from shapes import detail                   # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'stone': 0, 'cloth': 10, 'dark': 26, 'shell': 58, 'skin': 20, 'hair': 48, 'white': 170, 'iris': 235, 'gold': 118, 'blade': 255, 'light': 255,
          'flesh': 0, 'bone': 40, 'iron': 84, 'steel': 96, 'mane': 0, 'fire': 128, 'core': 255}
# What the shaders of the scene must know about a surface (src/duel/scene/materials.ts).
KIND = {'flesh': 1, 'fire': 2, 'core': 3, 'light': 4, 'blade': 5, 'cloth': 6}
KIND_REACH = 6


def told(k: Kit) -> models.Mesh:
    """One mesh; its second coordinates hold the kind of surface."""
    meshes, uv = [], []
    for surface, g in k.items():
        if g.n:
            m = models.finished(g, FINISH[surface])
            meshes.append(m); uv.append(np.stack([np.full(len(m[0]), KIND.get(surface, 0) / KIND_REACH), np.zeros(len(m[0]))], -1))
    return (*merged(meshes), np.vstack(uv))


def shaded(prefix: str, kits: dict[str, Kit], reach: float, strength: float) -> dict[str, models.Mesh]:
    return {f'{prefix}-{name}': shade([told(k)], reach, strength)[0] for name, k in kits.items()}


def main(path: str) -> None:
    t0 = time.time()
    meshes = shaded('hero', fighter.parts(), .10, .55) | shaded('bone', warden.bones(), 1.4, .60) | shaded('piece', warden.pieces(), .9, .45) | shaded('arena', arena.parts(), 1.6, .5)
    with detail(.42):                                                          # for the pictures of light that stay behind the fighter
        meshes |= {f'ghost-{name}': told(k) for name, k in fighter.parts(locks=34).items()}
    meshes['spirit'] = told(fighter.blade(.034))
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:24s} {v:6d} points {t:6d} triangles')
    for prefix in ('hero', 'ghost', 'bone', 'piece', 'arena'):
        print(f'SUM {prefix} {sum(t for n, _, t in report if n.startswith(prefix))} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
