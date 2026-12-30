"""Builds public/angel.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_angel.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'hoard')]
import models                                       # noqa: E402
from angel import crystal, halo, mech, violinist, wings  # noqa: E402
from bake import merged, shade                      # noqa: E402
from duel.kit import Kit                            # noqa: E402
from glb import write_glb                           # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'armor': 88, 'navy': 94, 'trim': 118, 'gold': 118, 'iron': 84, 'groove': 0, 'steel': 122, 'edge': 255, 'gem': 200, 'song': 255, 'heart': 255, 'eye': 255, 'feather': 20,
          'cloth': 12, 'dark': 36, 'skin': 20, 'hair': 50, 'wood': 76, 'light': 255}
# What the shaders of the scene must know about a surface (src/angel/scene/materials.ts).
KIND = {'song': 1, 'heart': 2, 'eye': 3, 'edge': 4, 'gem': 5, 'cloth': 6, 'light': 1}
KIND_REACH = 6
# A picture of light that stays behind needs no fine lines.
PLAIN = ('armor', 'navy', 'iron', 'steel')


def told(k: Kit, only: tuple[str, ...] | None = None) -> models.Mesh:
    """One mesh; its second coordinates hold the kind of surface."""
    meshes, uv = [], []
    for surface, g in k.items():
        if g.n and (only is None or surface in only):
            m = models.finished(g, FINISH[surface])
            meshes.append(m); uv.append(np.stack([np.full(len(m[0]), KIND.get(surface, 0) / KIND_REACH), np.zeros(len(m[0]))], -1))
    return (*merged(meshes), np.vstack(uv))


def shaded(prefix: str, kits: dict[str, Kit], reach: float, strength: float) -> dict[str, models.Mesh]:
    return {f'{prefix}-{name}': shade([told(k)], reach, strength)[0] for name, k in kits.items()}


def main(path: str) -> None:
    t0 = time.time()
    machine = mech.parts()
    meshes = shaded('mech', machine | wings.parts(), .7, .55) | shaded('player', violinist.parts(), .08, .55)
    meshes |= {f'ghost-{name}': told(k, PLAIN) for name, k in machine.items() if name != 'string'}
    meshes |= {'feather': models.finished(wings.feather(), FINISH['feather']), 'crystal': crystal.cluster(), 'spike': crystal.spike(), 'ring': shade([halo.ring()], .5, .5)[0],
               'note-one': models.finished(halo.note(False), 255), 'note-two': models.finished(halo.note(True), 255)}
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:24s} {v:6d} points {t:6d} triangles')
    for prefix in ('mech', 'ghost', 'player'):
        print(f'SUM {prefix} {sum(t for n, _, t in report if n.startswith(prefix))} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
