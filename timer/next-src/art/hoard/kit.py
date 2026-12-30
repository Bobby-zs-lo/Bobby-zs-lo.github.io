"""Extra shapes for the older, more dramatic look: lofted forms, scale armour, blades and light beams. y-up."""
import math
import numpy as np
from shapes import Geo, cut, hx, mix, spline


def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


def loft(g, sections, color, p=2.5, seg=32, sub=6, paint=None):
    """Form along z. sections: (z, y, half width, height above, height below). p: 2 is round, more is boxier."""
    sub, seg = cut(sub, 2), cut(seg, 8)
    s = spline(sections, sub)
    a = np.linspace(0, math.tau, seg, endpoint=False)
    c, q = np.cos(a), np.sin(a)
    px, py = np.sign(c) * np.abs(c) ** (2 / p), np.sign(q) * np.abs(q) ** (2 / p)
    v = [np.stack([px * max(w, .004), y + np.where(py > 0, py * max(u, .004), py * max(d, .004)), np.full(seg, z)], -1) for z, y, w, u, d in s]
    m = len(v)
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(m - 1) for j in range(seg)]
    f += [[m * seg, (j + 1) % seg, j] for j in range(seg)] + [[m * seg + 1, (m - 1) * seg + j, (m - 1) * seg + (j + 1) % seg] for j in range(seg)]
    col = np.tile(color, (m * seg + 2, 1)) if paint is None else np.vstack([paint(px, py, z) for z in s[:, 0]] + [np.tile(color, (2, 1))])
    return g.add(np.vstack([*v, v[0].mean(0), v[-1].mean(0)]), f, col, True)


def plant(g, template, at, up, forward, size, tint):
    """Copies of a small shape, each with its own up and forward direction. size: one number or three per copy."""
    tv, tc = np.vstack(template.v), np.vstack(template.c)
    up, z = unit(up), np.asarray(forward, float)
    x = unit(np.cross(up, z)); z = np.cross(x, up)
    size = np.asarray(size, float)
    size = size[:, None] * np.ones(3) if size.ndim == 1 else size
    v = np.einsum('nmk,nkj->nmj', tv[None] * size[:, None, :], np.stack([x, up, z], 1)) + np.asarray(at, float)[:, None, :]
    c = np.clip(tc[None] * np.asarray(tint, float)[:, None, None], 0, 1)
    k = len(tv)
    return g.add(v.reshape(-1, 3), [[i + n * k for i in f] for n in range(len(v)) for f in template.f], c.reshape(-1, tc.shape[1]), template.smooth[0])


def scale_plate(edge, ridge):
    """One pointed scale with a raised keel. Tip towards +z."""
    v = [(0, 0, -.5), (.44, .0, -.08), (0, .20, -.12), (-.44, .0, -.08), (0, .13, .66), (0, -.05, .1)]
    f = [[0, 2, 1], [0, 3, 2], [1, 2, 4], [2, 3, 4], [1, 4, 5], [3, 5, 4]]
    c = np.array([edge, edge, ridge, edge, ridge, edge])
    return Geo().add(np.array(v, float), f, c, True)


def blade(length, width, base, tip, bend=.35):
    """Flat curved spike along +y, leaning towards +z."""
    t = np.linspace(0, 1, 7)
    mid = np.stack([np.zeros(7), t * length, bend * length * t ** 2], -1)
    w = width * (1 - t ** 1.4) + .004
    v, c = [], []
    for i in range(7):
        v += [mid[i] + [0, 0, w[i]], mid[i] + [w[i] * .30, 0, 0], mid[i] - [0, 0, w[i]], mid[i] - [w[i] * .30, 0, 0]]
        c += [mix(base, tip, t[i])] * 4
    f = [[i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j] for i in range(6) for j in range(4)]
    return Geo().add(np.array(v), f, np.array(c))


def feather(g, root, tip, width, flat, a, b, white=None, n=12, seg=10):
    """Flat pointed feather. white: (from, to) part of the length that is white."""
    n, seg = cut(n, 5), cut(seg, 4)
    root, tip = np.asarray(root, float), np.asarray(tip, float)
    d = tip - root; d_ = unit(d)
    side = unit(np.cross(d_, np.asarray(flat, float))); up = np.cross(side, d_)
    q = np.linspace(0, math.tau, seg, endpoint=False)
    v, c = [], []
    for i in range(n):
        t = i / (n - 1)
        w = width * max(.03, math.sin(math.pi * (.14 + .86 * t) ** 1.5) ** .7)
        v.append(root + d * t + np.cos(q)[:, None] * side * w + np.sin(q)[:, None] * up * w * .16)
        c.append(np.tile(hx('#eef0ff') if white and white[0] < t < white[1] else mix(a, b, t), (seg, 1)))
    f = [[(i + 1) * seg + j, (i + 1) * seg + (j + 1) % seg, i * seg + (j + 1) % seg, i * seg + j] for i in range(n - 1) for j in range(seg)]
    return g.add(np.vstack(v), f, np.vstack(c), True)


def ribbon(g, points, widths, normal, color, end=None, thick=.012):
    """Flat band of cloth along a curve."""
    line = spline(np.column_stack([np.asarray(points, float), widths]), cut(10, 2))
    p, w = line[:, :3], line[:, 3]
    side = unit(np.cross(unit(np.gradient(p, axis=0)), np.asarray(normal, float)))
    n = unit(np.cross(side, np.gradient(p, axis=0)))
    v = np.concatenate([np.stack([p + side * w[:, None], p + n * thick, p - side * w[:, None], p - n * thick], 1)]).reshape(-1, 3)
    m = len(p)
    f = [[i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j] for i in range(m - 1) for j in range(4)]
    col = np.repeat([mix(color, color if end is None else end, i / (m - 1)) for i in range(m)], 4, 0)
    return g.add(v, f, col, True)
