"""Builds public/castle.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_models.py -- <output file>"""
import os
import sys
import time

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import badger                         # noqa: E402
from bake import merged, shade, soften  # noqa: E402
import crane                          # noqa: E402
import island as land                 # noqa: E402
from geo import Geo                   # noqa: E402
from glb import write_glb             # noqa: E402

def main(path):
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    crowns = []
    for deg, d, s, blossom in land.TREES:
        g = Geo(); x, z = land.at(deg, d)
        land.canopy(g, x, z, s, blossom, float(land.ground_y(x, z)))
        crowns.append(soften(g, .11 * s, 520))
    hedge = soften(land.bushes(), .06, 2600, 4)
    names = ['island', 'scenery', 'trees', 'bushes']
    stand = [land.island().arrays(), land.scenery().arrays(), merged(crowns), hedge]
    meshes = dict(zip(names, shade(stand)))
    meshes['meadow'] = land.meadow().arrays()
    meshes['yard'] = shade([land.yard().arrays()], .8)[0]
    meshes['water'] = land.water()
    for k in range(3):
        meshes[f'cloud-{k}'] = shade([soften(land.cloud(k), .17, 900, 7)], 1.4, .35)[0]
    for kind, offset in (('quarry', 1.0), ('mill', 5.0), ('trees', 9.0)):
        body, sails, leaves = land.islet(kind, offset)
        a, b = shade([body.arrays(), soften(leaves, .08, 1000)], 1.4)
        meshes[f'islet-{kind}'], meshes[f'islet-{kind}-leaves'] = a, b
        if sails:
            meshes['sails'] = sails.arrays()
    for part in (crane.tower, crane.arm, crane.trolley, crane.hook, crane.rope):
        meshes[f'crane-{part.__name__}'] = part().arrays()
    for name, part in badger.PARTS.items():
        meshes[f'badger-{name}'] = part().arrays()
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:24s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
