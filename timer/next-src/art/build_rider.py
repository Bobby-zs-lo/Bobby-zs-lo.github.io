"""Builds public/rider.glb: the Hour Rider, his mounts, the road through time and ten ages.
blender -b --factory-startup --python-exit-code 1 -P art/build_rider.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
from bake import shade                                      # noqa: E402
from glb import write_glb                                   # noqa: E402
from rider import built, knight, marks, models_of, road, wild  # noqa: E402
from rider.skin import joined                               # noqa: E402
from rider.stock import Stock                               # noqa: E402

Mesh = tuple
# Steps in which places are kept: less than a millimetre on the mounts, a centimetre or so on the land.
COARSE = {'mount-': 16, 'knight-': 16, 'land-': 32, 'mark-': 16}
LIT = 128 / 255                                             # from here on the fourth channel is light of its own


def shaded(mesh: Mesh, reach: float, strength: float, others: tuple[Mesh, ...] = ()) -> Mesh:
    """Darker in its corners. How it shines stays as it was, and what gives light is not darkened."""
    pos, nrm, col, tri, *rest = shade([mesh[:4]], reach, strength, others)[0]
    shines = mesh[2][:, 3] >= LIT
    col[:, 3] = mesh[2][:, 3]
    col[shines, :3] = mesh[2][shines, :3]
    return (pos, nrm, col, tri, *mesh[4:])


def stocked(make: object) -> Mesh:
    k = Stock(); make(k)
    return k.done()


def models() -> dict[str, Mesh]:
    out = {f'knight-{name}': shaded(m, .06, .6) for name, m in knight.parts().items()}
    out |= {f'mount-{name}': shaded(joined(make()), .45, .62) for name, make in models_of.MOUNTS.items()}
    out |= {f'land-{name}': shaded(stocked(make), 2.2, .6) for name, make in (built.PROPS | wild.PROPS).items()}
    out |= {f'mark-{name}': shaded(stocked(make), 6, .6) for name, make in marks.PROPS.items()}
    for name, make in road.PARTS.items():
        k = Stock(); make(k)
        out[f'road-{name}'] = road.told(k)
    return out


def main(path: str) -> None:
    t0 = time.time()
    meshes = models()
    report = write_glb(path, meshes, coarse={name: next((step for start, step in COARSE.items() if name.startswith(start)), 1) for name in meshes}, packed=True)
    for name, v, t in report:
        sys.stdout.write(f'MODEL {name:20s} {v:6d} points {t:6d} triangles\n')
    for prefix in ('knight', 'mount', 'land', 'mark', 'road'):
        sys.stdout.write(f'SUM {prefix} {sum(v for n, v, _ in report if n.startswith(prefix))} points {sum(t for n, _, t in report if n.startswith(prefix))} triangles\n')
    sys.stdout.write(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s\n')


main(sys.argv[sys.argv.index('--') + 1])
