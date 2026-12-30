"""Gold and treasures of The Hoard."""
import math
import numpy as np
from shapes import Geo, hx, lathe, mix, posed, scatter, sweep

GOLD, PALE, AMBER = hx('#ffc53d'), hx('#ffe08a'), hx('#e08a1e')
RUBY, JADE, SAPPHIRE, WOOD = hx('#ff3d6e'), hx('#2fe0a0'), hx('#4aa8ff'), hx('#8a4f33')
SILVER = hx('#dfe6f5')


def coin(seg: int = 9) -> Geo:
    """Unit coin. The scene draws the raised rim."""
    return lathe(Geo(), [(0, -.13), (.82, -.13), (1, 0), (.82, .13), (0, .13)], [GOLD, GOLD, PALE, GOLD, GOLD], seg)


COIN = coin()


def big_coin(r: float = .42) -> Geo:
    return posed(coin(20), scale=r, pitch=math.pi / 2)


def rain(points, rng, size=.24):
    n = len(points)
    return scatter(Geo(), COIN, np.asarray(points, float), rng.normal(0, 1, (n, 3)), rng.uniform(0, 6.28, n), size * rng.uniform(.85, 1.15, n), rng.uniform(.95, 1.15, n))


def gem(color, r=.3):
    g = Geo()
    a = np.linspace(0, math.tau, 8, endpoint=False)
    rows = [(.55, .45), (1.0, .12), (.0, -.95)]
    v = np.vstack([[[0, .45, 0]], *[np.stack([np.sin(a + .39 * (k == 1)) * w, np.full(8, y), np.cos(a + .39 * (k == 1)) * w], -1) for k, (w, y) in enumerate(rows[:2])], [[0, -.95, 0]]]) * r
    f = [[0, 1 + i, 1 + (i + 1) % 8] for i in range(8)] + [[17, 9 + (i + 1) % 8, 9 + i] for i in range(8)]
    for i in range(8):
        f += [[1 + i, 9 + i, 1 + (i + 1) % 8], [9 + i, 9 + (i + 1) % 8, 1 + (i + 1) % 8]]
    c = np.array([mix(color, [1, 1, 1], .35)] + [mix(color, [1, 1, 1], .25 * (i % 2)) for i in range(16)] + [color])
    return g.add(v, f, c)


def cup(metal=SILVER):
    g = lathe(Geo(), [(.001, 0), (.30, 0), (.32, .05), (.10, .13), (.07, .34), (.10, .42), (.28, .52), (.36, .74), (.37, .96), (.33, .97), (.29, .74), (.001, .60)], metal)
    for k in range(5):
        a = k * math.tau / 5
        g.merge(posed(gem((RUBY, SAPPHIRE, JADE)[k % 3], .085), (math.sin(a) * .355, .76, math.cos(a) * .355), a, math.pi / 2))
    return g


def crown():
    g = lathe(Geo(), [(.50, 0), (.56, .02), (.56, .26), (.52, .28), (.48, .26), (.48, .02), (.50, 0)], GOLD, 36)
    for k in range(7):
        a = k * math.tau / 7
        d = np.array([math.sin(a), 0, math.cos(a)])
        sweep(g, [d * .52 + [0, .22, 0], d * .56 + [0, .46, 0], d * .60 + [0, .66, 0]], (.15, .09, .02), GOLD, 5, 12)
        g.ball(d * .605 + np.array([0, .70, 0]), .065, PALE, 14, 10)
        g.merge(posed(gem((RUBY, JADE, SAPPHIRE)[k % 3], .10), d * .57 + np.array([0, .14, 0]), a, math.pi / 2))
    g.ball((0, .16, 0), (.46, .34, .46), hx('#c0325c'), 28, 18)
    return g


def chest(open_=.9):
    g = Geo()
    g.box((0, .30, 0), (1.15, .60, .76), WOOD, bevel=.05)
    for x in (-.42, .42):
        g.box((x, .30, 0), (.14, .64, .80), GOLD, bevel=.03)
    g.box((0, .42, .40), (.22, .26, .08), PALE, bevel=.03)
    g.ball((0, .60, 0), (.52, .24, .33), GOLD, 22, 14)
    rng = np.random.default_rng(3)
    p = np.stack([rng.uniform(-.44, .44, 14), .72 + rng.uniform(0, .16, 14), rng.uniform(-.22, .28, 14)], -1)
    g.merge(rain(p, rng, .16))
    for x, c in ((-.25, RUBY), (.18, SAPPHIRE), (.38, JADE)):
        g.merge(gem(c, .16), (x, .92, .10))
    lid = Geo()
    a = np.linspace(0, math.pi, 9)
    for x0, x1, c in ((-.575, -.49, WOOD), (-.49, -.35, GOLD), (-.35, .35, WOOD), (.35, .49, GOLD), (.49, .575, WOOD)):
        k = .02 if np.allclose(c, GOLD) else 0
        v = np.array([[x, math.sin(q) * (.34 + k), .38 - math.cos(q) * (.38 + k)] for x in (x0, x1) for q in a])
        lid.add(v, [[i, i + 1, 10 + i, 9 + i] for i in range(8)] + [list(range(9)), list(range(17, 8, -1))], c).face(v - v.mean(0))
    return g.merge(posed(lid, (0, .60, -.38), pitch=-open_))


def shield():
    g = lathe(Geo(), [(.001, .20), (.26, .18), (.30, .13), (.72, .07), (.76, .10), (.86, .08), (.88, 0), (.001, -.03)], [PALE, PALE, hx('#3f7fd6'), hx('#3f7fd6'), GOLD, PALE, GOLD, WOOD], 40)
    for k in range(8):
        a = k * math.tau / 8
        g.ball((math.sin(a) * .81, .11, math.cos(a) * .81), .05, PALE, 10, 8)
    return posed(g, (0, .80, 0), pitch=math.pi / 2 - .25)


def harp():
    g = Geo()
    sweep(g, [(-.42, .05, 0), (-.50, .75, 0), (-.46, 1.45, 0), (-.28, 1.80, 0)], (.10, .09, .09, .11), GOLD, 8, 18)
    sweep(g, [(-.28, 1.80, 0), (.05, 1.52, 0), (.38, 1.58, 0), (.62, 1.34, 0)], (.11, .09, .09, .08), PALE, 8, 18)
    sweep(g, [(-.42, .05, 0), (.05, .52, 0), (.62, 1.34, 0)], (.13, .15, .08), GOLD, 8, 18)
    for k in range(7):
        t = .12 + k * .12
        g.tube((-.42 + 1.04 * t, .05 + .92 * t + .25 * t, 0), (-.28 + .90 * t, 1.74 - .22 * t - .10 * math.sin(t * 3.1), 0), .010, .010, hx('#fffbe8'), 6)
    g.ball((-.28, 1.94, 0), .12, RUBY, 16, 12)
    return g


def hourglass():
    """The great hourglass, 2.1 high: too heavy for one thief."""
    g = Geo()
    for y in (0, 1.94):
        lathe(g, [(.001, 0), (.74, 0), (.78, .05), (.78, .13), (.70, .18), (.001, .18)], [AMBER, GOLD, PALE, PALE, GOLD, GOLD], 36, (0, y, 0))
    glass = hx('#a9d8f6')
    lathe(g, [(.50, .18), (.54, .45), (.40, .80), (.07, 1.06), (.40, 1.32), (.54, 1.67), (.50, 1.94)], glass, 30)
    lathe(g, [(.545, .19), (.560, .40), (.545, .47), (.001, .62)], GOLD, 30)
    for k in range(4):
        a = k * math.tau / 4 + .4
        x, z = math.sin(a) * .64, math.cos(a) * .64
        sweep(g, [(x, .16, z), (x * 1.06, .65, z * 1.06), (x * .92, 1.06, z * .92), (x * 1.06, 1.47, z * 1.06), (x, 1.96, z)], (.055, .075, .05, .075, .055), GOLD, 6, 12)
        g.ball((x * .92, 1.06, z * .92), .085, RUBY, 12, 8)
    return g


def sword():
    """A greatsword, standing with its point in the gold."""
    g = Geo()
    prof = np.array([(0, -.35), (.13, .0), (.15, 1.55), (-.15, 1.55), (-.13, .0)])
    v = np.vstack([np.column_stack([prof, np.zeros(5)]), [[0, .3, .045], [0, 1.55, .055], [0, .3, -.045], [0, 1.55, -.055]]])
    f = [[0, 1, 5], [1, 2, 6, 5], [2, 3, 6], [3, 4, 5, 6], [4, 0, 5], [1, 0, 7], [2, 1, 7, 8], [3, 2, 8], [4, 3, 8, 7], [0, 4, 7]]
    g.add(v, f, SILVER)
    for s in (-1, 1):
        sweep(g, [(0, 1.60, 0), (s * .30, 1.62, 0), (s * .56, 1.80, 0), (s * .70, 1.70, 0)], (.085, .075, .055, .01), GOLD, 7, 12)
    g.tube((0, 1.58, 0), (0, 2.12, 0), .06, .055, hx('#7a2743'), 12); g.ball((0, 2.20, 0), .11, GOLD, 16, 12)
    g.merge(posed(gem(RUBY, .13), (0, 1.62, .08), 0, math.pi / 2))
    return g


def sack(cloth=hx('#5a4152')):
    g = Geo()
    g.ball((0, .42, 0), (.44, .44, .42), cloth, 32, 22, lumps=.22, seed=2)
    lathe(g, [(.13, .78), (.10, .86), (.17, 1.02), (.24, 1.10), (.16, 1.06), (.05, .92)], mix(cloth, [1, 1, 1], .2), 20)
    g.torus((0, .85, 0), .115, .035, hx('#7b4a35'), 20, 8)
    return g


KINDS = {'cup': cup, 'crown': crown, 'chest': chest, 'shield': shield, 'harp': harp, 'hourglass': hourglass, 'sword': sword, 'sack': sack}
