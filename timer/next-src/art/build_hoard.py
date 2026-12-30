"""Builds public/hoard.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_hoard.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'hoard')]
import airship                              # noqa: E402
import guild                                # noqa: E402
import hall                                 # noqa: E402
import models                               # noqa: E402
import nocturne                             # noqa: E402
import treasure                             # noqa: E402
from bake import merged, shade, soften      # noqa: E402
from glb import write_glb                   # noqa: E402
from shapes import Geo, detail              # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'stone': 0, 'rock': 0, 'leaf': 14, 'cloth': 16, 'web': 24, 'ship': 44, 'hide': 52, 'bone': 40, 'glass': 60, 'plate': 100, 'gold': 120, 'faint': 150, 'eyes': 215, 'glow': 255}
BACK = 25.0                                 # degrees past the edge of what the camera sees that stay on the dragon, which breathes and rises
CAMERAS = [(4.9, 19, 55.0), (5.9, 14, 46.0), (5.0, 18, 53.0), (5.0, 16, 46.5)]             # height of the target, elevation, distance: hoard/views.ts


def finished(mesh: models.Mesh | Geo, surface: str) -> models.Mesh:
    return models.finished(mesh, FINISH[surface])


def join(**parts: models.Mesh | Geo) -> models.Mesh:
    """One mesh from shapes by surface."""
    return models.join(FINISH, parts)


def dragon_part(part: dict[str, Geo], skin: Geo | None = None, voxel: float = .06, triangles: int = 9000) -> models.Mesh:
    surfaces = {k: g for k, g in part.items() if g.n}
    lump = [finished(soften(skin, voxel, triangles, 4), 'hide')] if skin is not None else []
    return merged([*lump, *[finished(g, k) for k, g in surfaces.items()]])


def seen(mesh: models.Mesh, spread: float = 3.0) -> models.Mesh:
    """The hall is only ever seen from the front."""
    return models.seen(mesh, CAMERAS, spread)


def tagged(shapes: list, finish: str = 'stone') -> models.Mesh:
    """One mesh whose second coordinate pair holds the number of the shape and the distance from the middle of the window."""
    parts = [finished(g, finish) for g in shapes]
    pos, nrm, col, tri = merged(parts)
    number = np.concatenate([np.full(len(p[0]), k, float) for k, p in enumerate(parts)])
    r = (np.hypot(pos[:, 0], pos[:, 1] - hall.ROSE_Y) - 1.25) / (hall.ROSE_R - 1.25)
    return pos, nrm, col, tri, np.stack([number, r], -1)


def hall_models() -> dict:
    rng = np.random.default_rng(17)
    rock = hall.rock(rng)
    with detail(.8):
        columns, fires = hall.columns()
        stone = [hall.wall(rng), hall.rose(), columns, hall.rubble(rng), hall.steps()]
        drift = hall.drift(rng)
    ivy = hall.ivy(rng)
    print('FIRES', [np.round(f, 3).tolist() for f in fires])
    walls = merged([finished(g, 'stone') for g in stone])
    walls, rock, leaves = shade([seen(walls), seen(finished(rock, 'rock')), finished(ivy, 'leaf')], 2.6, .8)
    out = {'hall': merged([walls, rock]), 'ivy': leaves, 'drift': shade([seen(finished(drift, 'stone'), 40)], 1.2)[0],
           'glass': tagged(hall.glass(), 'glass'), 'beams': tagged(hall.beams())}
    for k, (x, y, long) in enumerate(((-6.9, 8.6, 5.6), (6.9, 7.2, 4.6))):
        cloth, thread = hall.banner((x, y, hall.WALL_Z + 1.0), long, rng)
        mesh = join(cloth=cloth, gold=thread)
        out[f'banner-{k}'] = (*mesh, np.stack([np.full(len(mesh[0]), k, float), np.clip((y - mesh[0][:, 1]) / long, 0, 1)], -1))
    white, black = np.ones(3), np.zeros(3)
    for k in range(3):
        out[f'cloud-{k}'] = finished(soften(hall.cloud(k + 3, white, black), .14, 2600, 1), 'stone')
    for k in range(2):
        out[f'ruin-{k}'] = finished(hall.spires(k + 5, black, white), 'stone')
    with detail(.55):
        out['flame'] = finished(hall.flame((0, 0, 0), 1.15, hall.hx('#2f7dff'), hall.hx('#bff4ff')), 'glow')
    return out


def dragon_models() -> dict:
    with detail(.62):
        (body, skin), (a, skin_a), (b, skin_b) = nocturne.sleeping()
        (tall, skin_t), (wing, skin_w) = nocturne.waking()
        skull, jaw = nocturne.head()
        eye = nocturne.eye()
    asleep = dragon_part(body, skin), dragon_part(a, skin_a, .05, 1800), dragon_part(b, skin_b, .05, 1800)
    asleep = shade(list(asleep), 1.6, .7)
    awake = shade([dragon_part(tall, skin_t, .06, 9000), dragon_part(wing, skin_w, .06, 2000)], 1.6, .6)
    face = shade([dragon_part(skull), dragon_part(jaw)], .6, .6)
    asleep = [seen(asleep[0], BACK), *asleep[1:]]
    lie = nocturne.anchors(asleep[0][0])
    high = np.tile([.2, -.8], (len(asleep[1][0]), 1)), np.tile([.2, -.8], (len(asleep[2][0]), 1))
    return {'sleep-body': (*asleep[0], lie), 'sleep-wing-0': (*asleep[1], high[0]), 'sleep-wing-1': (*asleep[2], high[1]),
            'wake-body': seen(awake[0], BACK), 'wake-wing': awake[1], 'skull': face[0], 'jaw': face[1], 'eye': dragon_part(eye)}


def thief_models() -> dict:
    with detail(.5):
        hood, eyes = guild.head()
        out = {'torso': join(cloth=guild.torso()), 'tails': join(cloth=guild.tails()), 'head': join(cloth=hood), 'eyes': join(eyes=eyes), 'cape': join(cloth=guild.cape()),
               'scarf': join(faint=guild.scarf()), 'wing-0': join(cloth=guild.wing(-1)), 'wing-1': join(cloth=guild.wing(1)), 'hand': join(cloth=guild.hand()), 'foot': join(cloth=guild.foot())}
        out |= {kind: join(cloth=guild.limb(kind)) for kind in ('upper', 'fore', 'thigh', 'shin')}
    return {f'thief-{k}': m for k, m in out.items()}


def ship_and_gold() -> dict:
    with detail(.5):
        ship, lights = airship.airship()
        out = {'ship': shade([join(ship=ship, glow=lights)], 1.2, .55)[0]}
        for kind, shape in treasure.KINDS.items():
            out[f'treasure-{kind}'] = shade([join(**{'cloth' if kind == 'sack' else 'gold': shape()})], .5, .5)[0]
    return out | {'coin': join(gold=treasure.coin()), 'big-coin': join(gold=treasure.big_coin()), 'gem': join(gold=treasure.gem(np.ones(3), 1.0))}


def main(path: str) -> None:
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meshes = {}
    for part in (dragon_models, thief_models, ship_and_gold, hall_models):
        meshes |= part(); print(f'PART {part.__name__} {time.time() - t0:.0f} s', flush=True)
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:20s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
