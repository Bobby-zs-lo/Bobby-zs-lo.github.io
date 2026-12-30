"""The hall from outside, seen from +z: the doors in a stepped portal with a gable and a round window, two towers, the dome behind them,
broad steps between two guardians, bowls of fire, and old ivy."""
from __future__ import annotations

import math

import numpy as np
from geo import hx
from guardian import guardian
from mesh import DEEP, GILT, INDIGO, PALE, Build, turned_by, unit
from plan import DOOR, DOOR_SPRING, DOOR_TALL, DOOR_WIDE, FRONT, GROUND, arch

OLD, ROOF, IRON = hx('#7277ae'), hx('#2b3270'), hx('#2a2836')
LOOK = (0, 5, 90)
PORTAL = ((0.0, DOOR - .05, 17.40), (.24, 17.40, 17.70), (.48, 17.70, 18.0), (.72, 18.0, 18.30), (.98, 18.30, FRONT))      # how much wider, from and to
STAIRS, TREAD, BOWLS = 8, .42, ((-5.1, 24.6), (5.1, 24.6))
ROSE, ROSE_WIDE = 15.4, 1.75
GUARDS = 5.0, 21.4


def opening(grow: float, steps: int = 24) -> np.ndarray:
    return np.array(arch(DOOR_WIDE, DOOR_SPRING, grow, steps))


def standing(p: np.ndarray, z: float | np.ndarray) -> np.ndarray:
    return np.stack([p[..., 0], p[..., 1], np.broadcast_to(z, p.shape[:-1])], -1)


def portal(b: Build) -> None:
    """Every step of the arch is a little wider, with a column and a moulding in its corner."""
    for (grow, z0, z1), after in zip(PORTAL, [*PORTAL[1:], None]):
        line = opening(grow)
        b.sheet(np.stack([standing(line, z) for z in np.linspace(z0, z1, 3)], 1), OLD, look=(0, 4, z1))
        if after:
            b.sheet(np.stack([standing(line, z1), standing(opening(after[0]), z1)], 1), OLD, look=LOOK)
    for j, (grow, _, z) in enumerate(PORTAL):
        b.rod(standing(opening(grow + .10), z + .02), .095 if j % 2 else .075, GILT if j % 2 else PALE, 'gold' if j % 2 else 'stone', 8)
        for side in (-1, 1):
            for y, r in ((.12, .17), (.30, .14), (DOOR_SPRING - .12, .17), (DOOR_SPRING, .14)):
                b.turned([(.02, y - .09), (r, y - .07), (r, y + .05), (.02, y + .09)], (side * (DOOR_WIDE / 2 + grow + .10), 0, z + .02), GILT, 'gold', 10)
    curve = opening(1.22, 30)[2:-2]
    for x, y in curve[::2]:
        b.turned([(0, -.10), (.13, 0), (.06, .11), (0, .19)], (x, y, FRONT + .06), GILT, 'gold', 6)
    x = np.linspace(-3.3, 3.3, 5)
    b.sheet(np.stack([np.stack([x, np.full(5, .003), np.full(5, z)], -1) for z in np.linspace(DOOR - 1.6, FRONT + .2, 5)], 1), PALE, 'paving', look=(0, 9, 20))


def front(b: Build) -> None:
    """The wall with its gable, the round window, and gilded edges."""
    hole, half = opening(.98, 24), 4.9
    share = np.linspace(0, 1, len(hole))
    rim = np.stack([np.interp(share, [0, .3, .7, 1], [-half, -half, half, half]), np.interp(share, [0, .3, .7, 1], [0, 12.6, 12.6, 0])], -1)
    k = np.linspace(0, 1, 6)[None, :, None]
    b.sheet(standing(hole[:, None] * (1 - k) + rim[:, None] * k, FRONT), OLD, 'blocks', look=LOOK)
    for side in (-1, 1):                                                          # the gable around the window, one half after the other
        a = np.linspace(0, math.pi, 57)
        ring = np.stack([side * np.sin(a) * (ROSE_WIDE + .62), ROSE - np.cos(a) * (ROSE_WIDE + .62)], -1)
        far = np.stack([side * np.interp(a, [0, .9, 1.35, math.pi], [0, half, half, 0]), np.interp(a, [0, .9, 1.35, math.pi], [13.6 - 1.0, 13.6 - 1.0, 13.6, 22.4])], -1)
        k = np.linspace(0, 1, 14)[None, :, None]
        b.sheet(standing(ring[:, None] * (1 - k) + far[:, None] * k, FRONT), OLD, 'blocks', look=LOOK)
        p = np.stack([np.linspace(side * (half + .35), 0, 14), np.linspace(13.2, 22.9, 14), np.full(14, FRONT + .10)], -1)
        b.rod(p, .17, PALE, 'stone', 8)
        b.rod(p + [0, .30, 0], .07)
        for q in p[1:-1]:
            b.turned([(0, .22), (.17, .36), (.08, .50), (0, .62)], q, GILT, 'gold', 6)
        roof = np.stack([p, p * [1, 1, 0] + [0, .1, FRONT - 9]], 1)
        b.sheet(roof, ROOF, look=(side * 30, 60, 20))
    a = np.linspace(0, math.tau, 65)
    for r, thick, color, kind in ((ROSE_WIDE + .03, .10, GILT, 'gold'), (ROSE_WIDE + .28, .15, PALE, 'stone'), (ROSE_WIDE + .55, .07, GILT, 'gold')):
        b.rod(np.stack([r * np.sin(a), ROSE + r * np.cos(a), np.full(65, FRONT + .08)], -1)[:-1], thick, color, kind, 7, closed=True)
    r, q = np.meshgrid([0, 1], a, indexing='ij')
    b.sheet(np.stack([r * np.sin(q) * ROSE_WIDE, ROSE + r * np.cos(q) * ROSE_WIDE, np.full(r.shape, FRONT + .03)], -1), np.ones(3), 'glass', uv=np.stack([r * np.sin(q) * .49 + .5, r * np.cos(q) * .49 + .5], -1), look=LOOK)
    b.turned([(.10, 22.7), (.10, 23.2), (.34, 23.5), (.12, 23.8), (.20, 24.1), (0, 25.4)], (0, 0, FRONT + .1), GILT, 'gold', 8, (4, .4))


def tower(b: Build, x: float, z: float, wide: float, high: float, spire: float, lit: int) -> None:
    """Eight-sided, with rows of tall windows and a slender roof."""
    rows = [(wide * 1.10, GROUND), (wide * 1.10, 1.2), (wide, 1.5)] + [(wide, y) for y in np.linspace(3, high * .60, 6)]
    b.cut(rows, (x, 0, z), OLD, 'blocks')
    for low in (1.35, high * .30, high * .60):
        w = wide * (1.10 if low < 2 else 1)
        b.cut([(w, low - .15), (w * 1.07, low), (w * 1.07, low + .22), (wide * .98, low + .40)], (x, 0, z), PALE)
    b.cut([(wide * .90, high * .61), (wide * .90, high)], (x, 0, z), OLD, 'blocks', rows=6)
    b.cut([(wide * .90, high), (wide * 1.12, high + .25), (wide * 1.12, high + .75), (wide * .92, high + .8)], (x, 0, z), PALE)
    b.cut([(wide * .98, high + .8), (wide * .55, high + spire * .42), (.03, high + spire)], (x, 0, z), ROOF, rows=3)
    b.turned([(0, high + spire - .3), (.16, high + spire), (0, high + spire + .3), (.03, high + spire + 1.1), (0, high + spire + 1.2)], (x, 0, z), GILT, 'gold', 8)
    for i in range(8):
        a = math.tau * (i + .5) / 8
        s, c = math.sin(a), math.cos(a)
        b.turned([(.15, high + .7), (.15, high + 1.5), (.21, high + 1.55), (0, high + 2.6)], (x + s * 0 + math.sin(math.tau * i / 8) * wide * 1.02, 0, z + math.cos(math.tau * i / 8) * wide * 1.02), PALE, 'stone', 6)
        if c < -.2 or not lit:
            continue
        for y0, tall in ((high * .66, high * .26), (high * .35, high * .18)):
            far, w = wide * .905 * math.cos(math.pi / 8) if y0 > high * .5 else wide * math.cos(math.pi / 8) + .01, wide * .17
            line = np.array(arch(w * 2, tall - w * 1.7, 0, 6)) + [0, y0]
            half = len(line) // 2
            p = np.stack([line[:half + 1], line[half:][::-1]], 1)
            place = lambda q, out: np.stack([x + s * (far + out) + c * q[..., 0], q[..., 1], z + c * (far + out) - s * q[..., 0]], -1)
            b.sheet(place(p, .03), hx('#ffc873') * (.55 + .45 * ((i * 7 + lit) % 3) / 2), 'light', look=(x + s * 50, y0, z + c * 50))
            b.rod(place(line, .05), .06, GILT if y0 > high * .5 else PALE, 'gold' if y0 > high * .5 else 'stone', 5)


def ornaments(b: Build) -> None:
    """A band of small arches under the round window, a star on both sides of the arch, and three small lights in the point of the gable."""
    z, n = FRONT, 14
    for i in range(n):
        c, t = -4.9 + .7 * (i + .5), np.linspace(0, 1, 9)
        x, up = c + (t - .5) * .7, .26 * (1 - np.abs(2 * t - 1) ** 2.2)
        low, high = np.stack([x, 12.30 + up], -1), np.stack([x, np.full(9, 12.68)], -1)
        b.sheet(np.stack([standing(low, z + .30), standing(high, z + .30)], 1), PALE, look=LOOK)
        b.sheet(np.stack([standing(low, z), standing(low, z + .30)], 1), DEEP, look=(0, 0, 40))
    x = np.linspace(-4.9, 4.9, 15)
    for (y0, d0), (y1, d1), color, kind in (((12.68, .30), (12.68, .44), PALE, 'stone'), ((12.68, .44), (12.80, .44), GILT, 'gold'), ((12.80, .44), (12.98, 0), PALE, 'stone')):
        b.sheet(np.stack([np.stack([x, np.full(15, y), np.full(15, z + d)], -1) for y, d in ((y0, d0), (y1, d1))], 1), color, kind, look=(0, 12.7 + (y1 - y0) * 200, 60))
    for side in (-1, 1):
        a, cx, cy = np.linspace(0, math.tau, 29), side * 3.85, 11.05
        b.rod(np.stack([cx + .62 * np.sin(a), cy + .62 * np.cos(a), np.full(29, z + .04)], -1), .06, around=6)
        ray, k = .48 * (.34 + .66 * np.abs(np.cos(a * 2)) ** 5), np.linspace(0, 1, 3)[:, None]
        b.sheet(np.stack([cx + k * ray * np.sin(a), cy + k * ray * np.cos(a), z + .02 + .13 * (1 - k) + 0 * a], -1), GILT, 'gold', look=LOOK)
    for cx, cy, r in ((0, 19.9, .42), (-.80, 18.75, .30), (.80, 18.75, .30)):
        a = np.linspace(0, math.tau, 29)
        k = np.array([0, 1])[:, None]
        b.sheet(np.stack([cx + k * r * np.sin(a), cy + k * r * np.cos(a), np.full((2, 29), z + .03)], -1), hx('#ffcf80'), 'light', look=LOOK)
        b.rod(np.stack([cx + r * np.sin(a), cy + r * np.cos(a), np.full(29, z + .05)], -1), .07, around=6)


def side_walls(b: Build) -> None:
    for side in (-1, 1):
        x, y = np.meshgrid(np.linspace(5.4, 24, 12) * side, np.linspace(GROUND, 15, 10), indexing='ij')
        b.sheet(np.stack([x, y, np.full(x.shape, FRONT - 1.2)], -1), OLD, 'blocks', look=LOOK)
        b.rod(np.array([[side * 5.2, 15.1, FRONT - 1.1], [side * 24, 15.1, FRONT - 1.1]]), .20, PALE, 'stone', 8)
        b.rod(np.array([[side * 5.2, 15.5, FRONT - 1.1], [side * 24, 15.5, FRONT - 1.1]]), .07)
        for i in range(3):
            c = side * (14.0 + 3.4 * i)
            line = np.array(arch(1.5, 4.6, 0, 8)) + [c, 5.2]
            half = len(line) // 2
            b.sheet(np.stack([standing(line[:half + 1], FRONT - 1.17), standing(line[half:][::-1], FRONT - 1.17)], 1), hx('#ffc873') * .8, 'light', look=LOOK)
            b.rod(standing(line, FRONT - 1.12), .09, PALE, 'stone', 6)


def dome(b: Build) -> None:
    """The hall itself, far behind the gable: night windows below, ribs of gold, and a lantern on top."""
    b.cut([(17.8, 14), (17.8, 25.5), (18.6, 25.9), (18.6, 26.5), (18.1, 26.7)], (0, 0, 0), OLD, 'stone', 24, rows=2)
    curve = [(17.8 * math.cos(q), 26.7 + 13.5 * math.sin(q)) for q in np.linspace(0, 1.36, 14)]
    b.turned(curve, (0, 0, 0), ROOF, 'stone', 48)
    for i in range(24):
        a = math.tau * (i + .5) / 24
        if math.cos(a) > -.1:
            b.rod(np.array([[r * 1.004 * math.sin(a), y + .06, r * 1.004 * math.cos(a)] for r, y in curve]), .13, around=5)
    b.turned([(4.2, 39.6), (4.2, 40.6), (3.3, 40.8), (3.3, 44), (3.9, 44.2), (3.9, 44.8), (2.0, 47), (.1, 51)], (0, 0, 0), OLD, 'stone', 12)
    b.turned([(0, 50.6), (.32, 51), (0, 51.4), (.06, 53)], (0, 0, 0), GILT, 'gold', 8)
    for i in range(12):
        a = math.tau * i / 12
        x, y = np.meshgrid([-.5, .5], [41.2, 43.6], indexing='ij')
        b.sheet(np.stack([x * math.cos(a) + 3.24 * math.sin(a), y, 3.24 * math.cos(a) - x * math.sin(a)], -1), hx('#ffd890'), 'light', look=(80 * math.sin(a), 42, 80 * math.cos(a)))


def stairs(b: Build) -> None:
    high = -GROUND / STAIRS
    for i in range(STAIRS):
        reach, wide = i * TREAD, 4.4 + i * .30
        q = np.linspace(-1, 1, 25)
        edge = lambda r, w: np.stack([q * w, FRONT + .2 + (1.9 + r) * (1 - np.abs(q) ** 5)], -1)
        top, inner, outer = -high * i, edge(reach - TREAD if i else -2.0, wide - .30 if i else wide), edge(reach, wide)
        b.sheet(np.stack([np.stack([p[:, 0], np.full(25, top), p[:, 1]], -1) for p in (inner, outer)], 1), PALE, 'paving', look=(0, 90, 20))
        b.sheet(np.stack([np.stack([outer[:, 0], np.full(25, y), outer[:, 1]], -1) for y in (top, top - high)], 1), INDIGO, 'stone', look=LOOK)


def bowls(b: Build) -> None:
    for x, z in BOWLS:
        profile = [(.42, 0), (.42, .12), (.20, .25), (.13, .5), (.13, 1.15), (.22, 1.3), (.55, 1.5), (.66, 1.72), (.60, 1.74), (.40, 1.6), (0, 1.56)]
        b.turned([(r * 1.25, y * 1.25) for r, y in profile], (x, GROUND, z), IRON, 'iron', 18)
        for y, r in ((1.72, .67), (1.15, .17), (.5, .17), (.12, .45)):
            a = np.linspace(0, math.tau, 21)[:-1]
            b.rod(np.stack([x + 1.25 * r * np.sin(a), np.full(20, GROUND + 1.25 * y), z + 1.25 * r * np.cos(a)], -1), .045, around=5, closed=True)


def guards(b: Build) -> None:
    one = guardian()
    for side in (-1, 1):
        b.put(one, turned_by(-side * .10, (side * GUARDS[0], GROUND, GUARDS[1]), 1.0))


# An ivy leaf from its stem around: how far across, how far down, and which way its half is folded
IVY = np.array([(0, -.2, 0), (.78, .12, .7), (.36, .52, .4), (0, 1.3, 0), (-.36, .52, -.4), (-.78, .12, -.7)])


def ivy(b: Build) -> None:
    """Leaves climb up both sides of the portal and hang over its arch."""
    rng, edge = np.random.default_rng(21), opening(1.30, 60)[1:-1]
    for side, count, top in ((-1, 1150, .86), (1, 730, .42)):
        half = edge[:61] if side < 0 else edge[::-1][:61]
        t = rng.random(count) ** 1.35 * top * 59
        q = np.stack([np.interp(t, range(len(half)), half[:, k]) for k in (0, 1)], -1)
        low = t < 1
        q[low, 1] = rng.random(low.sum()) * half[0, 1]
        spread = (.10 + .55 * np.sin(t * .9 + side) ** 2) * (1.15 - t / 60)
        at = np.stack([q[:, 0] + side * np.abs(rng.normal(0, 1, count)) * spread - side * .12, q[:, 1] - np.abs(rng.normal(0, .16, count)), FRONT + .06 + .18 * rng.random(count)], -1)
        up = unit(np.stack([rng.normal(0, .5, count), -np.ones(count), np.full(count, .4)], -1))
        out = np.stack([rng.normal(0, .5, count), rng.normal(.25, .35, count), np.ones(count)], -1)
        across, size = unit(np.cross(up, out)), rng.uniform(.08, .17, count)[:, None]
        tone = np.array([hx(c) for c in ('#1d4f2c', '#3a6f36', '#1f4a4a', '#5f7f2f')])[rng.integers(0, 4, count)] * rng.uniform(.6, 1.3, count)[:, None]
        wide, down, fold = IVY[:, :1], IVY[:, 1:2], IVY[:, 2:]
        v = (at[:, None] + (across[:, None] * wide + up[:, None] * down) * size[:, None]).reshape(-1, 3)
        looks = unit((unit(out)[:, None] + across[:, None] * fold).reshape(-1, 3))
        base, points = np.arange(count)[:, None] * len(IVY), len(IVY)
        b._keep(v, looks, np.repeat(tone, points, 0), np.vstack([base + [0, k, k + 1] for k in range(1, points - 1)]), 'leaf', np.zeros((len(v), 2)))


def ground() -> Build:
    b = Build((0, 90, 30))
    x, z = np.meshgrid(np.linspace(-45, 45, 91), np.linspace(FRONT - 1.4, 74, 61), indexing='ij')
    return b.sheet(np.stack([x, np.full(x.shape, GROUND), z], -1), INDIGO, 'paving')


def outside() -> Build:
    b = Build(LOOK)
    for part in (portal, front, ornaments, side_walls, dome, stairs, bowls, guards, ivy):
        part(b)
    for side in (-1, 1):
        tower(b, side * 5.55, FRONT + .1, .80, 17.5, 6.5, 0)
        tower(b, side * 9.6, FRONT - .6, 2.7, 27.0, 13.0, 2 + side)
    return b


# The boss that holds a ring, from its rim to its tip: how wide, how far out
BOSS = np.array([(.24, 0), (.24, .030), (.205, .046), (.185, .030), (.15, .036), (.105, .092), (.055, .128), (0, .138)])


def leaf(side: int) -> Build:
    """Half a door. Its hinge is the origin; closed, it reaches towards the middle. The second coordinates are the place in the picture of both."""
    b, thick = Build((0, 5, 90)), .10
    u, v = np.meshgrid(np.linspace(0, DOOR_WIDE / 2 - .004, 9), np.linspace(0, 1, 33), indexing='ij')
    x = side * (DOOR_WIDE / 2 - u)
    y = v * (DOOR_SPRING + np.sqrt(np.clip(DOOR_WIDE ** 2 - (np.abs(x) + DOOR_WIDE / 2) ** 2, 0, None)) - .01)
    uv = np.stack([x / DOOR_WIDE + .5, y / DOOR_TALL], -1)
    for z in (thick, -thick):
        b.sheet(np.stack([-side * u, y, np.full(u.shape, z)], -1), np.ones(3), 'stone', uv=uv, look=(0, 5, 90 * np.sign(z)))
    for k in (0, -1):
        b.sheet(np.stack([np.stack([-side * u[k], y[k], np.full(33, z)], -1) for z in (thick, -thick)], 1), GILT, 'gold', look=(side * (50 if k == 0 else -50), 5, 0))
    for z in (1, -1):                                                              # a ring to pull, on both faces
        at, a = np.array([-side * (DOOR_WIDE / 2 - .42), 1.95, z * (thick + .05)]), np.linspace(0, math.tau, 33)[:-1]
        q = np.linspace(0, math.tau, 25)
        wide, far = (np.repeat(BOSS[::-1, k:k + 1], len(q), 1) for k in (0, 1))
        b.sheet(at + np.stack([wide * np.sin(q), wide * np.cos(q), z * far], -1), GILT, 'gold', look=(0, 2, 90 * z))
        b.rod(at + np.stack([.27 * np.sin(a), -.24 + .27 * np.cos(a), z * (.14 - .05 * np.cos(a))], -1), .036, around=8, closed=True)
    return b
