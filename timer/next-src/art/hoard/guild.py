"""The Magpie Guild: original characters. Slim masked thieves in split-tailed coats who glide on feathered capes. Front is +z, about 2 high."""
import math
import numpy as np
from kit import feather, loft, ribbon, unit
from shapes import Geo, hx, mix, posed, sweep

COAT, COAT2, LINING, LEG = hx('#3a4aa8'), hx('#1d2558'), hx('#eef0ff'), hx('#23264d')
LEATHER, BRASS, MASK, VOID = hx('#4a3340'), hx('#e9b65a'), hx('#f6f1e6'), hx('#0c0c1e')
SHEEN = hx('#3f7fd0')


def coat_tails(g, hip, chest, wind, reach):
    """The coat below the belt: open in front, two long points behind like a magpie's tail."""
    n, m = 23, 5
    a = np.radians(np.linspace(28, 332, n))
    down = unit(np.asarray(hip, float) - np.asarray(chest, float)) * .55 + np.array([0, -.45, 0])
    down = unit(down)
    v, c = [], []
    for i in range(m):
        t = i / (m - 1)
        r = .175 + .27 * t ** .85
        long = .40 + reach * np.exp(-((np.degrees(a) - 145) / 17) ** 2) + reach * np.exp(-((np.degrees(a) - 215) / 17) ** 2) + .16 * np.abs(np.sin(a))
        p = np.asarray(hip, float) + np.stack([np.sin(a) * r, np.zeros(n), np.cos(a) * r * .9], -1) + down * (long * t)[:, None] + np.asarray(wind, float) * (t ** 1.6 * long)[:, None]
        v.append(p); c.append(np.tile(mix(COAT, COAT2, t * .5), (n, 1)))
    f = [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(m - 1) for j in range(n - 1)]
    out = np.vstack(v)
    g.add(out, f, np.vstack(c), True)
    outward = np.vstack([row - row.mean(0) for row in v]); g.face(outward)
    centre = np.repeat(np.array([row.mean(0) for row in v]), n, 0)
    g.add(centre + (out - centre) * .955, f, LINING, True).face(-outward)
    sweep(g, v[-1], np.full(n, .012), BRASS, 1, 6)


NEUTRAL = np.array([0, 0, 0.]), np.array([0, .5, 0.])           # hips and chest of the figure that stands straight
WHITE = np.array([1., 1, 1])


def torso() -> Geo:
    """Coat from the hips (origin) to the high collar, with belt, strap and feathered shoulders."""
    g, (hip, chest), up = Geo(), NEUTRAL, np.array([0, 1., 0])
    front = lambda t, n: np.where((n[:, 2] > .72)[:, None], LINING if t > .35 else COAT2, COAT)
    sweep(g, [hip - up * .05, hip + up * .16, chest - up * .06, chest + up * .10, chest + up * .20], (.175, .148, .205, .165, .085), COAT, 7, 30, front)
    g.torus(hip + up * .06, .168, .030, LEATHER, 26, 8); g.box(hip + up * .06 + [0, 0, .175], (.10, .08, .03), BRASS, bevel=.012)
    sweep(g, [hip + up * .10 + [.14, 0, .11], chest + [-.02, -.10, .205], chest + up * .10 + [-.15, .02, .10]], (.022, .022, .022), LEATHER, 7, 8)
    for s in (-1, 1):
        for k in range(5):
            a = (k - 2) * .42
            root = chest + [s * .22, .115, a * .13]
            feather(g, root, root + np.array([s * (.20 + .04 * math.cos(a)), -.18, a * .20]), .060, (s, 1, 0), COAT2, SHEEN, (.35, .70), 8, 8)
    neck, n = chest + up * .20, 14
    a = np.radians(np.linspace(42, 318, n))
    rings = [neck + np.stack([np.sin(a) * r, np.full(n, y) + .07 * tall * -np.cos(a), np.cos(a) * r], -1) for r, y, tall in ((.115, -.05, 0), (.170, .10, .5), (.225, .20, 1))]
    f = [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(2) for j in range(n - 1)]
    out = np.vstack([r - r.mean(0) for r in rings])
    g.add(np.vstack(rings), f, COAT, True).face(out)
    g.add(np.vstack([neck + (r - neck) * [.93, 1, .93] for r in rings]), f, LINING, True).face(-out)
    return g


def head() -> tuple:
    """Hood and beaked mask, and the glowing eyes. The origin is where the head turns."""
    h, glow = Geo(), Geo()
    h.ball((0, .02, -.015), (.200, .225, .215), COAT, 40, 28, lambda u: np.where(((u[:, 2] > .50) & (u[:, 1] < .62))[:, None], VOID, mix(COAT, SHEEN, .12)))
    sweep(h, [(0, .16, -.06), (0, .19, -.24), (0, .07, -.42)], (.165, .110, .006), COAT, 8, 18)
    a = np.linspace(-2.25, 2.25, 11)
    sweep(h, np.stack([np.sin(a) * .178, .015 + np.cos(a) * .205, np.full(11, .118) - .03 * np.abs(a) / 2], -1), np.full(11, .022), BRASS, 1, 8)
    loft(h, [(.10, .02, .135, .100, .085), (.19, .015, .110, .078, .075), (.28, -.020, .060, .046, .050), (.40, -.070, .032, .026, .024), (.53, -.140, .004, .004, .004)], MASK, 2.2, 22, 5)
    for s in (-1, 1):
        glow.merge(posed(Geo().ball((0, 0, 0), (.046, .017, .016), WHITE, 14, 8), (s * .066, .052, .197), yaw=s * .42, roll=s * .34))
        sweep(h, [(s * .03, .072, .212), (s * .125, .115, .150)], (.008, .010), BRASS, 5, 6)
    return posed(h, scale=1.12), posed(glow, scale=1.12)


def tails() -> Geo:
    g = Geo()
    coat_tails(g, NEUTRAL[0] + [0, .03, 0], NEUTRAL[1], (.0, .06, -.40), .62)
    return g


def cape() -> Geo:
    """Folded wings on the back, seen when the thief stands or walks."""
    g = Geo()
    for s in (-1, 1):
        for k in range(3):
            root = NEUTRAL[1] + [s * (.07 + .05 * k), .10, -.15]
            feather(g, root, root + np.array([s * (.03 + .07 * k), -.68 + .10 * k, -.32]), .085, (0, 0, 1), COAT2, SHEEN, (.40, .72), 9, 8)
    return g


def scarf() -> Geo:
    """White here: every thief gives it a colour of their own."""
    g, neck, w = Geo(), NEUTRAL[1] + [0, .20, 0], np.array([0, .10, -.55])
    for s, k in ((-1, 1.0), (1, .78)):
        q = [neck + [s * .05, .03, -.10]] + [neck + [s * (.06 + .05 * i), .02 + .07 * math.sin(i * 1.7 + s), -.12] + w * (.62 * i * k) for i in (1, 2, 3, 4)]
        ribbon(g, q, (.050, .062, .070, .060, .012), (.2, 1, .1), WHITE)
    return g.merge(Geo().torus((0, 0, 0), .125, .040, WHITE, 24, 10, .8), neck + [0, .02, 0])


def wing(s: int) -> Geo:
    """Spread feathers from the shoulder (origin) along the arm. s: side."""
    g, hand = Geo(), np.array([s * .42, .04, -.04])
    for k in range(9):
        t = k / 8
        a = .30 - t * 1.15
        root = hand * (1 - t * .85) + [0, .02, -.03]
        tip = root + np.array([s * math.cos(a), math.sin(a) * .85, -.42 - .35 * t]) * (1.42 - .55 * t)
        feather(g, root, tip, .135, (0, 1, .35), COAT2, SHEEN, (.28, .66) if k < 6 else None, 10, 8)
    return g


def limb(kind: str) -> Geo:
    """One unit long, from the upper joint (origin) along +y."""
    g, y = Geo(), lambda *t: [(0, k, 0) for k in t]
    if kind == 'upper':
        return sweep(g, y(0, .5, 1), (.088, .080, .070), COAT, 2, 16)
    if kind == 'fore':
        return sweep(g, y(0, .5, 1), (.070, .064, .056), COAT, 2, 16)
    if kind == 'thigh':
        return sweep(g, y(0, .5, 1), (.115, .102, .088), LEG, 2, 16)
    sweep(g, y(0, .35), (.088, .080), LEG, 1, 16)                              # shin with the tall boot
    sweep(g, y(.30, .65, 1), (.102, .092, .078), LEATHER, 2, 16)
    return g.torus((0, .30, 0), .098, .022, BRASS, 18, 8, 2.0)


def hand() -> Geo:
    """Cuff and glove. The origin is the wrist, +y points away from the elbow."""
    g = Geo()
    sweep(g, [(0, -.23, 0), (0, -.10, 0)], (.066, .094), mix(COAT, LINING, .15), 1, 16); g.torus((0, -.10, 0), .090, .012, BRASS, 16, 6)
    return g.ball((0, .035, 0), (.062, .070, .062), LEATHER, 14, 10)


def foot() -> Geo:
    return sweep(Geo(), [(0, .07, -.05), (0, .065, .06), (0, .035, .27)], (.080, .078, .020), LEATHER, 5, 14)
