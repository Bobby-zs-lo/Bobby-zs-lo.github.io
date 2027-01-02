"""One horse, and what five ages make of it: a machine of steam, a figurehead of oak, a warhorse, the greys of a chariot, and a horse of starlight.
It stands as in src/rider/skeletons.json: withers 1.6 high, front is +z. The camera sees it from behind, from its right side (-x)."""
from __future__ import annotations

import math

import numpy as np
from duel.kit import GOLD, Kit, column, plate, spike, unit
from geo import hx, mix, noise2
from rider.hair import Style, cards, grown, tail, worn
from rider.skin import Body, Piece, belt, dressed, hem, line_through, rimmed, sheet, stud
from shapes import Geo, lathe, spline, sweep

GREY, PALE, DARK, HOOF = hx('#d8dcea'), hx('#ffffff'), hx('#5a6080'), hx('#3a3448')
TEAL, TEAL2, STEEL, STEEL2 = hx('#12b8b4'), hx('#064c68'), hx('#c4cdec'), hx('#5a68a0')
RED, RED2, LEATHER, LEATHER2 = hx('#d8283a'), hx('#6a0c26'), hx('#7a3a2c'), hx('#3a1620')
LEGS = {'fore': ((.17, 1.26, .52), (.17, 1.04, .44), (.17, .84, .46), (.17, .62, .50), (.17, .42, .495), (.17, .20, .49), (.17, .11, .53)),
        'hind': ((.15, 1.30, -.74), (.18, .98, -.56), (.175, .80, -.74), (.17, .62, -.92), (.17, .42, -.90), (.17, .20, -.88), (.17, .11, -.84))}


def larger(v: np.ndarray) -> np.ndarray:
    """The head is a little larger than measured."""
    root = np.array([0, 2.06, 1.18])
    return root + (np.asarray(v, float) - root) * 1.16


def shape() -> Geo:
    g = Geo()
    s_ = lambda p, r, seg=26: sweep(g, p, r, GREY, 8, seg)
    s_([(0, 1.37, -1.02), (0, 1.35, -.82), (0, 1.25, -.36), (0, 1.20, .10), (0, 1.27, .48), (0, 1.36, .74)], (.13, .30, .305, .325, .315, .18))
    s_([(0, 1.49, .40), (0, 1.74, .74), (0, 1.97, 1.02), (0, 2.10, 1.20)], (.19, .130, .100, .085))    # crest
    s_([(0, 1.26, .60), (0, 1.50, .88), (0, 1.76, 1.12), (0, 1.94, 1.24)], (.24, .175, .118, .085))    # throat
    first = len(g.v)
    s_([(0, 2.08, 1.19), (0, 2.03, 1.36), (0, 1.93, 1.54), (0, 1.83, 1.70), (0, 1.79, 1.77)], (.100, .112, .084, .064, .058))
    for s in (-1, 1):
        g.ball((s * .050, 1.95, 1.34), (.050, .115, .115), GREY, 16, 12)       # jaw
        g.ball((s * .038, 1.815, 1.745), (.030, .034, .040), GREY, 12, 8)      # nostril
        g.ball((s * .066, 2.045, 1.385), (.030, .026, .050), GREY, 12, 8)      # brow
        sweep(g, [(s * .050, 2.14, 1.20), (s * .068, 2.24, 1.185), (s * .060, 2.34, 1.20)], (.034, .040, .008), GREY, 6, 12)
    g.v[first:] = [larger(v) for v in g.v[first:]]
    for s in (-1, 1):
        side = np.array([s, 1, 1])
        g.ball((s * .155, 1.35, -.74), (.18, .28, .31), GREY, 20, 14)          # quarters
        g.ball((s * .17, 1.24, .46), (.14, .31, .22), GREY, 20, 14)
        g.ball((s * .18, 1.02, -.60), (.12, .22, .19), GREY, 16, 12)
        sweep(g, np.array(LEGS['fore']) * side, (.15, .135, .092, .070, .047, .056, .060), GREY, 8, 18)
        sweep(g, np.array(LEGS['hind']) * side, (.22, .185, .112, .075, .050, .058, .062), GREY, 8, 20)
    return g


def dapple(v: np.ndarray, _: np.ndarray) -> np.ndarray:
    spots = noise2(v[:, 0] * 11 + v[:, 1] * 6, v[:, 2] * 11 + v[:, 1] * 8, 5)
    c = mix(GREY * .74, PALE, np.clip((spots - .34) * 3.0, 0, 1)[:, None])
    low = np.clip((.95 - v[:, 1]) / .5, 0, 1)
    nose = np.clip((v[:, 2] - 1.66) / .2, 0, 1)
    return mix(mix(c, DARK, (low * .75)[:, None]), DARK * .6, nose[:, None] * .7)


def body() -> Body:
    return Body('horse', shape(), .021, 5200, dapple)


def hooves(b: Body, tone: np.ndarray, metal: np.ndarray, surface: str = 'horn') -> list[Piece]:
    out = []
    for s, mark in ((1, '+'), (-1, '-')):
        for bone, fet, toe in (('hoof', (.17, .20, .49), (.17, .03, .57)), ('heel', (.17, .20, -.88), (.17, .03, -.80))):
            k, a = Kit(), np.array([s, 1, 1])
            fet, toe = np.array(fet) * a, np.array(toe) * a
            sweep(k[surface], [fet + (toe - fet) * .36, fet + (toe - fet) * .66, [toe[0], .035, toe[2] + .005], [toe[0], .002, toe[2] + .012]], (.060, .074, .086, .088), tone, 2, 12)
            sweep(k['gold'], [[toe[0], .030, toe[2] + .008], [toe[0], .012, toe[2] + .010]], (.092, .092), metal, 1, 12)
            out += dressed(b, k, bone + mark)
    return out


def feathering(b: Body, tone: np.ndarray, kind: str = 'hair', finish: str = 'hair') -> list[Piece]:
    """Long hair that falls over the hooves."""
    rng, out, n = np.random.default_rng(4), [], 20
    a = np.arange(n) * math.tau / n
    d = np.stack([np.cos(a), 0 * a, np.sin(a)], -1)
    for s in (1, -1):
        for fet in ((.17, .25, .49), (.17, .25, -.88)):
            root = np.array(fet) * [s, 1, 1] + d * .045 + np.array([0, .03, 0]) * (np.arange(n) % 2)[:, None]
            locks = grown(root, d * .8 + [0, -.5, -.15], d, rng.uniform(.19, .25, n), 5, Style(1.6, .25, .35, .8, .012, .02, .3, 3, 9), rng, b)
            out.append(worn(b, cards(locks, rng.uniform(.030, .044, n), (tone * .75, tone, tone), rng), 5, finish, kind))
    return out


def crest(count: int) -> np.ndarray:
    """The line along the neck and between the ears on which the mane grows."""
    line = spline(np.vstack([[(0, 1.60, .40), (0, 1.88, .74), (0, 2.08, 1.01), (0, 2.20, 1.17)], larger(np.array([[0, 2.17, 1.26], [0, 2.14, 1.32]]))]), 24)
    return line[np.linspace(0, len(line) - 1, count).astype(int)]


def mane(b: Body, tones: tuple, n: int, long: tuple[float, float], wide: tuple[float, float], rng: np.random.Generator, kind: str = 'hair', finish: str = 'hair', style: Style = Style(.92, .95, .40, 1.1, .020, .07, .5, 5, 5), m: int = 9) -> Piece:
    """It rises from the crest, falls over to the side that we see and streams back."""
    line = crest(n) + np.stack([rng.uniform(-1, 1, n) * .016, rng.uniform(-.012, .006, n), 0. * np.arange(n)], -1)
    side = np.where(rng.random(n) < .74, -1., 1.)
    way = np.stack([side * rng.uniform(.6, 1, n), rng.uniform(.4, .9, n), rng.uniform(-.6, -.2, n)], -1)
    fore = np.clip((np.arange(n) / n - .86) / .14, 0, 1)                       # the forelock is shorter
    locks = grown(line, way, np.stack([side, .7 + 0 * side, 0 * side], -1), rng.uniform(*long, n) * (1 - .45 * fore), m, style, rng, b)
    return worn(b, cards(locks, rng.uniform(*wide, n), tones, rng), m, finish, kind)


def hair(b: Body, tones: tuple, manes: int = 130, tails: int = 84, long: float = .66, kind: str = 'hair', finish: str = 'hair', seed: int = 6) -> list[Piece]:
    """Mane, forelock and tail."""
    rng = np.random.default_rng(seed)
    dark, light, end = (np.asarray(q) for q in tones)
    return [mane(b, (dark, light, end), manes, (long * .75, long * 1.15), (.028, .050), rng, kind, finish), tail(b, np.array([0, 1.49, -1.04]), .045, tails, 12, (1.0, 1.42), (.034, .060), (dark, light, end), rng, finish, kind)]


def eyes(b: Body, tone: np.ndarray, surface: str = 'dark') -> list[Piece]:
    k = Kit()
    for s in (-1, 1):
        k[surface].ball(larger(np.array([s * .084, 2.02, 1.40])), (.020, .024, .030), tone, 10, 7)
    return dressed(b, k, 'head')


def cap(b: Body, start: float, rows: int, cols: int, lift: float, around: float = 1.32, back: float = 1.30) -> tuple[np.ndarray, np.ndarray]:
    """A cloth over the quarters, closed behind."""
    s, t = np.meshgrid(np.linspace(-1, 1, cols), np.linspace(0, 1, rows))
    pitch = back * np.clip((t - .35) / .65, 0, 1) ** 1.2
    a = s * around * (1 - .10 * t)
    axis = np.stack([0 * s, 0 * s + 1.28, start + (-.76 - start) * np.clip(t / .62, 0, 1)], -1)
    return b.wrap(axis, np.stack([np.sin(a), np.cos(a) * np.cos(pitch), -np.sin(pitch) - .0 * a], -1), lift)


def border(p: np.ndarray) -> np.ndarray:
    """Lower edge of a cap: along one side, around the back and along the other."""
    return np.vstack([p[:, 0], p[-1, 1:-1], p[::-1, -1]])


def saddle(b: Body, tones: tuple = (LEATHER, LEATHER2), cloth: tuple | None = None, metal: np.ndarray = GOLD) -> list[Piece]:
    """Cloth, seat, and stirrups where his feet are."""
    k = Kit()
    if cloth is not None:
        p, out = belt(b, (.40, -.40), 1.25, (1.50, 1.50), 9, 21, .020)
        v = np.linspace(-1, 1, 21)[None, :, None]
        sheet(k['cloth'], p, mix(cloth[0], cloth[1], np.abs(v) ** 1.5), out)
        rimmed(k['gold'], p, .011, metal)
    p, out = belt(b, (.33, -.32), 1.25, (1.05, 1.05), 7, 15, .045 + .030 * (np.linspace(-1, 1, 7)[:, None] ** 2) * np.ones((1, 15)))
    sheet(k['leather'], p, mix(tones[0], tones[1], np.abs(np.linspace(-1, 1, 15))[None, :, None]), out)
    rimmed(k['gold'], p, .010, metal)
    a = np.linspace(-1.05, 1.05, 13)
    for z, high, lean in ((-.34, .22, -.11), (.34, .15, .05)):
        q = np.stack([np.sin(a) * .25, 1.46 + np.cos(a) * high, z + lean * np.cos(a)], -1)
        sweep(k['leather'], q, .024 + .022 * np.cos(a), tones[1], 1, 8)
        sweep(k['gold'], q + [0, .034, 0], np.full(13, .012), metal, 1, 6)
    for s in (-1, 1):
        sweep(k['leather'], [(s * .30, 1.44, .05), (s * .40, 1.24, .05), (s * .435, 1.08, .04)], (.014,) * 3, tones[1], 3, 5)
        c = np.linspace(-.5, math.pi + .5, 11)
        sweep(k['gold'], np.stack([s * .435 + np.cos(c) * .058, .985 + np.sin(c) * .085, np.full(11, .04)], -1), np.full(11, .011), metal, 1, 5)
        k['gold'].box((s * .435, .955, .04), (.13, .016, .075), metal, bevel=.005)
    return dressed(b, k, 'loin')


def reins(b: Body, tone: np.ndarray, surface: str = 'gold') -> list[Piece]:
    k = Kit()
    for s in (-1, 1):
        sweep(k[surface], [(s * .10, 1.78, .55), (s * .17, 1.76, 1.02), larger(np.array([s * .062, 1.84, 1.66]))], (.009,) * 3, tone, 6, 5)
        sweep(k[surface], larger(np.array([(s * .030, 2.16, 1.27), (s * .108, 2.00, 1.30), (s * .068, 1.84, 1.66), (0, 1.89, 1.70)])), (.010,) * 4, tone, 4, 5)
    return dressed(b, k)


def sash(b: Body, z: float, y: float, r: float, tone: np.ndarray, surface: str, lean: float = 0, cols: int = 32, wide: float = .035, rim: np.ndarray | None = GOLD) -> Kit:
    """A band all around the trunk."""
    k, a = Kit(), np.linspace(-math.pi, math.pi, cols + 1)
    row = lambda o: np.stack([0 * a, np.full(cols + 1, y), z + o + lean * np.cos(a)], -1)
    p, out = b.wrap(np.stack([row(wide), row(0), row(-wide)]), np.stack([np.stack([np.sin(a), np.cos(a), 0 * a], -1)] * 3), r)
    sheet(k[surface], p, tone, out)
    if rim is not None:
        rimmed(k['gold'], p, .009, rim, 'ns', 4)
    return k


# ── the age of knights ──────────────────────────────────────────────────────
def barding(b: Body) -> list[Piece]:
    k = Kit()
    p, out = cap(b, -.16, 15, 31, .030)
    s, t = np.meshgrid(np.linspace(-1, 1, 31), np.linspace(0, 1, 15))
    c = mix(TEAL, TEAL2, np.clip(.15 + .6 * np.abs(s) ** 1.6, 0, 1)[..., None])
    sheet(k['cloth'], p, c, out)
    rimmed(k['gold'], p, .014)
    for i in range(1, 14):                                                     # golden studs of the quilted cloth
        for j in range(1 + i % 2, 30, 2):
            if (i + j // 2) % 2 == 0:
                stud(k['gold'], p[i, j], out[i, j], .016)
    q = p[8, 5]                                                                # sign on the flank that we see: a sun with the hand of a clock
    n = out[8, 5]
    x = unit(np.cross([0, 1, 0], n)); y = np.cross(n, x)
    a = np.linspace(0, math.tau, 21)
    sweep(k['gold'], q + n * .012 + x * np.cos(a)[:, None] * .13 + y * np.sin(a)[:, None] * .13, np.full(21, .010), GOLD, 1, 5)
    for i in range(12):
        d = x * math.cos(i * math.pi / 6) + y * math.sin(i * math.pi / 6)
        k['gold'].tube(q + n * .012 + d * .095, q + n * .012 + d * .122, .006, .006, GOLD, 4)
    spike(k['gold'], q + n * .016 - y * .03, q + n * .016 + y * .10, .014, GOLD, seg=5)
    spike(k['gold'], q + n * .016 - x * .02, q + n * .016 + x * .07, .012, GOLD, seg=5)
    out_ = dressed(b, k) + hem(b, line_through(border(p).tolist()[::2], 97), .44, (TEAL, TEAL2), folds=17)
    return out_ + plates(b)


def plates(b: Body) -> list[Piece]:
    """Steel on neck, chest and face."""
    k = Kit()
    axis, lean = unit(np.array([0, .74, .67])), unit(np.array([0, .67, -.74]))
    for i in range(6):                                                         # lames over the crest
        at = np.array([0, 1.38, .58]) + axis * (.02 + .118 * i)
        s, t = np.meshgrid(np.linspace(-1, 1, 11), np.linspace(0, 1, 4))
        a = s * (1.45 - .04 * i)
        p, out = b.wrap(at + axis * (t * .15)[..., None], np.sin(a)[..., None] * np.array([1, 0, 0]) + np.cos(a)[..., None] * lean, .030 - .012 * t)
        sheet(k['steel'], p, mix(STEEL, STEEL2, np.abs(s)[..., None]), out)
        rimmed(k['gold'], p, .0085, sides='nwe', seg=4)
    s, t = np.meshgrid(np.linspace(-1, 1, 19), np.linspace(0, 1, 7))
    a = s * 1.50
    p, out = b.wrap(np.stack([0 * s, 1.50 - .46 * t, .40 + 0 * s], -1), np.stack([np.sin(a), -.05 + .1 * t, np.cos(a)], -1), .034)
    sheet(k['steel'], p, mix(STEEL, STEEL2, t[..., None]), out)
    rimmed(k['gold'], p, .012)
    made = dressed(b, k)
    f = Kit()                                                                  # face plate with a horn
    plate(f, lambda u, v: (np.sin(u * 1.5) * (.105 - .045 * v), 2.245 - .44 * v + .0 * u, 1.335 + .53 * v + np.cos(u * 1.5) * .060), (STEEL, STEEL2), .008, .01, 'steel', n=9, back=False)
    spike(f['gold'], larger(np.array([0, 2.13, 1.38])), larger(np.array([0, 2.50, 1.66])), .032, GOLD, mix(GOLD, 1, .6), seg=8)
    return made + dressed(b, f, 'head')


def warhorse(b: Body) -> list[Piece]:
    return barding(b) + saddle(b, cloth=(TEAL, TEAL2)) + reins(b, GOLD) + [x for s in (.40,) for x in dressed(b, sash(b, -.16, 1.25, .036, LEATHER2, 'leather', .0))]


# ── the chariot ─────────────────────────────────────────────────────────────
def harness(b: Body) -> list[Piece]:
    k = Kit()
    for z, lean in ((.30, .06), (-.30, 0)):
        k.put(sash(b, z, 1.24, .020, RED, 'leather', lean, 28, .040))
    s, t = np.meshgrid(np.linspace(-1, 1, 17), np.linspace(0, 1, 3))
    a = s * 2.0
    p, out = b.wrap(np.stack([0 * s, 1.34 - .10 * t, .44 + 0 * s], -1), np.stack([np.sin(a), 0 * a, np.cos(a)], -1), .022)
    sheet(k['leather'], p, RED, out); rimmed(k['gold'], p, .009)
    k['gold'].ball((0, 1.64, .30), (.045, .060, .045), GOLD, 10, 8)
    for s_ in (-1, 1):
        sweep(k['leather'], [(s_ * .335, 1.28, .26), (s_ * .345, 1.24, -.30), (s_ * .34, 1.14, -.86), (s_ * .33, 1.04, -1.25)], (.016,) * 4, RED2, 4, 5)
        k['gold'].ball((s_ * .345, 1.25, -.30), (.030, .045, .045), GOLD, 8, 6)
    made = dressed(b, k)
    rng, n = np.random.default_rng(3), 54                                      # crest of crimson feathers
    c = larger(spline([(0, 2.15, 1.33), (0, 2.21, 1.24), (0, 2.19, 1.14), (0, 2.10, 1.03)], 18))
    locks = grown(c[np.sort(rng.integers(0, len(c), n))], np.stack([rng.normal(0, .16, n), np.full(n, 1.0), rng.uniform(-.5, 0, n)], -1), np.tile([1., 0, .3], (n, 1)), rng.uniform(.28, .46, n), 7, Style(.9, 1.0, .4, 1.0, .01, 0, .4, 5, 9), rng)
    made.append(worn(b, cards(locks, rng.uniform(.020, .032, n), (RED2, RED, RED * 1.3), rng), 7, 'feather', 'feather'))
    return made + reins(b, RED, 'leather')


# ── the First Light ─────────────────────────────────────────────────────────
def constellation(b: Body) -> list[Piece]:
    """Lines of a star picture on both flanks and along the legs."""
    k, ice = Kit(), hx('#dff4ff')
    for s in (-1, 1):
        a = np.array([s, 1, 1])
        on = lambda q: b.onto(np.array([q]) * a + np.array([[s * .6, 0, 0]]), np.array([[-s, 0, 0]]))[0][0] + [s * .010, 0, 0]
        flank = [on(q) for q in ((0, 1.46, -.80), (0, 1.30, -.40), (0, 1.17, .02), (0, 1.36, .44))]
        hind = [on(q) for q in ((0, 1.18, -.72), (0, .96, -.60), (0, .62, -.92), (0, .22, -.88))]
        fore = [on(q) for q in ((0, 1.10, .46), (0, .62, .50), (0, .22, .49))]
        neck = [on(q) for q in ((0, 1.72, .78), (0, 2.02, 1.10), (0, 2.00, 1.44))]
        for path in ([*hind[::-1], flank[0]], flank, [flank[-1], *fore], [flank[-1], *neck]):
            for p, q in zip(path, path[1:]):
                k['light'].tube(p, q, .0045, .0045, hx('#9fd6ff'), 4, False)
                k['light'].ball(q, (.017, .017, .017), ice, 6, 5)
    return dressed(b, k)


def stars(b: Body) -> list[Piece]:
    return constellation(b) + eyes(b, hx('#eaffff'), 'light') + hair(b, (hx('#3a6cff'), hx('#7ad8ff'), hx('#ffffff')), 150, 100, .80, 'star', 'glow', 9)
