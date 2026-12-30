"""Small geometry kit for the models. World space is y-up. Colours are linear rgb, plus a mask that says how much of the wearer's cloth colour is added."""
import math
import numpy as np

RNG = np.random.default_rng(11)


def hx(h):
    """sRGB hex to linear RGB."""
    c = np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)


def mix(a, b, t):
    return np.asarray(a) + (np.asarray(b) - np.asarray(a)) * t


def vary(c, amount):
    return np.clip(np.asarray(c) * (1 + (RNG.random() - .5) * amount), 0, 1)


def rot_y(v, r):
    c, s = math.cos(r), math.sin(r)
    x, y, z = v[..., 0], v[..., 1], v[..., 2]
    return np.stack([c * x + s * z, y, -s * x + c * z], -1)


def noise2(x, y, seed=0):
    """Smooth value noise in 0..1."""
    def h(i, j):
        n = np.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453
        return n - np.floor(n)
    i, j = np.floor(x), np.floor(y)
    f, g = x - i, y - j
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    return (h(i, j) * (1 - f) + h(i + 1, j) * f) * (1 - g) + (h(i, j + 1) * (1 - f) + h(i + 1, j + 1) * f) * g


# ── a bevelled box: 8 corners x 3 vertices ──────────────────────────────────
_SIGNS = np.array([[x, y, z] for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float)


def _box_faces():
    vid = lambda c, a: c * 3 + a
    find = lambda s: next(i for i, q in enumerate(_SIGNS) if tuple(q) == tuple(s))
    pos = np.array([_SIGNS[c] * [1 if k == a else .8 for k in range(3)] for c in range(8) for a in range(3)])
    faces = []
    for a in range(3):
        b, c = (a + 1) % 3, (a + 2) % 3
        for s in (-1, 1):                                  # six flat sides
            ring = []
            for sb, sc in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                q = [0, 0, 0]; q[a], q[b], q[c] = s, sb, sc
                ring.append(vid(find(q), a))
            faces.append(ring)
        for sb in (-1, 1):                                 # twelve chamfered edges
            for sc in (-1, 1):
                q0, q1 = [0, 0, 0], [0, 0, 0]
                q0[a], q0[b], q0[c] = -1, sb, sc
                q1[a], q1[b], q1[c] = 1, sb, sc
                i, j = find(q0), find(q1)
                faces.append([vid(i, b), vid(j, b), vid(j, c), vid(i, c)])
    faces += [[vid(c, 0), vid(c, 1), vid(c, 2)] for c in range(8)]
    out = []
    for f in faces:                                        # make every face point outward
        p = pos[f]
        n = np.cross(p[1] - p[0], p[2] - p[0])
        out.append(f if np.dot(n, p.mean(0)) > 0 else f[::-1])
    return out


_BOX = _box_faces()


class Geo:
    """Collects vertices, faces and colours, then becomes one Blender object."""

    def __init__(self):
        self.v, self.c, self.f, self.smooth, self.n = [], [], [], [], 0

    def add(self, verts, faces, color, smooth=False):
        verts = np.asarray(verts, float)
        color = np.atleast_2d(np.asarray(color, float))
        if color.shape[1] == 3:
            color = np.hstack([color, np.zeros((len(color), 1))])
        self.v.append(verts)
        self.c.append(np.broadcast_to(color, (len(verts), 4)).copy())
        self.f += [[i + self.n for i in f] for f in faces]
        self.smooth += [smooth] * len(faces)
        self.n += len(verts)
        return self

    def merge(self, other, at=(0, 0, 0), r=0.0, scale=1.0):
        """Place a copy of another Geo."""
        for v, c in zip(other.v, other.c):
            self.v.append(rot_y(v * scale, r) + np.asarray(at, float))
            self.c.append(c)
        self.f += [[i + self.n for i in f] for f in other.f]
        self.smooth += other.smooth
        self.n += other.n
        return self

    def box(self, p, s, color, r=0.0, taper=1.0, bevel=.035, wobble=0.0):
        h = np.asarray(s, float) / 2
        b = min(bevel, h.min() * .45)
        v = np.array([_SIGNS[c] * [h[k] if k == a else h[k] - b for k in range(3)] for c in range(8) for a in range(3)])
        if wobble:
            v += np.repeat(RNG.normal(0, wobble, (8, 3)), 3, 0)
        if taper != 1:
            k = np.where(v[:, 1] > 0, taper, 1.0)
            v[:, 0] *= k; v[:, 2] *= k
        return self.add(rot_y(v, r) + np.asarray(p, float), _BOX, color)

    def ball(self, p, radii, color, seg=20, rows=14, paint=None, tilt=(0, 0), lumps=0.0, seed=0):
        """Ellipsoid. paint(unit_vertices) may return a colour per vertex."""
        u = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        w = np.linspace(0, math.pi, rows + 1)[1:-1]
        ring = np.array([[math.sin(b) * math.sin(a), math.cos(b), math.sin(b) * math.cos(a)] for b in w for a in u])
        unit = np.vstack([[0, 1, 0], ring, [0, -1, 0]])
        k = np.ones(len(unit))
        if lumps:
            k += lumps * (noise2(unit[:, 0] * 2.3 + seed, unit[:, 1] * 2.3 + unit[:, 2] * 1.9, seed) - .5)
        v = unit * k[:, None] * np.broadcast_to(np.asarray(radii, float), (3,))
        v = tilt_x(v, tilt[0]); v = tilt_z(v, tilt[1])
        n, last = len(w), len(unit) - 1
        f = [[0, 1 + i, 1 + (i + 1) % seg] for i in range(seg)]
        for a in range(n - 1):
            for i in range(seg):
                i2 = (i + 1) % seg
                f.append([1 + a * seg + i, 1 + (a + 1) * seg + i, 1 + (a + 1) * seg + i2, 1 + a * seg + i2])
        f += [[last, 1 + (n - 1) * seg + (i + 1) % seg, 1 + (n - 1) * seg + i] for i in range(seg)]
        return self.add(v + np.asarray(p, float), f, color if paint is None else paint(unit), True)

    def tube(self, a, b, ra, rb, color, seg=12, caps=True, smooth=True):
        a, b = np.asarray(a, float), np.asarray(b, float)
        d = b - a
        d = d / (np.linalg.norm(d) + 1e-9)
        s = np.cross(d, [0, 0, 1] if abs(d[2]) < .9 else [1, 0, 0]); s /= np.linalg.norm(s)
        t = np.cross(d, s)
        ang = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        ring = np.cos(ang)[:, None] * s + np.sin(ang)[:, None] * t
        v = np.vstack([a + ring * ra, b + ring * rb])
        f = [[i, (i + 1) % seg, seg + (i + 1) % seg, seg + i] for i in range(seg)]
        self.add(v, f, color, smooth)
        if caps:
            self.add(np.vstack([a + ring * ra]), [list(range(seg))[::-1]], color)
            self.add(np.vstack([b + ring * rb]), [list(range(seg))], color)
        return self

    def limb(self, pts, radii, color):
        """Rounded limb through points (balls joined by tubes)."""
        for p, r in zip(pts, radii):
            self.ball(p, r, color, 14, 10)
        for i in range(len(pts) - 1):
            self.tube(pts[i], pts[i + 1], radii[i], radii[i + 1], color, 14, False)
        return self

    def torus(self, p, R, r, color, seg=28, sides=10, squash=1.0, tilt=(0, 0)):
        a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        b = np.linspace(0, 2 * math.pi, sides, endpoint=False)
        v = np.array([[(R + r * math.cos(q)) * math.sin(o), r * squash * math.sin(q), (R + r * math.cos(q)) * math.cos(o)] for o in a for q in b])
        v = tilt_z(tilt_x(v, tilt[0]), tilt[1])
        f = [[i * sides + j, ((i + 1) % seg) * sides + j, ((i + 1) % seg) * sides + (j + 1) % sides, i * sides + (j + 1) % sides]
             for i in range(seg) for j in range(sides)]
        return self.add(v + np.asarray(p, float), f, color, True)

    def arrays(self):
        """(positions, normals, colours, triangles). Smooth faces share normals, flat faces keep their edges."""
        v, c = np.vstack(self.v), np.vstack(self.c)
        tri, smooth = [], []
        for f, sm in zip(self.f, self.smooth):
            for k in range(1, len(f) - 1):
                tri.append((f[0], f[k], f[k + 1])); smooth.append(sm)
        tri, smooth = np.array(tri), np.array(smooth)
        face = np.cross(v[tri[:, 1]] - v[tri[:, 0]], v[tri[:, 2]] - v[tri[:, 0]])
        shared = np.zeros_like(v)
        for k in range(3):
            np.add.at(shared, tri[smooth, k], face[smooth])
        unit = lambda a: a / np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-12)
        flat = tri[~smooth].reshape(-1)
        pos = np.vstack([v, v[flat]])
        nrm = np.vstack([unit(shared), np.repeat(unit(face[~smooth]), 3, 0)])
        col = np.vstack([c, c[flat]])
        return pos, nrm, col, np.vstack([tri[smooth].reshape(-1, 3), (np.arange(len(flat)) + len(v)).reshape(-1, 3)])


def tilt_x(v, r):
    if not r:
        return v
    c, s = math.cos(r), math.sin(r)
    return np.stack([v[:, 0], c * v[:, 1] - s * v[:, 2], s * v[:, 1] + c * v[:, 2]], -1)


def tilt_z(v, r):
    if not r:
        return v
    c, s = math.cos(r), math.sin(r)
    return np.stack([c * v[:, 0] - s * v[:, 1], s * v[:, 0] + c * v[:, 1], v[:, 2]], -1)
