"""Barcarole, the leviathan of The Dive: an original character. A moon-white sea serpent with coral antlers and veil fins.

The body is modelled stretched out along +z, its back towards +y; src/dive/road.ts bends it. Colours are those of the waking
animal, dive/scene/leviathan.ts turns them to stone. The spare colour channel says how far a fin can fold or sway."""
from __future__ import annotations

import math
from typing import NamedTuple

import numpy as np
from kit import loft, plant, scale_plate, unit
from shapes import Geo, cut, grid_faces, hx, mix, posed, sweep

LONG = 86.51                                   # from the tip of the tail to the neck, as long as the sleeping curve in src/dive/road.ts
RADII = (.04, .482, .749, .933, .976, 1.018, 1.06, 1.102, 1.141, 1.164, 1.186, 1.208, 1.23, 1.252, 1.254, 1.244, 1.235, 1.226, 1.195, 1.068, .84)       # at every twentieth


class Skin(NamedTuple):
    back: np.ndarray
    side: np.ndarray
    belly: np.ndarray
    ridge: np.ndarray
    fin: np.ndarray
    veil: np.ndarray
    hem: np.ndarray
    horn: np.ndarray
    tip: np.ndarray
    gold: np.ndarray


LIVE = Skin(*map(hx, ('#1a78ac', '#7fe8e2', '#fff3df', '#f6fffc', '#1c64b8', '#8a62f2', '#ffa2d8', '#e9a65a', '#fff2cf', '#f0bd5c')))
GLOW, EYE = hx('#7df1ff'), hx('#ffd76a')
Parts = dict[str, Geo]


def radius(z: float | np.ndarray) -> np.ndarray:
    return np.interp(np.asarray(z) / LONG, np.linspace(0, 1, len(RADII)), RADII)


def tone(c: np.ndarray) -> np.ndarray:
    """Colour around the body. c: 1 on the back, -1 on the belly."""
    c = np.asarray(c)[..., None]
    return np.where(c > 0, mix(LIVE.side, LIVE.back, np.clip(c, 0, 1) ** .8), mix(LIVE.side, LIVE.belly, np.clip(-c * 1.6, 0, 1)))


def weighted(color: np.ndarray, weight: np.ndarray) -> np.ndarray:
    """Colours with a value of their own in the fourth channel."""
    return np.column_stack([color, np.broadcast_to(weight, len(color))])


# ── body ─────────────────────────────────────────────────────────────────────
def tube(step: float = .42, seg: int = 18) -> Geo:
    z = np.concatenate([[0, .3, .7], np.arange(1.1, LONG, step), [LONG]])
    a = np.linspace(0, math.tau, seg, endpoint=False)
    ring = np.stack([np.sin(a), np.cos(a)], -1)
    v = [np.column_stack([ring * radius(q), np.full(seg, q)]) for q in z]
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(len(z) - 1) for j in range(seg)]
    return Geo().add(np.vstack(v), f, np.tile(tone(np.cos(a)) * .75, (len(z), 1)), True)


def scales(rng: np.random.Generator, reach: float = 122) -> Geo:
    """Staggered rows of pointed scales. Their underside is left out: nobody sees it."""
    spots, ups, sizes, looks, z, odd = [], [], [], [], .25, 0
    while z < LONG - .05:
        r = float(radius(z))
        w = .21 + .24 * r
        count = max(4, int(r * 2 * math.radians(reach) / (w * .74)))
        for j in range(count + 1):
            a = math.radians(-reach + 2 * reach * (j + .5 * odd) / count)
            if a > math.radians(reach + 2):
                continue
            n = np.array([math.sin(a), math.cos(a), 0])
            spots.append(n * r + [0, 0, z]); ups.append(n); sizes.append(w * 1.16); looks.append((math.cos(a), rng.uniform(.86, 1.14)))
        z += w * .60; odd = 1 - odd
    look, count = np.array(looks), len(spots)
    one = scale_plate(np.ones(3) * .82, np.ones(3) * 1.18)
    one.f, one.smooth = one.f[:4], one.smooth[:4]
    g = plant(Geo(), one, np.array(spots), np.array(ups), np.tile([0, 0, -1.0], (count, 1)), np.array(sizes), np.ones(count))
    shine = np.tile(np.array([.0, .0, .45, .0, .75, .0]), count)[:, None]
    g.c = [np.column_stack([np.clip(mix(np.repeat(tone(look[:, 0]) * look[:, 1:2], 6, 0), LIVE.ridge, shine * .75), 0, 1), np.zeros(count * 6)])]
    return g


def sail(span: tuple[float, float] = (.03, .985), high: float = 1.12, step: float = .78) -> Parts:
    """The fin along the back: a scalloped veil between spines. Spare channel: height over the back."""
    silk, bones, z = Geo(), Geo(), LONG * span[0]
    across, up = 5, 5
    while z < LONG * span[1] - step:
        t = np.linspace(0, 1, across)
        q, ends = z + step * t, max(.15, math.sin(math.pi * min(1, max(0, (z / LONG - span[0]) / (span[1] - span[0]))))) ** .35
        r = radius(q)
        tall = (.35 + r * 1.05 * high) * ends * (1 - .30 * np.sin(math.pi * t) ** .8)
        v, col = [], []
        for u in np.linspace(0, 1, up):
            v.append(np.stack([0 * t, r * .92 + tall * u, q - tall * (.25 * u + .75 * u ** 2)], -1))
            col.append(weighted(np.tile(fin_tone(u), (across, 1)), tall * u))
        silk.add(np.vstack(v), grid_faces(up, across), np.vstack(col), True)
        root, tip = v[0][0], v[-1][0]
        high_here = float(tall[0])
        one = sweep(Geo(), [root, (root + tip) / 2 + [0, high_here * .10, 0], tip - [0, 0, .10]], (.05 + .02 * r[0], .035, .008), mix(LIVE.horn, LIVE.tip, .4), 3, 5)
        one.c[0][:, 3] = np.clip(one.v[0][:, 1] - r[0] * .92, 0, None)
        bones.merge(one)
        z += step
    return {'fin': silk, 'horn': bones}


def fin_tone(u: float) -> np.ndarray:
    return mix(mix(LIVE.fin, LIVE.veil, min(1, u * 1.5)), LIVE.hem, max(0, u - .6) * 2.4)


def plates(span: tuple[float, float] = (.55, .985)) -> Geo:
    """Broad ivory plates along the belly, with a gold hem."""
    g, z, n = Geo(), LONG * span[0], 9
    a = np.radians(np.linspace(126, 234, n))
    ring = np.stack([np.sin(a), np.cos(a)], -1)
    while z < LONG * span[1]:
        r = float(radius(z))
        step = .24 + .22 * r
        rows = [np.column_stack([ring * r * k, np.full(n, z - step * back)]) for back, k in ((0, 1.03), (.5, 1.09), (1.05, 1.045))]
        g.add(np.vstack(rows), grid_faces(3, n), np.vstack([np.tile(c, (n, 1)) for c in (LIVE.belly * .8, LIVE.belly, LIVE.gold)]), True).face([[*p, 0] for p in np.vstack([ring] * 3)])
        z += step
    return g


def veil(silk: Geo, bones: Geo, root: np.ndarray, tips: list[np.ndarray], sag: tuple[float, float, float] = (0, -.2, 0), thick: float = .05, rows: int = 7) -> None:
    """A fan fin: rays from one root, silk between them, longer at the rays. Spare channel: distance from the root, 0 to 1."""
    root, tips, drop = np.asarray(root, float), [np.asarray(t, float) for t in tips], np.asarray(sag, float)
    rows, cols = cut(rows, 4), cut(5, 3)
    for a, b in zip(tips, tips[1:]):
        v, c = [], []
        for u in np.linspace(.04, 1, rows):
            for t in np.linspace(0, 1, cols):
                way = a + (b - a) * t - root
                v.append(root + way * u * (1 - .26 * math.sin(math.pi * t) * u ** 2) + drop * u ** 2 * (1 + .25 * math.sin(math.pi * t)))
                c.append([*mix(mix(LIVE.fin, LIVE.veil, min(1, u * 1.4)), LIVE.hem, max(0, u - .55) * 2.2), u])
        silk.add(np.array(v), grid_faces(rows, cols), np.array(c), True)
    for t in tips:
        u = np.linspace(0, 1, 6)[:, None]
        line = root + (t - root) * u + drop * u ** 2
        one = sweep(Geo(), line, np.linspace(thick, thick * .12, 6), mix(LIVE.horn, LIVE.tip, .5), 2, 6)
        far = np.linalg.norm(one.v[0] - root, axis=1)
        one.c[0][:, 3] = np.clip(far / max(1e-6, far.max()), 0, 1)
        bones.merge(one)


def flanks(places: tuple[float, ...] = (.115, .40, .665, .875)) -> Parts:
    """Long veils that trail from the flanks."""
    silk, bones = Geo(), Geo()
    for at in places:
        z, r = LONG * at, float(radius(LONG * at))
        for s in (-1, 1):
            root = np.array([s * r * .86, -r * .40, z])
            tips = [root + np.array([s * (.55 + .15 * math.cos(a)), -math.sin(a), -(.35 + math.cos(a))]) * r * (1.9 - .15 * j) * 1.05 for j, a in enumerate(.15 + .34 * np.arange(5))]
            veil(silk, bones, root, tips, (0, -.25 * r, 0), .06 * r ** .5)
    return {'fin': silk, 'horn': bones}


def crust(rng: np.random.Generator, count: int = 300) -> Geo:
    """Shells and small corals on the sleeping body. They fall off when it wakes."""
    g, colours = Geo(), [hx(c) for c in ('#b0708e', '#8c6bb0', '#c08a6a', '#6f9a94', '#8fa0c4')]
    for z in rng.uniform(5, LONG, count):
        r, a = float(radius(z)), rng.uniform(-1.7, 1.7)
        n, col = np.array([math.sin(a), math.cos(a), 0]), colours[rng.integers(5)]
        at = n * r + [0, 0, z]
        if rng.random() < .45:
            for _ in range(rng.integers(2, 4)):
                tip = unit(n + rng.normal(0, .45, 3)) * rng.uniform(.20, .46)
                g.tube(at, at + tip, .075, .030, mix(col, np.ones(3), .15), 4, caps=False)
        else:
            g.ball(at, rng.uniform(.10, .22), col, 6, 4)
    return g


# ── seals ────────────────────────────────────────────────────────────────────
def seal() -> Parts:
    """The gold frame of a moon, facing +z, and the dark disc on which src/dive/scene/leviathan.ts paints it."""
    ring, disc, up = Geo(), Geo(), (math.pi / 2, 0)
    ring.torus((0, 0, .05), 1.0, .10, LIVE.gold, 40, 7, .8, up); ring.torus((0, 0, .03), .78, .030, LIVE.gold, 40, 5, 1, up); ring.torus((0, 0, .02), 1.24, .05, LIVE.gold, 40, 5, 1, up)
    for i in range(16):
        a = i * math.tau / 16
        r = 1.62 if i % 4 == 0 else 1.42
        ring.tube((math.sin(a) * 1.2, math.cos(a) * 1.2, .02), (math.sin(a) * r, math.cos(a) * r, -.02), .07, .008, LIVE.gold, 5, caps=False, smooth=False)
    a, rows = np.linspace(0, math.tau, 24, endpoint=False), (0, .55, .97)
    v = np.vstack([np.stack([np.sin(a) * r, np.cos(a) * r, 0 * a + .10 * (1 - r)], -1) for r in rows])
    disc.add(v, [[i * 24 + j, i * 24 + (j + 1) % 24, (i + 1) * 24 + (j + 1) % 24, (i + 1) * 24 + j] for i in range(2) for j in range(24)], np.ones(3), True).face([0, 0, 1])
    return {'gold': ring, 'hide': disc}


# ── head ─────────────────────────────────────────────────────────────────────
JAW = (0, -.28, .22)                           # the hinge
EYE_AT = (.565, .215, .70)                     # on the right side; the left one is its mirror image


def antler(g: Geo, s: int) -> None:
    """Coral-like antlers, two long beams with side branches."""
    way = lambda t, n: np.tile(mix(LIVE.horn, LIVE.tip, max(0, t * 1.3 - .3)), (len(n), 1))
    beam = [(.34, .50, -.05), (.62, 1.05, -.55), (.98, 1.45, -1.20), (1.15, 2.05, -1.75), (1.55, 2.45, -2.45)]
    twigs = ([(.62, 1.05, -.55), (.60, 1.50, -.30), (.75, 1.95, -.25)], [(.98, 1.45, -1.20), (1.45, 1.75, -1.05), (1.75, 2.20, -1.15)], [(1.08, 1.80, -1.5), (.95, 2.40, -1.45), (1.10, 2.85, -1.65)],
             [(1.35, 2.25, -2.1), (1.85, 2.40, -2.0), (2.20, 2.75, -2.15)], [(.75, 1.18, -.80), (1.20, 1.15, -.55), (1.50, 1.40, -.45)])
    side = lambda q: [(s * x, y, z) for x, y, z in q]
    sweep(g, side(beam), (.150, .132, .114, .092, .014), LIVE.horn, 5, 9, way)
    for q, w in zip(twigs, (.085, .078, .066, .034, .075)):
        sweep(g, side(q), (w, w * .72, .010), LIVE.horn, 4, 8, lambda t, n: way(min(1, t + .3), n))


def skull() -> Parts:
    hide, bone, gold = Geo(), Geo(), Geo()
    paint = lambda px, py, z: tone(np.clip(py * 1.1 + .25, -1, 1)) * (.9 + .1 * math.sin(z * 9))
    loft(hide, [(-.55, .02, .52, .50, .46), (-.1, .10, .66, .56, .44), (.40, .12, .66, .50, .38), (.85, .04, .50, .38, .30), (1.35, -.05, .38, .25, .22), (1.85, -.08, .37, .24, .20), (2.25, -.10, .33, .20, .16), (2.52, -.16, .15, .09, .07)], LIVE.side, 2.3, 28, 5, paint)
    for s in (-1, 1):
        for i, z in enumerate(np.linspace(.75, 2.05, 8)):
            up = float(np.interp(z, (.85, 1.35, 1.85, 2.25), (.46, .36, .35, .31)))
            bone.tube((s * up * .90, -.20, z + .06), (s * up * .90, -.20 - (.26 if i == 7 else .12), z + .09), .040, .004, LIVE.tip, 5)
        sweep(hide, [(s * .20, .17, 1.75), (s * .32, .33, 1.15), (s * .55, .55, .62), (s * .72, .66, .10), (s * .80, .80, -.40)], (.03, .08, .12, .10, .01), LIVE.ridge, 5, 10)
        sweep(hide, [(s * .36, -.14, 1.55), (s * .52, -.12, .85), (s * .70, -.08, .25), (s * .86, .06, -.45)], (.03, .08, .11, .01), mix(LIVE.side, LIVE.ridge, .5), 5, 10)
        sweep(gold, [(s * .10, .13, 2.30), (s * .16, .20, 1.70), (s * .13, .33, 1.10), (s * .24, .56, .55), (s * .16, .66, .05)], (.012, .028, .030, .028, .010), LIVE.gold, 5, 6)
        sweep(bone, [(s * .225, .02, 2.10), (s * .235, .05, 2.24), (s * .200, .055, 2.36)], (.004, .016, .004), LIVE.back * .30, 4, 6)              # nostril
        antler(bone, s)
    sweep(gold, [(0, .16, 2.35), (0, .215, 1.8), (0, .33, 1.2)], (.010, .030, .010), LIVE.gold, 5, 6)
    rng = np.random.default_rng(4)
    p = np.array([(x * (1 - .16 * i), .60 - .02 * i - .42 * x * x, -.10 - .17 * i) for i in range(4) for x in (-.62, -.42, -.21, .0, .21, .42, .62)])
    hide.merge(plant(Geo(), scale_plate(LIVE.side, LIVE.ridge), p, np.stack([p[:, 0] * 1.6, np.ones(len(p)), np.zeros(len(p))], -1), np.tile([0, 0, -1.0], (len(p), 1)), np.full(len(p), .24), rng.uniform(.85, 1.1, len(p))))
    return {'hide': hide, 'horn': bone, 'gold': gold}


def lids() -> Geo:
    """The seams of the closed eyes; gone as soon as it looks."""
    g = Geo()
    for s in (-1, 1):
        sweep(g, [(s * .60, .20, .92), (s * .665, .16, .66), (s * .68, .22, .40)], (.012, .024, .010), LIVE.back * .5, 4, 6)
    return g


def jaw() -> Parts:
    """Lower jaw with teeth and tongue, its hinge at the origin."""
    skin, teeth, tongue = Geo(), Geo(), Geo().ball((0, .03, .8), (.22, .04, .75), hx('#c23a74'), 12, 7)
    loft(skin, [(-.15, .0, .46, .10, .28), (.40, .0, .43, .08, .26), (.95, .0, .31, .06, .19), (1.5, .0, .29, .05, .16), (1.95, .02, .25, .05, .12), (2.18, .05, .10, .03, .05)], LIVE.belly, 2.4, 24, 5, lambda px, py, z: tone(np.clip(py - .2, -1, 1)))
    for s in (-1, 1):
        for i, z in enumerate(np.linspace(.75, 2.05, 8)):
            w = float(np.interp(z, (.4, .95, 1.5, 1.95, 2.18), (.43, .31, .29, .25, .12)))
            teeth.tube((s * w * .86, .02, z), (s * w * .84, .02 + (.20 if i == 6 else .11), z + .03), .036, .004, LIVE.tip, 5)
        sweep(skin, [(s * .30, -.15, 1.0), (s * .42, -.30, .5), (s * .50, -.34, -.2), (s * .52, -.60, -.75)], (.05, .08, .08, .006), LIVE.ridge, 4, 8)
    return {'hide': skin, 'horn': teeth, 'fin': tongue}


def ear() -> Parts:
    """The fan behind the right cheek, its root at the origin. Spread out as at the finale."""
    silk, bones = Geo(), Geo()
    tips = [np.array([math.cos(a) * 1.10, math.sin(a) * 1.25, -1.0 - .45 * math.cos(a)]) * 1.44 * (1 - .10 * abs(j - 2)) for j, a in enumerate(np.linspace(1.15, -.95, 6))]
    veil(silk, bones, np.zeros(3), tips, (0, -.05, 0), .05)
    return {'fin': silk, 'horn': bones}


def beard() -> Parts:
    """Veils under the chin and four long feelers with a light at the tip."""
    silk, bones, lights = Geo(), Geo(), Geo()
    for s in (-1, 1):
        for (x, y, z), way in (((.30, -.10, 2.20), ((.75, .10, 1.9), (1.35, -.25, 1.0), (1.75, .15, -.2), (2.45, -.15, -1.3))), ((.24, -.42, 1.75), ((.55, -.75, 1.4), (.80, -1.15, .5), (1.15, -.95, -.6)))):
            line = [(s * x, y, z)] + [(s * a, b, c) for a, b, c in way]
            one = sweep(Geo(), line, np.linspace(.055, .014, len(line)), mix(LIVE.horn, LIVE.tip, .3), 5, 6)
            far = np.linalg.norm(one.v[0] - np.array(line[0]), axis=1)
            one.c[0][:, 3] = np.clip(far / far.max(), 0, 1)
            bones.merge(one)
            tip = Geo().ball(line[-1], (.07, .07, .10), GLOW, 8, 6)
            tip.c[0][:, 3] = 1
            lights.merge(tip)
    veil(silk, bones, np.array([0, -.50, .75]), [np.array(t) for t in ((0, -1.15, .95), (0, -1.55, .35), (0, -1.45, -.35), (0, -1.0, -.75))], (0, 0, 0), .035)
    return {'fin': silk, 'horn': bones, 'glow': lights}


def eye() -> Geo:
    """Wide open, at the origin, looking to +x. The pupil is a slit."""
    g = posed(Geo().ball((0, 0, 0), (.09, .098, .27), EYE, 18, 14, lambda u: mix(hx('#ff9d3c'), hx('#fff0a0'), np.clip(1.25 - np.hypot(u[:, 1] * .8, u[:, 2]) * 1.3, 0, 1)[:, None])), pitch=.26)
    return g.merge(Geo().ball((.074, .0, .04), (.030, .096, .045), hx('#0b0a24'), 10, 10))
