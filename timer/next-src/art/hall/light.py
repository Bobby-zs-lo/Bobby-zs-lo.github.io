"""Blender: how much light reaches every point, one lamp after the other, with all that is thrown back by walls and floor.
The scene colours and mixes the lamps itself, so it can light them one by one."""
from __future__ import annotations

import math
from collections.abc import Callable, Sequence

import bpy
import numpy as np
from mathutils import Matrix
from plan import BAYS, STEP

Lamp = Callable[[], None]
KEPT = 4                                              # lamps per point


def y_up(v: np.ndarray) -> np.ndarray:
    return np.stack([v[:, 0], -v[:, 2], v[:, 1]], -1)


def to_object(name: str, mesh: tuple[np.ndarray, ...], turns: Sequence[int] = (0,)) -> list[bpy.types.Object]:
    """The mesh, and copies of it so many bays further. The first one can be baked."""
    p, n, c, t = mesh[:4]
    out = []
    for i, k in enumerate(turns):
        if i < 2:                                                                # the copies share one mesh, the baked one has its own
            me = bpy.data.meshes.new(name)
            me.from_pydata(y_up(p).tolist(), [], t.tolist())
            me.polygons.foreach_set('use_smooth', np.ones(len(t), bool))
            me.normals_split_custom_set_from_vertices(y_up(n).tolist())
            paint = me.color_attributes.new('paint', 'FLOAT_COLOR', 'POINT')
            paint.data.foreach_set('color', np.hstack([c[:, :3], np.ones((len(c), 1))]).astype(np.float32).ravel())
            me.materials.append(surface())
        ob = bpy.data.objects.new(f'{name}-{k}', me)
        bpy.context.scene.collection.objects.link(ob)
        ob.matrix_world = Matrix.Rotation(-k * STEP, 4, 'Z')
        out.append(ob)
    return out


def surface() -> bpy.types.Material:
    known = bpy.data.materials.get('painted')
    if known:
        return known
    m = bpy.data.materials.new('painted')
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    paint, matt, out = t.nodes.new('ShaderNodeVertexColor'), t.nodes.new('ShaderNodeBsdfDiffuse'), t.nodes.new('ShaderNodeOutputMaterial')
    paint.layer_name = 'paint'
    t.links.new(paint.outputs['Color'], matt.inputs['Color'])
    t.links.new(matt.outputs[0], out.inputs['Surface'])
    return m


def setup(samples: int) -> None:
    s = bpy.context.scene
    for o in list(s.collection.objects):
        bpy.data.objects.remove(o)
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    prefs.compute_device_type = 'OPTIX'
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == 'OPTIX'
    s.cycles.device, s.cycles.samples, s.cycles.max_bounces, s.cycles.diffuse_bounces = 'GPU', samples, 5, 5
    s.cycles.use_denoising, s.cycles.sample_clamp_indirect = False, 4
    s.world = bpy.data.worlds.new('dark')
    s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
    s.render.bake.target, s.render.bake.margin = 'VERTEX_COLORS', 0


def bulb(at: Sequence[float], power: float, size: float) -> None:
    light = bpy.data.lights.new('lamp', 'POINT')
    light.energy, light.shadow_soft_size = power, size
    _hang(light, Matrix.Translation((at[0], -at[2], at[1])))


def sheet_of_light(at: Sequence[float], towards: Sequence[float], wide: float, high: float, power: float) -> None:
    """A rectangle that shines to one side."""
    light = bpy.data.lights.new('lamp', 'AREA')
    light.energy, light.shape, light.size, light.size_y = power, 'RECTANGLE', wide, high
    way = np.asarray(towards, float) - np.asarray(at, float)
    way = way / np.linalg.norm(way)
    back = -np.array([way[0], -way[2], way[1]])
    side = np.cross([0, 0, 1.0], back) if abs(back[2]) < .98 else np.array([1.0, 0, 0])
    side /= np.linalg.norm(side)
    turn = Matrix(np.column_stack([side, np.cross(back, side), back]).tolist()).to_4x4()
    _hang(light, Matrix.Translation((at[0], -at[2], at[1])) @ turn)


def sun(way: Sequence[float], strength: float, soft: float) -> None:
    """way: towards the light."""
    light = bpy.data.lights.new('lamp', 'SUN')
    light.energy, light.angle = strength, math.radians(soft)
    z = np.array([way[0], -way[2], way[1]], float)
    z /= np.linalg.norm(z)
    x = np.cross([0, 1.0, 0], z); x /= np.linalg.norm(x)
    _hang(light, Matrix(np.column_stack([x, np.cross(z, x), z]).tolist()).to_4x4())


def _hang(light: bpy.types.Light, where: Matrix) -> None:
    o = bpy.data.objects.new('lamp', light)
    bpy.context.scene.collection.objects.link(o)
    o.matrix_world = where


def all_round(lamp: Callable[[float, float], None]) -> None:
    """The same lamp in every bay; it gets the sine and cosine of the turn."""
    for k in range(BAYS):
        lamp(math.sin(k * STEP), math.cos(k * STEP))


def bake(objects: Sequence[bpy.types.Object], lamps: Sequence[Lamp]) -> list[np.ndarray]:
    """For every object: the light at its points, points x lamps."""
    out = [np.zeros((len(o.data.vertices), KEPT)) for o in objects]
    for o in objects:
        o.data.color_attributes.new('light', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = o.data.color_attributes['light']
    for k, lamp in enumerate(lamps):
        lamp()
        for o, light in zip(objects, out):
            bpy.ops.object.select_all(action='DESELECT')
            o.select_set(True)
            bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target='VERTEX_COLORS')
            values = np.empty(len(light) * 4, np.float32)
            o.data.color_attributes['light'].data.foreach_get('color', values)
            light[:, k] = values.reshape(-1, 4)[:, :3].mean(1)
        for o in [o for o in bpy.data.objects if o.type == 'LIGHT']:
            bpy.data.objects.remove(o)
    return out


def calmed(light: np.ndarray, tri: np.ndarray, rounds: int = 2) -> np.ndarray:
    """Takes the grain out: every point moves half way to the mean of its neighbours."""
    a = np.concatenate([tri[:, 0], tri[:, 1], tri[:, 2], tri[:, 1], tri[:, 2], tri[:, 0]])
    b = np.concatenate([tri[:, 1], tri[:, 2], tri[:, 0], tri[:, 0], tri[:, 1], tri[:, 2]])
    count = np.maximum(np.bincount(a, minlength=len(light)), 1)[:, None]
    for _ in range(rounds):
        near = np.stack([np.bincount(a, light[b, k], len(light)) for k in range(light.shape[1])], -1) / count
        light = np.where(np.bincount(a, minlength=len(light))[:, None] > 0, .5 * light + .5 * near, light)
    return light
