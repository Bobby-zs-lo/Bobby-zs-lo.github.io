"""The keeper of the star, an original character at five ages: child, young, grey, old, and a child again.

Every age is made of the same points in the same order, so the scene can blend from one to the next. One unit is the height
of the keeper, who looks to +z. The gold border and the stars of the cape are painted by the scene, which knows how long it is."""
from __future__ import annotations

import math
from dataclasses import dataclass

import numpy as np
from geo import Geo as OpenGeo             # never turns a sheet around by itself
from geo import noise2, tilt_x
from kit import unit
from shapes import Geo, grid_faces, hx, mix, posed, spline, sweep

SKIN, GOLD, BOOT, HOSE = hx('#e8b48e'), hx('#f0b850'), hx('#8a5a44'), hx('#4a4f8e')
WIND = -1.0                                 # blows to the left
FOLDS, AROUND, LOCKS, LOCK_ROWS = 12, 72, 230, 7
CAPE_ROWS, CAPE_COLS = 54, 43


@dataclass(frozen=True)
class Age:
    head: float; cape: float; hair: float; tone: tuple[str, str]; robe: tuple[str, str]; bend: float; up: float; robe_shape: str; reaches: bool = False


CHILD, GROWN = 'tunic', 'gown'
AGES = (
    Age(1.42, .40, .10, ('#3a2230', '#7a4a48'), ('#e9f1ff', '#8fb0e6'), .0, .30, CHILD, True),
    Age(1.04, .60, .24, ('#2c1a28', '#8a4c40'), ('#fff2de', '#c48aa6'), .0, .16, GROWN),
    Age(1.00, 1.02, .44, ('#6a5a68', '#e2d6dc'), ('#e07a6e', '#7a2c4c'), .16, .16, GROWN),
    Age(1.02, 1.12, .60, ('#c9cbe6', '#ffffff'), ('#b8b2ea', '#564c98'), .42, -.12, GROWN),
    Age(1.42, 1.66, .10, ('#3a2230', '#7a4a48'), ('#f3f8ff', '#9fc0ee'), .0, .30, CHILD, True),
)
# height, half width, half depth, depth of the folds, middle z
SHAPES = {CHILD: [(.86, .035, .030, 0, 0), (.83, .098, .056, .01, 0), (.72, .098, .064, .02, 0), (.58, .090, .066, .04, .002), (.50, .106, .082, .07, .001), (.42, .128, .104, .11, 0), (.34, .152, .126, .16, 0)],
          GROWN: [(.86, .035, .030, 0, 0), (.83, .100, .055, .01, 0), (.72, .100, .064, .02, .004), (.59, .078, .058, .03, .002), (.48, .102, .080, .07, 0), (.25, .140, .118, .13, 0), (.012, .188, .170, .17, 0)]}


def robe(g: Geo, a: Age) -> None:
    """Cloth around the body in heavy folds."""
    light, dark = hx(a.robe[0]), hx(a.robe[1])
    s, q = spline(SHAPES[a.robe_shape], 2), np.linspace(0, math.tau, AROUND, endpoint=False)
    v, c = [], []
    for y, rx, rz, deep, cz in s:
        wave = np.abs(np.cos((q * FOLDS + 1.3 * np.sin(q * 3 + y * 5)) / 2)) ** .7
        k = 1 + deep * (wave - .5) * 2
        v.append(np.stack([np.sin(q) * rx * k, np.full(AROUND, y), cz + np.cos(q) * rz * k], -1))
        c.append(mix(dark, light, np.clip(.25 + .8 * wave, 0, 1)[:, None]))
    m = len(v)
    g.add(np.vstack(v), [[(i + 1) * AROUND + j, (i + 1) * AROUND + (j + 1) % AROUND, i * AROUND + (j + 1) % AROUND, i * AROUND + j] for i in range(m - 1) for j in range(AROUND)], np.vstack(c), True)


def legs(g: Geo) -> None:
    for s in (-1, 1):
        sweep(g, [(s * .052, .42, 0), (s * .055, .25, .004), (s * .055, .10, 0)], (.050, .040, .034), HOSE, 2, 10)
        sweep(g, [(s * .055, .155, 0), (s * .055, .05, 0), (s * .056, .030, .026), (s * .058, .026, .072)], (.043, .040, .036, .026), BOOT, 2, 10)


def trim(g: Geo) -> None:
    """Belt, collar and shoulder plates."""
    q = np.linspace(0, math.tau, 25)
    sweep(g, np.stack([np.sin(q) * .094, np.full(25, .585), np.cos(q) * .072], -1), np.full(25, .013), GOLD, 1, 6)
    phi = np.linspace(-1.95, 1.95, 17)
    sweep(g, np.stack([np.sin(phi) * .108, .862 - .030 * np.sin(phi) ** 2, -np.cos(phi) * .066], -1), np.full(17, .0125), GOLD, 1, 6)
    for side in (-1, 1):
        for i in range(3):
            g.ball((side * (.125 + .013 * i), .832 - .021 * i, -.012), (.052 - .004 * i, .026, .062 - .004 * i), GOLD, 12, 7, tilt=(0, -side * .55))


def cape_back(fall: float) -> float:
    """How far behind the body the cape hangs, so far below the shoulders."""
    fall = min(max(fall, 0), .85) / .85
    return -(.080 * (1 + .95 * fall ** 1.25) + .02) - .16 * fall ** 1.6


def cape(a: Age) -> tuple[Geo, np.ndarray]:
    """Heavy folds; what is too long trails over the ground. Second numbers: place across (-1 to 1) and down (0 to 1)."""
    long = a.cape
    u, t = np.meshgrid(np.linspace(-1, 1, CAPE_COLS), np.linspace(0, 1, CAPE_ROWS))
    phi, s, soft = u * (1.95 - .55 * t), t * long, .10
    drop = .845 - .035 * np.abs(np.sin(phi)) ** 2                              # height of the shoulders
    over = np.where(s > drop - soft, (s - drop + soft) ** 2 / (4 * soft), 0) * (s < drop + soft) + np.where(s >= drop + soft, s - drop, 0)
    fall = np.where(s > drop - soft, s - over, s)
    wave = np.sin(phi * 7.5 + 2.4 * noise2(u * 2.2 + 3, t * 1.6, 6) * math.pi) * (.5 + .7 * noise2(u * 4 + 2, t * 2, 8))
    k, out = 1 + .95 * (fall / .85) ** 1.25, .55 * wave * .085 * np.clip(t * 2.2, 0, 1) ** .8
    blow = np.clip(1.6 - 1.25 * long, .15, 1)                                  # a short cape flies in the wind
    x = np.sin(phi) * (.128 * k + out) + WIND * (fall / .85) ** 2.0 * .42 * blow * (1 + .25 * wave)
    z = -np.cos(phi) * (.080 * k + .02 + out) - .16 * (fall / .85) ** 1.6 - (fall / .85) ** 1.8 * .30 * blow
    way = np.stack([WIND * .62 + .75 * np.sin(phi), -.80 * np.ones_like(phi)], -1); way /= np.linalg.norm(way, axis=-1, keepdims=True)
    y = drop - fall + .012 + np.abs(wave) * .020 * np.clip(over * 6, 0, 1)
    pos = np.stack([x + way[..., 0] * over, y, z + way[..., 1] * over], -1).reshape(-1, 3)
    shade = np.repeat(np.clip(.45 + .55 * wave, 0, 1).reshape(-1, 1), 3, 1)    # red tells how light a fold is
    return OpenGeo().add(pos, grid_faces(CAPE_ROWS, CAPE_COLS), shade, True), np.stack([u, t], -1).reshape(-1, 2)


def face(g: Geo, k: float) -> None:
    """Head with ears and nose, its middle at the origin."""
    g.ball((0, 0, 0), (.054 * k, .068 * k, .062 * k), SKIN, 14, 10)
    g.ball((0, -.034 * k, .020 * k), (.038 * k, .036 * k, .040 * k), SKIN, 10, 7)
    sweep(g, [(0, .012 * k, .058 * k), (0, -.006 * k, .072 * k), (0, -.012 * k, .060 * k)], (.007 * k, .010 * k, .007 * k), SKIN, 2, 6)
    for s in (-1, 1):
        g.ball((s * .054 * k, -.004 * k, -.002), (.008 * k, .018 * k, .012 * k), SKIN * .92, 7, 5)
    g.tube((0, -.14, -.012), (0, -.04, -.004), .034, .028, SKIN * .9, 9, False)


def strand(g: Geo, line: np.ndarray, out: np.ndarray, wide: float, root: np.ndarray, tip: np.ndarray) -> None:
    """One lock: a folded ribbon whose ridge looks outwards."""
    n = len(line)
    d = unit(np.gradient(line, axis=0))
    side = unit(np.cross(np.broadcast_to(out, d.shape), d)); ridge = unit(np.cross(d, side))
    w = wide * np.sin(math.pi * (.20 + .80 * np.linspace(0, 1, n)) ** 1.3)[:, None] + .0004
    v = np.stack([line - side * w, line + ridge * w * .62, line + side * w], 1).reshape(-1, 3)
    c = np.repeat(mix(root, tip, np.linspace(0, 1, n)[:, None]), 3, 0) * np.tile([.72, 1.0, .82], n)[:, None]
    f = [[i * 3 + j, i * 3 + j + 3, i * 3 + j + 4, i * 3 + j + 1] for i in range(n - 1) for j in (0, 1)]
    OpenGeo.add(g, v, f, np.clip(c, 0, 1), True)


def hair(g: Geo, a: Age, at: np.ndarray) -> None:
    """Short and tousled, or long locks that fall over the cape."""
    k, dark, pale, rng = a.head, hx(a.tone[0]), hx(a.tone[1]), np.random.default_rng(12)
    cap = Geo().ball((0, .013 * k, -.009 * k), (.0600 * k, .0665 * k, .0640 * k), dark, 14, 9)
    g.merge(posed(cap, at, pitch=-a.up))
    turn = lambda q: tilt_x(np.atleast_2d(q), -a.up)
    order = np.argsort(rng.uniform(0, 1, LOCKS))
    for i in range(LOCKS):
        b, h, r = rng.uniform(-2.35, 2.35), .05 + .95 * (order[i] + .5) / LOCKS, rng.random(6)
        d = np.array([math.sin(b) * math.sin(h * 1.62), math.cos(h * 1.62), -math.cos(b) * math.sin(h * 1.62)])
        root = d * np.array([.060, .069, .064]) * k + [0, .012 * k, -.008 * k]
        if a.hair < .15:
            end = root + unit(d * .55 + [WIND * .55, .25 - 1.25 * h, 0]) * .044 * k * (.6 + .75 * r[0])
            p, wide = np.array([root - d * .004, root * .62 + end * .38 + d * .012 * k, root * .30 + end * .70 + d * .010 * k, end]), .0135 * k
            p, d = turn(p), turn(d)[0]
        else:
            root, d = turn(root)[0], turn(d)[0]
            fall, side = a.hair * (.50 + .56 * r[0] ** .6), d * [1, 0, 1]
            back = lambda y, off, root=root: min(root[2], cape_back(-.09 - y) - .012 - off)
            p = np.array([root, root + side * .014 + [0, -.045, 0], [root[0] * 1.05 + WIND * .02, root[1] - .08 - fall * .22, min(root[2] - .010, back(root[1] - .08 - fall * .22, r[1] * .016))],
                          [root[0] * .85 + WIND * .07 * fall / .4 + (r[2] - .5) * .034, root[1] - fall * .72, back(root[1] - fall * .72, r[3] * .024)], [root[0] * .55 + WIND * .17 * fall / .4 + (r[4] - .5) * .048, root[1] - fall, back(root[1] - fall, r[5] * .028)]])
            wide = .0125
        line = spline(p, 8)
        line = line[np.linspace(0, len(line) - 1, LOCK_ROWS).round().astype(int)]
        tone = r[1] ** 1.6
        strand(g, line + at, d + [0, .15, -.35], wide, mix(dark, pale, tone * .55), mix(dark, pale, tone))


def bent(v: np.ndarray, how: float) -> np.ndarray:
    """Bends the upper body forward around the hips."""
    t = np.clip((v[:, 1] - .42) / .45, 0, 1)
    w = how * t * t * (3 - 2 * t) * .9
    dy, dz = v[:, 1] - .46, v[:, 2]
    return np.where((v[:, 1] > .42)[:, None], np.stack([v[:, 0], .46 + dy * np.cos(w) - dz * np.sin(w), dz * np.cos(w) + dy * np.sin(w)], -1), v)


def arm(cloth: Geo, skin: Geo, gold: Geo, side: int, elbow: tuple, hand: tuple, colour: tuple[str, str], wide: float) -> None:
    """Pleated sleeve that opens towards the wrist and ends in a gold cuff."""
    sh, el, hd, light, dark = np.array([side * .112, .800, .0]), np.array(elbow), np.array(hand), hx(colour[0]), hx(colour[1])
    pleats = lambda t, n: mix(dark, light, (np.abs(np.sin(np.arange(len(n)) * math.tau / len(n) * 4 + t * 3)) ** .6)[:, None])
    sweep(cloth, [sh, (sh + el) / 2 + [side * .008, 0, 0], el, el + (hd - el) * .55, el + (hd - el) * .84], (.040, .038, .036, .042 * wide, .054 * wide), light, 3, 16, pleats)
    sweep(gold, el + (hd - el) * np.array([.80, .84, .87])[:, None], np.array([.0525, .0565, .0555]) * wide, GOLD, 1, 14)
    sweep(gold, sh + (el - sh) * np.linspace(.36, .50, 3)[:, None], np.full(3, .040), GOLD, 1, 12)
    sweep(skin, [el + (hd - el) * .7, hd], (.017, .015), SKIN, 1, 8)
    d = unit(hd - el)
    skin.ball(hd + d * .014, (.019, .022, .019), SKIN, 8, 6)
    for k in range(4):
        q = hd + d * .024 + np.array([(k - 1.5) * .0085, 0, 0])
        sweep(skin, [q, q + d * .028], (.0056, .0035), SKIN, 1, 5)


def arms(a: Age) -> dict[str, Geo]:
    cloth, skin, gold = Geo(), Geo(), Geo()
    if a.reaches:                                                              # a child reaches for the star
        high = 1.13 if a.cape > 1 else 1.10
        for s in (-1, 1):
            arm(cloth, skin, gold, s, (s * .158, .93, .085), (s * .060, high, .150), a.robe, 1.0)
    else:
        lean = .46 * a.bend
        arm(cloth, skin, gold, -1, *(((-.150, .64, .03), (-.095, .555, .115)) if a.bend < .4 else ((-.13, .66, .16), (.10, .62, .30))), a.robe, 1.25)
        arm(cloth, skin, gold, 1, (.185, .70 - .3 * lean, .06 + lean * .35), (.235, .735 - .25 * lean, .185 + lean * .35), a.robe, 1.25)
    return {'robe': cloth, 'skin': skin, 'gold': gold}


def body(a: Age) -> dict[str, Geo]:
    cloth, gold, skin, locks = Geo(), Geo(), Geo(), Geo()
    robe(cloth, a); legs(cloth); trim(gold)
    at, head = np.array([0, .935 + .012 * (a.head - 1), .004]), Geo()
    face(head, a.head)
    skin.merge(posed(head, at, pitch=-a.up)); hair(locks, a, at)
    return {'robe': cloth, 'skin': skin, 'gold': gold, 'hair': locks}


def stooped(parts: dict[str, Geo], a: Age) -> dict[str, Geo]:
    for g in parts.values():
        g.v = [bent(v, a.bend) for v in g.v]
    return parts


HIGH = 1.10                                 # of the staff, up to the ring that holds the spark


def staff() -> dict[str, Geo]:
    """A tall staff with a ring that holds a spark of the star: a small twin of the great ring. Foot at the origin."""
    gold, wood, mid = Geo(), Geo(), HIGH + .040
    wood.tube((0, 0, 0), (0, HIGH, 0), .0060, .0050, hx('#5a3a52'), 8)
    for y in (.015, HIGH * .55, HIGH * .60, HIGH - .01):
        gold.ball((0, y, 0), (.0100, .0062, .0100), GOLD, 9, 5)
    q = np.linspace(0, math.tau, 33)
    sweep(gold, np.stack([np.sin(q) * .037, mid + np.cos(q) * .037, 0 * q], -1), np.full(33, .0042), GOLD, 1, 6)
    for i in range(10):
        d = np.array([math.sin(i * math.tau / 10), math.cos(i * math.tau / 10), 0])
        gold.tube(np.array([0, mid, 0]) + d * .039, np.array([0, mid, 0]) + d * (.061 if i % 2 == 0 else .050), .0038, .0005, GOLD, 5, False)
    return {'gold': gold, 'wood': wood}
