"""Builds public/magpie.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_magpie.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'magpie')]
import birds                                # noqa: E402
import homes                                # noqa: E402
import lamps                                # noqa: E402
import lovers                               # noqa: E402
import scenery                              # noqa: E402
from glb import write_glb                   # noqa: E402


def main(path: str) -> None:
    t0 = time.time()
    meshes = {}
    for part in (lovers, birds, lamps, scenery, homes):
        meshes |= {name: silk.mesh() for name, silk in part.models().items()}; print(f'PART {part.__name__} {time.time() - t0:.0f} s', flush=True)
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:20s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
