"""Builds public/larder.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_larder.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'larder')]
import food                                 # noqa: E402
import models                               # noqa: E402
import mouse                                # noqa: E402
import oak                                  # noqa: E402
import props                                # noqa: E402
from bake import merged, shade              # noqa: E402
from glb import write_glb                   # noqa: E402
from shapes import Geo, detail, posed       # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'bark': 0, 'soil': 0, 'fur': 4, 'cloth': 8, 'leaf': 16, 'wood': 36, 'skin': 24, 'food': 62, 'cheese': 48, 'brass': 118, 'gloss': 84, 'light': 255}
CAMERAS = {'tall': [(8.35, 8.5, 50.0), (8.1, 8.5, 50.0)], 'wide': [(6.7, 8.5, 50.0), (5.6, 8.5, 50.0)]}      # height of the target, elevation, distance: larder/views.ts


def join(**parts: models.Mesh | Geo) -> models.Mesh:
    """One mesh from shapes by surface."""
    return models.join(FINISH, parts)


def house_models(kind: str) -> dict:
    h, rng, cameras = oak.HOUSES[kind], np.random.default_rng(23), CAMERAS[kind]
    trunk = oak.trunk(h)
    cut, uv = trunk['cut']
    flags = props.bunting(*h.flags)
    jars: dict = {}
    for x, y, hang in h.jars:
        for surface, g in props.jar_rest(hang).items():
            jars.setdefault(surface, Geo()).merge(posed(g, (x, y, -.2), scale=.95))
    with detail(.8):
        ground = join(**oak.ground(h, rng))
    solid = [models.seen(join(bark=trunk['bark']), cameras), models.seen(join(wood=trunk['wood']), cameras, 6), models.seen(join(bark=oak.roots(h)), cameras), models.seen(join(wood=oak.shelves(h)), cameras), models.seen(join(**oak.branches(h)), cameras),
             ground, join(bark=cut), join(bark=trunk['wall'])]
    *rest, ground, cut_mesh, wall = shade(solid, 2.4, .78)
    if len(cut_mesh[0]) != len(uv):
        raise ValueError('The sawn edge lost its second coordinates')
    return {f'{kind}-house': merged([*rest, join(**jars), join(cloth=flags)]), f'{kind}-ground': ground, f'{kind}-cut': (*cut_mesh, uv), f'{kind}-wall': wall}


def mouse_models() -> dict:
    parts = {name: join(**make()) for name, make in mouse.PARTS.items()}
    for name in ('skull', 'torso', 'cap', 'scarf'):
        parts[name] = shade([parts[name]], .5, .5)[0]
    return {f'mouse-{name}': mesh for name, mesh in parts.items()} | {'mattress': shade([join(**mouse.mattress())], .8, .6)[0], 'quilt': join(**mouse.quilt())}


def food_models() -> dict:
    out = {f'food-{name}': shade([join(food=make())], .5, .55)[0] for name, make in food.KINDS.items()}
    glass, brass = food.dome()
    table, whole, eaten = join(**food.table()), join(cheese=food.cheese()), join(cheese=food.cheese(True))
    table = shade([table], 1.2, .6, [whole])[0]
    return out | {'table': table, 'cheese': shade([whole], .9, .55, [table])[0], 'cheese-late': shade([eaten], .9, .55, [table])[0], 'wedge': shade([join(cheese=food.wedge())], .4, .5)[0], 'dome': join(wood=glass), 'dome-brass': join(brass=brass)}


def small_models() -> dict:
    basket = shade([join(**props.basket())], .6, .6)[0]
    return {'ladder': join(wood=props.ladder((0, 0, 0), (0, 4.0, -1.8))), 'basket': basket, 'rope': join(cloth=props.rope()), 'jar': join(wood=props.jar_glass()), 'letter': join(light=props.letter_z()), 'cushion': shade([join(cloth=props.cushion())], .7, .5)[0],
            'leaf': join(leaf=oak.oak_leaf()), 'blade': join(leaf=oak.blade()), 'puff': join(cloth=props.puff()), **{f'hill-{k}': join(bark=oak.hill(k + 2)) for k in range(3)}}


def main(path: str) -> None:
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meshes: dict = {}
    for part in (mouse_models, food_models, small_models, lambda: house_models('tall'), lambda: house_models('wide')):
        meshes |= part(); print(f'PART {len(meshes)} models, {time.time() - t0:.0f} s', flush=True)
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:20s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
