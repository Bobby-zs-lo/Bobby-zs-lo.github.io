"""Lantern rocks: every rock is put together from many small panels of silk, each with its own light, as the builders of festival lanterns do it."""
from __future__ import annotations

import math

import numpy as np
from geo import hx, mix, noise2
from silk import Paint, Silk, away, dye, line3, oval, pillow, rich, signed_area

PEAKS = {'dawn': ('#3a1c9a', '#e8306e', '#ffa050', '#5a1070'), 'fire': ('#c02a86', '#ff6a3a', '#ffc050', '#8a1660'), 'leaf': ('#0a5a86', '#18b088', '#b8f07a', '#083a5a'), 'sea': ('#3a2cb0', '#1a9ad0', '#8affd8', '#1c1870'), 'plum': ('#4a1c9a', '#c03ac8', '#ffa0c0', '#2c1070')}
TALL = .52                                  # panels are about twice as high as wide
DEEP = .34                                  # brightness of the wire in a rock, compared with the colour of its rim


def _clipped(poly: np.ndarray, at: np.ndarray, way: np.ndarray) -> np.ndarray:
    """The part of a polygon behind a line through `at`, seen along `way`."""
    d, out = (poly - at) @ way, []
    for i in range(len(poly)):
        k = (i + 1) % len(poly)
        if d[i] <= 0:
            out.append(poly[i])
        if (d[i] < 0) != (d[k] < 0) and abs(d[i] - d[k]) > 1e-12:
            out.append(poly[i] + (poly[k] - poly[i]) * d[i] / (d[i] - d[k]))
    return np.array(out).reshape(-1, 2)


def _tidy(poly: np.ndarray, least: float) -> np.ndarray:
    """Without edges that are too short to see."""
    keep = [p for i, p in enumerate(poly) if np.hypot(*(p - poly[i - 1])) > least]
    return np.array(keep).reshape(-1, 2)


def panels(line: np.ndarray, size: float, rng: np.random.Generator) -> list[np.ndarray]:
    """Cuts an outline into panels, small ones at the top and larger ones further down."""
    squeeze = np.array([1, TALL])
    lo, hi = line.min(0), line.max(0)
    seeds, y, row = [], hi[1] - size * .7, 0
    while y > lo[1]:
        grown = size * (1 + .55 * (hi[1] - y) / (hi[1] - lo[1]))
        for x in np.arange(lo[0] + grown * (.25 + .5 * (row % 2)), hi[0], grown):
            seeds.append((x + rng.uniform(-.30, .30) * grown, y + rng.uniform(-.45, .45) * grown / TALL))
        y -= grown / TALL * .92
        row += 1
    s, whole, out = np.array(seeds) * squeeze, line * squeeze, []
    for i, a in enumerate(s):
        poly = whole
        for k in np.argsort(np.hypot(*(s - a).T))[1:14]:
            poly = _clipped(poly, (a + s[k]) / 2, s[k] - a)
            if len(poly) < 3:
                break
        poly = _tidy(poly / squeeze, size * .10) if len(poly) >= 3 else poly
        if len(poly) >= 3 and abs(signed_area(poly)) > .05 * size * size:
            out.append(poly)
    return out


def _panel_paint(tones: list[np.ndarray], rim: np.ndarray, at: float, light: float, span: tuple[float, float], seed: int) -> Paint:
    """One panel: a little lighter at its upper end, a warm spot where its bulb sits, and a deep edge."""
    low, mid, top = tones

    def tone(k: np.ndarray) -> np.ndarray:
        k = np.clip(k, 0, 1)[:, None]
        return np.where(k < .5, mix(low, mid, k * 2), mix(mid, top, k * 2 - 1))

    def paint(x: np.ndarray, y: np.ndarray, t: np.ndarray) -> np.ndarray:
        q = np.clip((y - span[0]) / (span[1] - span[0]), 0, 1)
        c = tone(at + .20 * (q - .4)) * (light * (.84 + .30 * q))[:, None]
        c = mix(mix(rim, c, .45) * .72, c, np.clip(t * 1.6, 0, 1)[:, None])
        spot = noise2(x * .7 + seed, y * .5 + 3 * seed, seed)
        return rich(mix(c, np.array([1, .95, .80]), (.26 * np.clip(t - .3, 0, 1) * (.25 + spot) * light)[:, None]))
    return paint


def crag(out: Silk, points: list, name: str, puff: float = .7, z: float = 0.0, seed: int = 0, size: float = 1.35) -> Silk:
    """One rock. Points are its corners. Its colour runs through three tones from foot to top."""
    line, rng, o = np.array([p[:2] for p in points], float), np.random.default_rng(seed + 100), Silk()
    *three, last = (hx(c) for c in PEAKS[name])
    lo, hi = line[:, 1].min(), line[:, 1].max()
    o.ink, o.code = last * DEEP, 0.0
    for i, poly in enumerate(panels(line, size, rng)):
        one, middle = Silk(), poly.mean(0)
        one.ink, one.code = o.ink, 0.0
        share = (middle[1] - lo) / (hi - lo)
        pillow(one, [(*p, 1) for p in poly], _panel_paint(three, last, share + rng.uniform(-.09, .09), rng.uniform(.84, 1.14), (poly[:, 1].min(), poly[:, 1].max()), seed + i), .13, 0, wires=.013, soft=.42, grain=.9 * size)
        lean = rng.uniform(-.24, .24, 2)
        for v in one.v:
            v[:, 2] += (v[:, :2] - middle) @ (lean * [1, TALL])
        o.put(one)
    for v in o.v:                                                                            # the whole rock is round
        t = np.clip(away(v[:, :2], line) / (puff * 2.2), 0, 1)
        v[:, 2] += puff * np.sqrt(np.clip(1 - (1 - t) ** 2, 0, 1))
    return out.put(o, (0, 0, z))


def mountain(w: float, h: float, tone: str, second: str, seed: int) -> Silk:
    """A leaning group of tall rocks, foot at 0."""
    o, rng = Silk(), np.random.default_rng(seed)
    for i, (x, k, s) in enumerate(((-.52, .62, .46), (.55, .70, .44), (.02, 1.0, .52), (-.26, .44, .40), (.34, .36, .38))):
        a, b = x * w, s * w
        q, lean = k * h * rng.uniform(.94, 1.05), rng.uniform(-.10, .10) * w
        crag(o, [(a - b, 0), (a - b * .92, q * .45), (a - b * .62 + lean, q * .80), (a - b * .40 + lean, q * .93), (a - b * .06 + lean, q), (a + b * .34 + lean, q * .93), (a + b * .66 + lean * .6, q * .74), (a + b * .84, q * .50), (a + b, 0)], second if i in (1, 3) else tone, .7, .55 * i, seed + i)
    return o


def ledge(w: float, h: float, tone: str, second: str, seed: int) -> Silk:
    """Rock with a flat top to stand on, a taller one behind it and two small ones in front. The top is at height h."""
    o = Silk()
    crag(o, [(-.2 * w, 0), (-.3 * w, h * .7), (.10 * w, h * 1.02), (.35 * w, h * 1.16), (.58 * w, h * 1.22), (.75 * w, h * 1.18), (1.05 * w, h * .8), (1.1 * w, 0)], second, .6, -1.2, seed)
    crag(o, [(-.95 * w, 0), (-1.0 * w, h * .55), (-.90 * w, h * .90), (-.74 * w, h), (-.2 * w, h * 1.004), (.62 * w, h), (.82 * w, h * .94), (.92 * w, h * .60), (.88 * w, 0)], tone, .45, 0, seed + 1, 1.5)
    for x, k, s in ((-.62, .62, .34), (.58, .54, .36)):
        a, b, q = x * w, s * w, k * h
        crag(o, [(a - b, 0), (a - b * .9, q * .6), (a - b * .55, q * .9), (a - b * .1, q), (a + b * .35, q * .93), (a + b * .8, q * .6), (a + b, 0)], second, .5, .75, seed + 2)
    return growth(o, w, h, seed)


GRASS, BLOOMS = ('#0a7a5a', '#2ac080', '#b0f080'), (('#ff5aa0', '#ffe0ee'), ('#ffa02a', '#fff0a0'), ('#8a6aff', '#e0d8ff'))


def growth(o: Silk, w: float, h: float, seed: int) -> Silk:
    """Grass, flowers and hanging vines along the edge of a ledge."""
    rng, one = np.random.default_rng(seed + 7), Silk()
    one.code = 0.0
    for x in np.linspace(-.72, .78, 9) * w + rng.uniform(-.12, .12, 9):
        y = h * (1.0 if x < .6 * w else .95) - .12
        for a in np.linspace(-.8, .8, 6) + rng.uniform(-.1, .1, 6):
            long = rng.uniform(.30, .62)
            line3(one, [(x, y), (x + .45 * long * math.sin(a), y + .6 * long), (x + long * math.sin(a), y + long * math.cos(a))], (.045, .034, .006), .62, GRASS[int(rng.integers(0, 3))], sub=2)
    for x in rng.uniform(-.72, .72, 7) * w:
        y, r, tone = h - rng.uniform(-.10, .30), rng.uniform(.10, .15), BLOOMS[int(rng.integers(0, 3))]
        pillow(one, [(x + r * (1.25 if k % 2 else .72) * math.cos(k * math.pi / 5), y + r * (1.25 if k % 2 else .72) * math.sin(k * math.pi / 5)) for k in range(10)], dye(*tone, (0, 1), (y - r, y + r)), .06, .70, wires=.008, sub=2)
        pillow(one, oval(x, y, r * .34, r * .34, 0, 6), dye('#ffb42a', '#fff4b0'), .04, .77, wires=0, sub=2)
    for x in np.array([-.86, -.30, .30, .80]) * w:                                          # vines
        y, long = h * (.96 if abs(x) > .7 * w else 1.0) - .05, rng.uniform(1.6, 3.4)
        path = [(x + .16 * math.sin(k * 1.9 + seed), y - long * k / 5) for k in range(6)]
        line3(one, path, .016, .66, '#0a5a4a', sub=2)
        for k, (a, b) in enumerate(path[1:]):
            for side in (-1, 1):
                pillow(one, oval(a + .13 * side, b + .05 * side, .15, .075, .5 * side, 6), dye(GRASS[k % 2], GRASS[2], (side, 0), (a, a + .3)), .04, .70, wires=.007, sub=2)
    return o.put(one)
