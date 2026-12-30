"""Builds public/dive.glb.
blender -b --factory-startup --python-exit-code 1 -P art/build_dive.py -- <output file>"""
from __future__ import annotations

import os
import sys
import time

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'hoard'), os.path.join(HERE, 'dive')]
import halcyon                              # noqa: E402
import hall                                 # noqa: E402
import leviathan                            # noqa: E402
import life                                 # noqa: E402
import models                               # noqa: E402
import spire                                # noqa: E402
from bake import merged, shade, soften, whole      # noqa: E402
from glb import write_glb                   # noqa: E402
from shapes import Geo, detail, posed       # noqa: E402

# How a surface shines, kept in the fourth colour channel: below 128 gloss, from 128 light of its own. render/shine.ts reads it.
FINISH = {'stone': 0, 'rock': 0, 'sand': 0, 'panes': 0, 'coral': 10, 'leaf': 14, 'suit': 10, 'sail': 8, 'sash': 24, 'wood': 20, 'fin': 30, 'fish': 40, 'hide': 58, 'horn': 44, 'enamel': 70, 'wing': 60, 'brass': 118, 'gold': 118,
          'faint': 150, 'visor': 200, 'warm': 235, 'lamps': 255, 'glow': 255}
CAMERAS = [(0, 12.1, 55.0), (9.8, 3.0, 55.0)]                                  # height of the target, elevation, distance: dive/views.ts
MID = (spire.MID, 0, 0)


def join(**parts: models.Mesh | Geo) -> models.Mesh:
    """One mesh from shapes by surface."""
    return models.join(FINISH, parts)


def spare(g: Geo) -> np.ndarray:
    """What a shape keeps in its fourth colour channel, as second coordinates."""
    kept = g.arrays()[2][:, 3]
    return np.stack([kept, 0 * kept], -1)


def told(**parts: Geo) -> models.Mesh:
    """One mesh whose second coordinates hold the spare channel."""
    shown = {k: g for k, g in parts.items() if g.n}
    return (*join(**shown), np.vstack([spare(g) for g in shown.values()]))


def front(mesh: models.Mesh, spread: float = 6.0) -> models.Mesh:
    return models.seen(mesh, CAMERAS, spread)


def leviathan_models() -> dict:
    rng = np.random.default_rng(8)
    body = join(hide=leviathan.tube().merge(leviathan.scales(rng)), horn=leviathan.plates())
    with detail(.8):
        sail, flanks = leviathan.sail(), leviathan.flanks()
        crust = leviathan.crust(rng)
        skull, jaw, ear, beard = leviathan.skull(), leviathan.jaw(), leviathan.ear(), leviathan.beard()
        seal = leviathan.seal()
    skull_mesh, jaw_mesh = shade([join(**skull), join(**jaw)], .6, .6)
    return {'body': body, 'sail': told(**sail), 'flanks': told(**flanks), 'crust': join(coral=crust), 'skull': skull_mesh, 'jaw': jaw_mesh, 'ear': told(**ear), 'beard': told(**beard), 'eye': join(warm=leviathan.eye()), 'lids': join(horn=leviathan.lids()),
            'seal-ring': join(gold=seal['gold']), 'seal-disc': join(hide=seal['hide'])}


def diver_model(pose: str) -> models.Mesh:
    """Second coordinates: how far down the legs a point lies, and on which side."""
    with detail(.8):
        parts, hip, axis = halcyon.diver(pose)
    mesh = shade([join(**parts)], .5, .45)[0]
    down = mesh[0] - hip
    return (*mesh, np.stack([np.clip(-(down @ axis), 0, None), np.sign(down[:, 0])], -1))


def craft_models() -> dict:
    with detail(.85):
        vessel = halcyon.vessel()
        mesh = shade([join(**vessel)], 1.0, .5)[0]
        x, y = np.abs(mesh[0][:, 0]), mesh[0][:, 1]
        wing = np.where((x > 1.30) & (y > -.62) & (mesh[0][:, 2] < .4), x - 1.30, 0)
        hull = front((*mesh, np.stack([wing, np.sign(mesh[0][:, 0])], -1)), 30)
        ship = told(**halcyon.ship())
    ship = (*shade([ship[:4]], 1.0, .5)[0], ship[4])
    return {'vessel': hull, 'air': join(faint=halcyon.air()), 'glass': join(visor=halcyon.glass()), 'link': join(brass=halcyon.link()), 'ship': ship} | {f'diver-{pose}': diver_model(pose) for pose in halcyon.POSES}


def spire_models() -> dict:
    rng = np.random.default_rng(23)
    tower = spire.spire(rng)
    with detail(.8):
        rubble = spire.rubble(rng)
        near, far = spire.city(spire.TOWERS, ((0, 3), (1, 2))), spire.city(spire.TOWERS_WIDE, ((0, 2), (1, 4)))
        aside = spire.beside(rng)
    solid = front(join(stone=posed(tower['stone'], MID), gold=posed(tower['gold'], MID)))
    walls, stones, wings = shade([solid, front(join(stone=rubble)), front(join(stone=aside['stone'], gold=aside['gold']))], 2.4, .75)
    return {'spire': walls, 'rubble': stones, 'panes': told(panes=posed(tower['panes'], MID)), 'great-bell': join(gold=spire.great_bell()), 'floor': shade([join(sand=spire.floor())], 3.0, .7, [solid])[0],
            'city': front(join(stone=near['stone'])), 'city-panes': told(panes=near['panes']), 'city-lamps': told(lamps=near['lamps']),
            'aside': wings, 'aside-panes': told(panes=aside['panes']), 'aside-lamps': told(lamps=aside['lamps']),
            'city-wide': front(join(stone=far['stone'])), 'city-wide-panes': told(panes=far['panes'])}


def reef(rng: np.random.Generator, places: tuple, wide: bool) -> dict:
    rocks, ledges = spire.reefs(rng, places)
    with detail(.6 if wide else .75):
        corals, stones, spots = life.growth(rng, ledges, wide)
        kelp = life.forest(rng, wide)
    rock = merged([models.finished(soften(g, .20, int(110 * high), 3), 0) for g, (_, _, high, _) in zip(rocks, places)] + [join(rock=g) for g in stones])
    rock, coral = shade([front(rock), front(join(coral=corals), 20)], 1.6, .7)
    end = '-wide' if wide else ''
    return {f'reef{end}': merged([rock, coral]), f'kelp{end}': told(leaf=kelp), f'flower-spots{end}': life.spots_mesh(spots)}


def life_models() -> dict:
    out = reef(np.random.default_rng(23), spire.REEFS, False) | reef(np.random.default_rng(29), spire.REEFS_WIDE, True)
    white, black = np.ones(3), np.zeros(3)
    for k in range(3):
        out[f'cloud-{k}'] = models.finished(whole(soften(hall.cloud(k + 3, white, black), .16, 1500, 2)), 0)
    return out | {'flower': join(faint=life.flower()), 'fish': join(fish=life.fish()), 'manta': told(fish=life.manta()), 'jelly': told(faint=life.jelly())}


def main(path: str) -> None:
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    meshes = {}
    for part in (leviathan_models, craft_models, spire_models, life_models):
        meshes |= part(); print(f'PART {part.__name__} {time.time() - t0:.0f} s', flush=True)
    report = write_glb(path, meshes)
    for name, v, t in report:
        print(f'MODEL {name:20s} {v:6d} points {t:6d} triangles')
    print(f'DONE {os.path.getsize(path) / 1024:.0f} KB, {sum(r[2] for r in report)} triangles, {time.time() - t0:.0f} s')


main(sys.argv[sys.argv.index('--') + 1])
