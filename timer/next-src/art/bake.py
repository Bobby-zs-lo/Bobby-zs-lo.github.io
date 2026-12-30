"""Shared by the model builders: melting shapes together, and shade in corners."""
import bpy
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

RAYS = 40


def soften(geo, voxel, triangles, rounds=6):
    """Melt overlapping balls into one soft shape with few triangles. Colours come from the nearest original point."""
    pos, _, col, tri = geo.arrays()
    me = bpy.data.meshes.new('soft'); me.from_pydata(pos.tolist(), [], tri.tolist())
    ob = bpy.data.objects.new('soft', me); bpy.context.scene.collection.objects.link(ob)
    melt = ob.modifiers.new('melt', 'REMESH'); melt.mode, melt.voxel_size, melt.use_smooth_shade = 'VOXEL', voxel, True
    relax = ob.modifiers.new('relax', 'SMOOTH'); relax.factor, relax.iterations = .5, rounds
    bpy.context.view_layer.update()
    count = sum(len(p.vertices) - 2 for p in ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data.polygons)
    less = ob.modifiers.new('less', 'DECIMATE'); less.ratio = min(1, triangles / count)
    done = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    done.calc_loop_triangles()
    p = np.array([v.co for v in done.vertices]); n = np.array([v.normal for v in done.vertices])
    t = np.array([q.vertices for q in done.loop_triangles])
    tree = KDTree(len(pos))
    for i, v in enumerate(pos):
        tree.insert(v, i)
    tree.balance()
    c = np.array([np.mean([col[i] for _, i, _ in tree.find_n(v, 4)], 0) for v in p])
    bpy.data.objects.remove(ob)
    return p, n, c, t


def whole(mesh: tuple[np.ndarray, ...], least: float = .05) -> tuple[np.ndarray, ...]:
    """The same mesh without crumbs: pieces with less than `least` of all triangles are left out."""
    *points, t = mesh
    piece = np.arange(len(points[0]))
    while True:
        low = piece[t].min(1)
        after = piece.copy()
        for corner in t.T:
            np.minimum.at(after, corner, low)
        if (after == piece).all():
            break
        piece = after
    of = piece[t[:, 0]]
    count = np.bincount(of, minlength=len(piece))
    return (*points, t[count[of] >= least * len(t)])


def directions():
    """Rays spread over a half sphere, more of them near the middle."""
    k = np.arange(RAYS)
    up = np.sqrt(1 - (k + .5) / RAYS)
    a = k * 2.399963
    out = np.sqrt(1 - up ** 2)
    return np.stack([out * np.cos(a), out * np.sin(a), up], -1)


def shade(meshes, reach=2.2, strength=.85, others=()):
    """Darken what lies in corners. Every mesh in the list casts shade on the others."""
    offset, verts, tris = 0, [], []
    for m in [*meshes, *others]:
        verts.append(m[0]); tris.append(m[3] + offset); offset += len(m[0])
    tree = BVHTree.FromPolygons(np.vstack(verts).tolist(), np.vstack(tris).tolist(), all_triangles=True)
    rays, out = directions(), []
    for pos, nrm, col, tri, *rest in meshes:
        light = np.empty(len(pos))
        side = np.cross(nrm, np.where(np.abs(nrm[:, :1]) < .9, [[1., 0, 0]], [[0, 1., 0]]))
        side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-9)
        across = np.cross(nrm, side)
        for i in range(len(pos)):
            start = Vector(pos[i] + nrm[i] * .012)
            ways = rays[:, :1] * side[i] + rays[:, 1:2] * across[i] + rays[:, 2:] * nrm[i]
            blocked = 0.0
            for w in ways:
                hit = tree.ray_cast(start, Vector(w), reach)
                if hit[0] is not None:
                    blocked += 1 - (hit[3] / reach) ** .7 * .6
            light[i] = 1 - strength * blocked / RAYS
        dark = np.stack([light ** 1.15, light ** 1.2, light], -1)               # shade leans a little to blue
        c = col.copy(); c[:, :3] *= dark; c[:, 3] *= light
        out.append((pos, nrm, c, tri, *rest))
    return out


def merged(parts):
    offset, out = 0, []
    for p, n, c, t in parts:
        out.append((p, n, c, t + offset)); offset += len(p)
    return tuple(np.vstack([o[k] for o in out]) for k in range(4))
