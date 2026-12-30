"""Nocturne, the dragon of The Hoard: an original character. Long, armoured, midnight violet, with ember light between the belly plates."""
from __future__ import annotations

import math
from collections.abc import ItemsView, Sequence

import numpy as np
from kit import blade, loft, plant, scale_plate, unit
from shapes import Geo, cut, hx, mix, spline, sweep

HIDE, DARK, RIDGE = hx('#4a3c92'), hx('#1f1848'), hx('#9a8df0')
PLATE, PLATE2, EMBER = hx('#d8a24a'), hx('#8a5a34'), hx('#ff8b2e')
HORN, TIP, BONE = hx('#2a2048'), hx('#f0c877'), hx('#fff1d6')
WEB, WEB2, WEB3 = hx('#2c1d63'), hx('#a02a6c'), hx('#ff7a4d')
EYE = hx('#ffd257')
SCALE = scale_plate(HIDE, RIDGE)


Vec = Sequence[float] | np.ndarray


class Parts:
    """The dragon by surface: hide, wings, metal-like plates, bone and light."""

    def __init__(self) -> None:
        self.hide, self.web, self.plate, self.bone, self.glow = (Geo() for _ in range(5))

    def items(self) -> ItemsView[str, Geo]:
        return {'hide': self.hide, 'web': self.web, 'plate': self.plate, 'bone': self.bone, 'glow': self.glow}.items()


class Spine:
    """A smooth curve that knows, at every distance along it, how thick the body is there and where its back points."""

    def __init__(self, rows: Sequence[Sequence[float]]) -> None:
        self.rows = spline(rows, 14)
        self.far = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(self.rows[:, :3], axis=0), axis=1))])
        self.ahead = np.gradient(self.rows[:, :3], axis=0)
        self.length = self.far[-1]

    def frames(self, q: np.ndarray) -> tuple[np.ndarray, ...]:
        """Middle, radius, and the directions ahead, back and sideways."""
        row = np.stack([np.interp(q, self.far, self.rows[:, k]) for k in range(7)], -1)
        ahead = unit(np.stack([np.interp(q, self.far, self.ahead[:, k]) for k in range(3)], -1))
        back = unit(row[:, 4:7] - ahead * (row[:, 4:7] * ahead).sum(1)[:, None])
        return row[:, :3], row[:, 3], ahead, back, np.cross(ahead, back)

    def frame(self, x: float) -> list[np.ndarray]:
        return [part[0] for part in self.frames(np.array([x]))]


def hide_on(spine: Spine) -> Geo:
    """The smooth skin, a closed tube."""
    m, n = 170, 40
    c, r, _, back, side = spine.frames(np.linspace(0, spine.length, m))
    phi = np.linspace(0, math.tau, n, endpoint=False)
    v = (c[:, None] + r[:, None, None] * (np.cos(phi)[None, :, None] * back[:, None] + np.sin(phi)[None, :, None] * side[:, None])).reshape(-1, 3)
    col = np.tile(np.array([mix(DARK, HIDE, t) for t in np.clip(.5 + .5 * np.cos(phi), 0, 1)]), (m, 1))
    f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m - 1) for j in range(n)]
    f += [[m * n, (j + 1) % n, j] for j in range(n)] + [[m * n + 1, (m - 1) * n + j, (m - 1) * n + (j + 1) % n] for j in range(n)]
    return Geo().add(np.vstack([v, c[0], c[-1]]), f, np.vstack([col, HIDE, HIDE]), True)


def scales_on(hide: Geo, spine: Spine, scale: float) -> None:
    """Staggered rows of scales over the back."""
    pos, up, fwd, size, tint = [], [], [], [], []
    x, row, rng = 0.0, 0, np.random.default_rng(8)
    while x < spine.length - .05:
        c, r, ahead, back, side = spine.frame(x)
        w = (.17 + .15 * r) * scale
        count = max(3, int(r * 2 * math.radians(112) / (w * .74)))
        for j in range(count + 1):
            a = math.radians(-112 + 224 * (j + .5 * (row % 2)) / count)
            if a > math.radians(114):
                continue
            out = math.cos(a) * back + math.sin(a) * side
            pos.append(c + out * r); up.append(out); fwd.append(ahead); size.append(w * (1.15 - .25 * abs(a) / 2)); tint.append((1.18 - .55 * abs(a) / 2) * rng.uniform(.88, 1.12))
        x += w * .62; row += 1
    plant(hide, SCALE, np.array(pos), np.array(up), np.array(fwd), np.array(size), np.array(tint))


def belly_on(d: Parts, spine: Spine, share: tuple[float, float], scale: float) -> None:
    """Belly plates, with glowing skin between them."""
    x, k = spine.length * share[0], cut(13, 7)
    a = np.radians(np.linspace(122, 238, k))
    strip = [[i, i + 1, k + i + 1, k + i] for i in range(k - 1)]
    while x < spine.length * share[1]:
        c, r, ahead, back, side = spine.frame(x)
        step = (.13 + .17 * r) * scale
        out = np.cos(a)[:, None] * back + np.sin(a)[:, None] * side
        low, mid, high = c + out * r * 1.02, c + ahead * step * .55 + out * r * 1.10, c + ahead * step * .86 + out * r * 1.03
        d.plate.add(np.vstack([low, mid, high]), strip + [[k + i for i in f] for f in strip],
                    np.vstack([np.tile(PLATE2, (k, 1)), np.tile(PLATE, (k, 1)), np.tile(PLATE2, (k, 1))]), True).face(np.vstack([out, out, out]))
        d.glow.add(np.vstack([c + ahead * step * .80 + out * r * 1.015, c + ahead * step * 1.04 + out * r * 1.015]), strip, EMBER, True).face(np.vstack([out, out]))
        x += step


def fins_on(bone: Geo, spine: Spine, share: tuple[float, float], scale: float) -> None:
    """Blades along the back."""
    x = spine.length * share[0]
    while x < spine.length * share[1]:
        c, r, ahead, back, _ = spine.frame(x)
        h = (.26 + .46 * r) * scale
        plant(bone, blade(h, h * .42, HORN, TIP, .55), np.array([c + back * r * .94]), np.array([back]), np.array([ahead]), np.array([1.0]), np.array([1.0]))
        x += h * .86


def body(d: Parts, rows: Sequence[Sequence[float]], belly: tuple[float, float] = (.0, 1.0), fins: tuple[float, float] = (.03, .97), scale: float = 1.0) -> Geo:
    """Scales, belly plates and back fins along a spine; returns the skin. rows: x, y, z, radius, and the direction of the back."""
    spine = Spine(rows)
    scales_on(d.hide, spine, scale); belly_on(d, spine, belly, scale); fins_on(d.bone, spine, fins, scale)
    return hide_on(spine)


def claw(g: Geo, p: Vec, direction: Vec, size: float = .3) -> None:
    d = unit(direction)
    p = np.asarray(p, float)
    sweep(g, [p, p + d * size * .5 + [0, size * .16, 0], p + d * size + [0, -size * .22, 0]], (size * .24, size * .18, .008), mix(HORN, TIP, .25), 6, 10)


def foot(d: Parts, skin: Geo, p: Vec, yaw: float, size: float = 1.0, spread: float = .42) -> None:
    """Long toes that end in claws."""
    p = np.asarray(p, float)
    for k in (-1, 0, 1):
        a = yaw + k * spread
        t = np.array([math.sin(a), 0, math.cos(a)])
        e = p + t * .52 * size
        sweep(skin, [p + [0, .12 * size, 0], p + t * .28 * size + [0, .20 * size, 0], e + [0, .04 * size, 0]], (.17 * size, .15 * size, .10 * size), HIDE, 6, 14)
        claw(d.bone, e + [0, .05 * size, 0], t, .34 * size)


JAW_AT = (0, -.24, .34)


def eye() -> Parts:
    """The left eye of the viewer's right side, one high: the scene opens it by its height."""
    d = Parts()
    d.glow.ball((0, 0, 0), (.075, 1, .235), EYE, 24, 16)
    d.hide.ball((.062, 0, .02), (.03, .98, .030), DARK, 12, 10)
    return d


def head() -> tuple:
    """Wedge-shaped skull facing +z, about 2.3 long, and the jaw, which hangs at JAW_AT."""
    h = Parts()
    tone = lambda px, py, z: np.array([mix(DARK, HIDE, .45 + .55 * max(0, y)) for y in py])
    loft(h.hide, [(-.40, .04, .38, .40, .36), (.0, .08, .60, .50, .34), (.38, .08, .66, .48, .30), (.78, .05, .50, .40, .24), (1.22, .0, .36, .30, .18), (1.7, -.05, .31, .25, .15), (2.08, -.10, .26, .20, .12), (2.34, -.17, .12, .08, .06)], HIDE, 2.6, paint=tone)
    jaw = Parts()
    loft(jaw.hide, [(-.10, .0, .44, .10, .24), (.4, .0, .44, .08, .24), (.9, .0, .31, .06, .18), (1.4, .0, .25, .05, .13), (1.78, .03, .10, .04, .05)], DARK, 2.6)
    for s in (-1, 1):
        for k, z in enumerate(np.linspace(.62, 1.70, 7)):
            w = float(np.interp(z, (.4, .9, 1.4, 1.78), (.42, .29, .23, .10)))
            jaw.bone.tube((s * w * .86, .02, z), (s * w * .84, .02 + (.24 if k in (5,) else .13), z + .02), .042, .004, BONE, 7)
        sweep(jaw.bone, [(s * .36, -.14, .1), (s * .52, -.24, -.2), (s * .60, -.26, -.62)], (.09, .07, .01), HORN, 6, 10)
    sweep(jaw.bone, [(0, -.12, 1.45), (0, -.32, 1.40), (0, -.52, 1.18)], (.07, .05, .006), HORN, 6, 10)
    jaw.glow.ball((0, .02, .55), (.26, .05, .60), EMBER, 20, 12)
    for s in (-1, 1):
        sweep(h.hide, [(s * .16, .20, 1.50), (s * .32, .37, 1.02), (s * .56, .53, .58), (s * .74, .66, .08), (s * .80, .74, -.25)], (.04, .10, .14, .10, .01), RIDGE, 8, 14)     # brow
        sweep(h.hide, [(s * .30, -.10, 1.30), (s * .54, -.06, .74), (s * .72, -.02, .22), (s * .90, .08, -.40)], (.04, .10, .12, .01), mix(HIDE, RIDGE, .4), 8, 14)            # cheek
        horns = (([(.40, .46, -.02), (.62, .82, -.66), (.84, .95, -1.46), (.78, 1.34, -2.36)], (.18, .155, .10, .008)), ([(.58, .24, -.16), (.96, .36, -.74), (1.10, .68, -1.36)], (.12, .09, .008)),
                 ([(.60, -.02, -.12), (.98, -.04, -.56), (1.18, .10, -1.0)], (.09, .065, .008)))
        for pts, rad in horns:
            sweep(h.bone, [(s * x, y, z) for x, y, z in pts], rad, HORN, 10, 16, lambda t, n: np.tile(mix(HORN, TIP, max(0, t - .45) * 1.8) * (1 - .25 * (math.sin(t * 60) > .55)), (len(n), 1)))
        for k, z in enumerate(np.linspace(.98, 2.16, 8)):                      # upper teeth
            w = float(np.interp(z, (.78, 1.22, 1.7, 2.08, 2.34), (.50, .36, .31, .26, .12)))
            y = float(np.interp(z, (.78, 1.22, 1.7, 2.08), (-.16, -.16, -.17, -.20)))
            h.bone.tube((s * w * .88, y, z), (s * w * .90, y - (.30 if k == 6 else .15), z + .02), .046, .004, BONE, 7)
        h.glow.ball((s * .125, .035, 2.21), (.030, .022, .040), EMBER, 10, 8)
    sweep(h.bone, [(0, .14, 1.86), (0, .36, 1.78), (0, .56, 1.56)], (.085, .06, .006), HORN, 6, 12)
    for k, z in enumerate((.95, .62, .28, -.06)):
        plant(h.bone, blade(.22 + .07 * k, .13, HORN, TIP, .7), np.array([[0, .32 + .055 * k, z]]), np.array([[0, 1, 0]]), np.array([[0, 0, -1]]), np.array([1.0]), np.array([1.0]))
    rng = np.random.default_rng(2)
    p = np.array([(x * (1 - .28 * k), .47 - .03 * k - .35 * x * x, .28 + .20 * k + .10 * (j % 2)) for k in range(4) for j, x in enumerate((-.42, -.21, .0, .21, .42))])
    plant(h.hide, SCALE, p, np.stack([p[:, 0], np.ones(len(p)), np.zeros(len(p))], -1), np.tile([0, 0, -1], (len(p), 1)), np.full(len(p), .20), rng.uniform(.8, 1.1, len(p)))
    return h, jaw


def push_out(v: np.ndarray, blobs: Sequence, gap: float = .05) -> np.ndarray:
    v = np.array(v, float)
    for c, r in blobs:
        q = v - np.asarray(c, float)
        d = np.linalg.norm(q, axis=1)
        inside = d < r + gap
        v[inside] = np.asarray(c, float) + q[inside] / d[inside][:, None] * (r + gap)
    return v


def wing(d: Parts, skin: Geo, shoulder: Vec, elbow: Vec, wrist: Vec, tips: Sequence[Vec], root: Sequence[Vec], blobs: Sequence = (), sag: float = 0.0, thick: float = .13, tear: int = 1) -> None:
    """Large bat-like wing. The skin runs from indigo at the arm to burning red at the torn edge."""
    W, S, E = (np.asarray(p, float) for p in (wrist, shoulder, elbow))
    ends = [np.asarray(t, float) for t in tips] + [np.asarray(root, float)]
    rng = np.random.default_rng(tear)
    nS, nT = cut(26, 10), cut(26, 10)
    fan = [(W, ends[i], ends[i + 1]) for i in range(len(ends) - 1)] + [(E, W, ends[-1]), (S, E, ends[-1])]
    for i, (o, a, b) in enumerate(fan):
        outer = i < len(ends) - 1
        torn = rng.uniform(.0, .10, nT) * (np.arange(nT) % 5 == 2)
        v, c = [], []
        for s in np.linspace(0, 1, nS):
            for j, t in enumerate(np.linspace(0, 1, nT)):
                k = s * (1 - (.24 * math.sin(math.pi * t) ** .8 + torn[j]) * s ** 3) if outer else s
                v.append(o + ((a - o) * (1 - t) + (b - o) * t) * k + np.array([0, 0, -sag * math.sin(math.pi * t) * s]))
                heat = s if outer else .25 * s
                c.append(mix(mix(WEB, WEB2, min(1, heat * 1.35)), WEB3, max(0, heat - .72) * 2.6) * (1 - .30 * abs(math.sin(t * math.pi * 4)) ** 12))
        f = [[x * nT + y, x * nT + y + 1, (x + 1) * nT + y + 1, (x + 1) * nT + y] for x in range(nS - 1) for y in range(nT - 1)]
        d.web.add(push_out(v, blobs), f, np.array(c), True)
    arm = push_out([S, (S + E) / 2 + [0, .10, 0], E, (E + W) / 2 + [0, .08, 0], W], blobs, .10)
    sweep(skin, arm, (thick * 2.4, thick * 2.1, thick * 1.5, thick * 1.45, thick * 1.3), HIDE, 10, 18)
    out = unit(W - ends[len(ends) // 2])
    sweep(d.bone, [arm[-1], arm[-1] + out * .45 + [0, .12, .05], arm[-1] + out * .95 + [0, .02, .10]], (thick * 1.1, thick * .8, .008), HORN, 8, 12, lambda t, n: np.tile(mix(HORN, TIP, t), (len(n), 1)))
    for e in ends[:-1]:
        u = np.linspace(0, 1, 9)[:, None]
        line = push_out(W + (e - W) * u + np.array([0, .10, 0]) * np.sin(math.pi * u), blobs, .07)
        sweep(skin, line, np.linspace(thick * .95, .018, 9), mix(HIDE, DARK, .2), 5, 12)
        claw(d.bone, line[-1], unit(e - W), thick * 2.2)


def tail_blade(d: Parts, p: Vec, direction: Vec, up: Vec, size: float = 1.0) -> None:
    """A double-edged blade at the end of the tail."""
    f = unit(direction); u = unit(np.asarray(up, float) - f * np.dot(up, f)); s = np.cross(f, u)
    out = [(0, 0), (.42, .30), (.30, .55), (.52, .85), (.0, 2.0), (-.52, .85), (-.30, .55), (-.42, .30)]
    flat = np.array([np.asarray(p, float) + (s * x + f * y) * size for x, y in out])
    mid = np.asarray(p, float) + f * .75 * size
    v = np.vstack([flat, mid + u * .10 * size, mid - u * .10 * size])
    n = len(out)
    d.bone.add(v, [[i, (i + 1) % n, n] for i in range(n)] + [[(i + 1) % n, i, n + 1] for i in range(n)], np.vstack([[mix(HORN, TIP, .15 + .85 * min(1, y / 2)) for _, y in out], HORN, HORN]))


SLEEP_SPINE = [(-1.55, .66, 3.05, .46), (-2.55, .72, 2.72, .52), (-3.50, .86, 1.70, .62), (-3.45, 1.12, .42, .76), (-2.35, 1.38, -.55, 1.00), (-.95, 1.36, -.95, 1.26), (.60, 1.32, -.95, 1.28), (2.0, 1.12, -.50, 1.08),
               (3.15, .84, .30, .76), (4.10, .58, 1.40, .55), (4.25, .44, 2.90, .42), (3.35, .34, 4.25, .32), (1.80, .27, 5.0, .24), (.05, .20, 5.15, .17), (-1.45, .15, 4.85, .10)]
LEGS = (((1.95, .95, .75, .95), (1.9, .8, 1.2, .48), (1.15, .32, 1.55, .28), (1.55, .24, 2.15, .22), (1.6, .05, 2.4, .3)),
        ((-1.1, 1.1, .1, .62), (-1.75, .75, 1.35, .40), (-.35, .28, 1.95, .26), (.45, .20, 2.55, .19), (.6, .05, 2.8, .3)))


def anchors(points: np.ndarray) -> np.ndarray:
    """For every point of the sleeping body: the place (x, z) whose gold carries it. Whole cross-sections share one, so the body does not lean."""
    lines = [spline(SLEEP_SPINE, 12)] + [spline(leg, 8) for leg in LEGS]
    rows = np.vstack(lines)
    gap = np.maximum(np.linalg.norm(points[:, None] - rows[None, :, :3], axis=-1) - .85 * rows[None, :, 3], 0)
    weight = 1 / (gap + .12) ** 6
    return (weight[:, :, None] * rows[None, :, [0, 2]]).sum(1) / weight.sum(1)[:, None]


def sleeping() -> tuple:
    """Coiled on flat ground, wings drawn over the body like a cloak. Returns parts and skin of the body and of the two wings."""
    d, (a, b) = Parts(), (Parts(), Parts())
    skin, skin_a, skin_b = body(d, [(x, y, z, r, (x + .3) * .10, 1.0, (z - 1.2) * .10) for x, y, z, r in SLEEP_SPINE], belly=(.0, .22)), Geo(), Geo()
    blobs = [((x, y, z), r) for x, y, z, r in SLEEP_SPINE[3:9]] + [((1.95, .95, .75), .95)]
    skin.ball((1.95, .95, .75), (1.0, .92, .95), HIDE, 40, 26)                 # hind leg
    sweep(skin, [(1.9, .8, 1.2), (1.15, .32, 1.55), (1.55, .24, 2.15)], (.48, .28, .22), HIDE, 8, 18)
    foot(d, skin, (1.6, .02, 2.2), .35, .95)
    sweep(skin, [(-1.1, 1.1, .1), (-1.75, .75, 1.35), (-.35, .28, 1.95), (.45, .20, 2.55)], (.62, .40, .26, .19), HIDE, 9, 18)                     # foreleg stretched out
    foot(d, skin, (.52, .0, 2.62), .55, .95)
    wing(a, skin_a, (-.75, 2.35, -.65), (-1.55, 3.55, -.35), (-2.05, 3.05, .75), [(3.75, 2.05, -.55), (3.70, 1.25, .75), (2.55, 1.0, 1.85), (.95, .95, 1.95)], (-.60, 1.35, .85), blobs, thick=.12, tear=3)
    wing(b, skin_b, (-.45, 2.25, -1.25), (-1.10, 4.25, -1.90), (.15, 5.15, -2.35), [(5.05, 3.95, -2.9), (4.85, 2.60, -2.75), (3.6, 1.7, -2.4)], (.8, 1.7, -1.9), blobs, thick=.12, tear=5)
    e, f = np.array(SLEEP_SPINE[-1][:3]), np.array(SLEEP_SPINE[-1][:3]) - np.array(SLEEP_SPINE[-2][:3])
    tail_blade(d, e, f, (0, 1, .2), .72)
    return (d, skin), (a, skin_a), (b, skin_b)


WAKE_SPINE = [(.30, 9.05, .55, .46, -.3, .9, -.5), (-.35, 8.85, -.10, .52, -.4, .8, -.8), (-.95, 7.95, -.55, .62, -.6, .2, -1), (-.85, 6.75, -.60, .78, -.3, .1, -1), (-.40, 5.55, -.30, 1.04, 0, .1, -1), (-.05, 4.25, .02, 1.30, 0, .1, -1),
              (.05, 2.95, -.20, 1.22, 0, .2, -1), (.25, 1.85, -.75, 1.10, 0, .6, -.8), (1.35, 1.05, -1.55, .80, 0, 1, -.2), (3.05, .72, -1.55, .58, 0, 1, 0), (4.70, .72, -.55, .44, 0, 1, 0), (5.55, 1.15, .95, .33, -.4, 1, 0),
              (5.45, 2.15, 2.10, .24, -1, .4, -.3), (4.75, 3.35, 2.35, .16, -1, .2, -.6), (4.25, 4.30, 1.95, .10, -1, 0, -.4)]


def waking() -> tuple:
    """Reared up. Returns parts and skin of the body, and of the wing on the viewer's right; the other one is its mirror image."""
    d, w = Parts(), Parts()
    skin, skin_w = body(d, WAKE_SPINE, belly=(.02, .50), fins=(.04, .97)), Geo()
    for s in (-1, 1):
        skin.ball((s * 1.05, 1.75, -.25), (.86, 1.05, 1.0), HIDE, 40, 26)
        sweep(skin, [(s * 1.2, 1.7, .2), (s * 1.72, 1.15, 1.05), (s * 1.62, .58, .35), (s * 1.70, .18, .95)], (.66, .44, .25, .22), HIDE, 9, 20)
        foot(d, skin, (s * 1.72, .02, 1.0), s * .22, 1.2)
        reach = 1 if s > 0 else 0
        hand = np.array([s * (1.75 + .5 * reach), 3.35 + .8 * reach, 1.75])
        sweep(skin, [(s * 1.0, 4.75, .15), (s * 1.95, 3.95 + .3 * reach, .20), hand], (.52, .34, .20), HIDE, 9, 18)
        for k in (-1, 0, 1):
            t = unit([s * .15 + k * .42, -.35, 1.0])
            sweep(skin, [hand, hand + t * .30 + [0, .10, 0], hand + t * .55], (.15, .12, .08), HIDE, 6, 12)
            claw(d.bone, hand + t * .55, unit(t + [0, -.35, 0]), .36)
        for k in range(3):                                                     # shoulder spikes
            plant(d.bone, blade(.62 - .12 * k, .20, HORN, TIP, .4), np.array([[s * (.95 + .22 * k), 5.25 - .42 * k, -.15]]), np.array([[s * 1.0, .75, -.3]]), np.array([[s * .3, -.6, -.6]]), np.array([1.0]), np.array([1.0]))
    wing(w, skin_w, (.80, 5.35, -.75), (2.45, 7.05, -1.55), (3.75, 9.15, -1.75), [(8.15, 10.0, -2.0), (8.35, 7.05, -2.0), (6.95, 4.55, -1.8), (4.85, 3.05, -1.6)], (1.15, 3.35, -1.35), sag=.45, thick=.17, tear=5)
    e, b = np.array(WAKE_SPINE[-1][:3]), np.array(WAKE_SPINE[-2][:3])
    tail_blade(d, e, e - b, (0, .3, 1), .95)
    return (d, skin), (w, skin_w)
