"""Pictures that show no world: the night windows of the upper floor, the rose over the doors, the painted vault, and the carved bronze doors."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

import glass
from plan import DOOR_SPRING, DOOR_TALL, DOOR_WIDE

HERE = Path(__file__).parent
SCALE = 140                                           # points per metre on the doors
# left and right leaf from the top, and where the subject stands in its picture (share of the height)
PANELS = (('castle', .52), ('hoard', .56), ('dive', .42), ('larder', .50), ('magpie', .50), ('star', .52), ('duel', .44), ('angel', .36))
FOOT, GAP, SIDE, SEAM = .30, .15, .27, .15
GOLD = np.array([1.0, .78, .38])


def rays(r: np.ndarray, a: np.ndarray, count: int, reach: float, wide: float) -> np.ndarray:
    """A star with pointed rays; 1 in the middle of a ray, 0 at its edge."""
    step = 2 * np.pi / count
    off = np.abs((a + step / 2) % step - step / 2)
    return np.clip(1 - off * r / np.clip((reach - r) * wide, 1e-4, None), 0, 1) * (r < reach)


def ridge(d: np.ndarray, wide: float) -> np.ndarray:
    """A rounded bar along the line where d is 0."""
    return np.sqrt(np.clip(1 - (d / wide) ** 2, 0, 1))


def night_window() -> np.ndarray:
    """Moonlit glass: a great star in the arch, lozenges below, and a gold border."""
    w, h, rng = glass.W, glass.H, np.random.default_rng(5)
    y, x = np.mgrid[0:h, 0:w] + .5
    a, b = (x + y * .6) / 62, (x - y * .6) / 62
    tone = rng.uniform(.55, 1.3, (64, 64))[np.floor(a).astype(int) % 64, np.floor(b).astype(int) % 64]
    color = np.array([.13, .23, .60]) * tone[..., None] * (1.35 - .6 * y / h)[..., None]
    lead = np.maximum(np.abs(a - np.round(a)) < .035, np.abs(b - np.round(b)) < .035)
    r, t = np.hypot(x - w / 2, y - 372), np.arctan2(x - w / 2, 372 - y)
    long_, short = rays(r, t, 6, 212, .30), rays(r, t + np.pi / 6, 6, 150, .32)
    for disc, tint in ((r < 222, (.10, .15, .44)), (short > 0, (.42, .62, 1.0)), (long_ > 0, (1.0, .76, .32)), (r < 40, (1.0, .92, .66))):
        color = np.where(disc[..., None], np.array(tint) * (.8 + .4 * tone[..., None]), color)
    inside = r < 222
    lead = np.where(inside, (np.abs(r - 40) < 2.5) | ((long_ > 0) & (long_ < .10)) | ((short > 0) & (short < .10) & (long_ == 0)), lead) | (np.abs(r - 222) < 4)
    for k in range(4):                                                          # moons, from new to full, down the middle
        q, cy = np.hypot(x - w / 2, y - (690 + 116 * k)), 690 + 116 * k
        dark = np.hypot(x - w / 2 + 16 + 16 * k, y - cy) < 36
        color = np.where((q < 40)[..., None], np.where(dark[..., None], np.array([.16, .22, .55]), np.array([1.0, .86, .55])), color)
        lead = np.where(q < 40, False, lead) | (np.abs(q - 40) < 2.6)
    shape = glass.inside()
    deep, jewel, _ = glass.border(shape)
    band = deep < 26
    color = np.where(band[..., None], np.array([(.10, .20, .62), glass.GOLD])[jewel % 2] * .9, color)
    lead = np.where(band, glass.edges(jewel, 1.4) > .5, lead) | (np.abs(deep - 26) < 3)
    return np.clip(color, 0, 1) * (1 - .93 * lead[..., None]) * shape[..., None]


def rose() -> np.ndarray:
    """The round window over the doors: twelve petals, and twelve small rounds between them."""
    n = 960
    y, x = (np.mgrid[0:n, 0:n] + .5) / n * 2 - 1
    r, a, step = np.hypot(x, y), np.arctan2(x, -y), 2 * np.pi / 12
    part, off = np.floor((a + step / 2) / step).astype(int) % 12, np.abs((a + step / 2) % step - step / 2)
    tones = np.array([[.95, .72, .30], [.90, .30, .22], [.20, .62, .75], [.95, .55, .25], [.62, .28, .75], [.30, .42, .95]])
    color = tones[part % 6] * (.55 + .6 * np.random.default_rng(3).random((12, 6))[part, np.clip((r * 6).astype(int), 0, 5)])[..., None]
    petal, between = np.hypot((r - .56) / .30, off * r / .125) < 1, np.hypot(r * np.cos(step / 2 - off) - .84, r * np.sin(step / 2 - off)) < .095
    color = np.where(petal[..., None], color * 1.25, np.where((r < .20)[..., None], tones[0] * 1.2, np.where(between[..., None], tones[5] * 1.2, color * .42)))
    lines = (np.abs(np.hypot((r - .56) / .30, off * r / .125) - 1) * .12, np.abs(r - .20), np.abs(r - .96), np.abs(np.hypot(r * np.cos(step / 2 - off) - .84, r * np.sin(step / 2 - off)) - .095))
    return np.clip(color, 0, 1) * np.clip(np.minimum.reduce(lines) / .012 - .6, 0, 1)[..., None] * (r < .98)[..., None]


def vault() -> np.ndarray:
    """One bay of the painted vault, the crown at the top: gold stars on deep blue, joined to constellations, that grow dense towards the crown."""
    w, h, rng = 448, 963, np.random.default_rng(11)
    y, x = np.mgrid[0:h, 0:w]
    paint = np.array([.040, .060, .25]) * (1.45 - .7 * (y / h))[..., None] + ndimage.gaussian_filter(rng.standard_normal((h, w)), 26)[..., None] * np.array([.5, .3, 1.3])
    light = np.zeros((h, w))
    for _ in range(260):
        light = np.maximum(light, rng.uniform(.3, .9) * np.clip(rng.uniform(1.3, 2.8) - np.hypot(x - rng.uniform(0, w), y - rng.uniform(0, h) ** 1.12 / h ** .12), 0, 1))
    places = np.stack([rng.uniform(60, w - 60, 14), np.sort(rng.uniform(50, h - 50, 14))], -1)
    for i, (px, py) in enumerate(places):
        r, a, size = np.hypot(x - px, y - py), np.arctan2(x - px, y - py), rng.uniform(16, 30)
        light = np.maximum(light, np.clip((size * (.30 + .70 * np.abs(np.cos(a * 2)) ** 7) - r) / 1.5, 0, 1))
        if i:
            q, d = places[i - 1], places[i] - places[i - 1]
            t = np.clip(((x - q[0]) * d[0] + (y - q[1]) * d[1]) / (d @ d), 0, 1)
            light = np.maximum(light, .6 * np.clip(1.7 - np.hypot(x - q[0] - t * d[0], y - q[1] - t * d[1]), 0, 1))
    side = np.minimum(x, w - 1 - x)
    light = np.maximum(light, (np.abs(side - 20) < 2.4) * .8)
    light = np.maximum(light, (side < 14) * np.clip(1 - np.hypot(side - 7, (y % 30) - 15) / 5, 0, 1))
    return np.clip(paint, 0, 1) * (1 - light[..., None]) + GOLD * light[..., None]


# ── the doors ────────────────────────────────────────────────────────────────
def carved(name: str, middle: float, w: int, h: int) -> np.ndarray:
    """A picture as a relief: outlines stand out, and what is bright comes forward."""
    m = Image.open(HERE / 'worlds' / f'{name}.jpg').convert('L')
    high = m.width * h / w
    top = min(max(0, middle * m.height - high / 2), m.height - high)
    a = ndimage.gaussian_filter(np.asarray(m.resize((w, h), Image.LANCZOS, box=(0, top, m.width, top + high)), dtype=float) / 255, 1.3)
    near = ndimage.gaussian_filter(a, 16)
    spread = np.sqrt(ndimage.gaussian_filter((a - near) ** 2, 22)) + .035
    form = ndimage.gaussian_filter(a, 6)
    return np.clip(.40 + .23 * np.tanh((a - near) / spread) + .45 * (form - form.mean()), 0, 1)


def panels(height: np.ndarray, x: np.ndarray, z: np.ndarray) -> np.ndarray:
    """Eight reliefs, one for every world, each in a frame with studs."""
    row = (DOOR_SPRING - .05 - FOOT) / 4
    pw, ph = round((DOOR_WIDE / 2 - SIDE - SEAM) * SCALE), round((row - GAP) * SCALE)
    for i, (name, middle) in enumerate(PANELS):
        left = SIDE if i % 2 == 0 else DOOR_WIDE / 2 + SEAM
        px, py = round(left * SCALE), round((DOOR_TALL - DOOR_SPRING + .05 + (i // 2) * row + GAP / 2) * SCALE)
        cx, cz = left + pw / SCALE / 2 - DOOR_WIDE / 2, DOOR_TALL - (py + ph / 2) / SCALE
        height[py:py + ph, px:px + pw] = carved(name, middle, pw, ph) * .62
        height = np.maximum(height, .72 * ridge(np.maximum(np.abs(x - cx) - pw / SCALE / 2, np.abs(z - cz) - ph / SCALE / 2), .045))
        for sx in (-1, 1):
            for sz in (-1, 1):
                height = np.maximum(height, .95 * ridge(np.hypot(x - cx - sx * (pw / SCALE / 2 + .075), z - cz - sz * (ph / SCALE / 2 + .075)), .055))
    return height


def door_height() -> np.ndarray:
    """How far every point of both leaves stands out, 0 to 1 (one is ten centimetres)."""
    w, h = round(DOOR_WIDE * SCALE), round(DOOR_TALL * SCALE)
    y, x = np.mgrid[0:h, 0:w] / SCALE
    x, z = x - DOOR_WIDE / 2, DOOR_TALL - y
    arc = DOOR_WIDE - np.hypot(np.abs(x) + DOOR_WIDE / 2, np.maximum(z - DOOR_SPRING, 0))
    edge = np.where(z > DOOR_SPRING, arc, DOOR_WIDE / 2 - np.abs(x))
    height = panels(np.full((h, w), .10), x, z)
    r, a, top = np.hypot(x, z - DOOR_SPRING - 1.25), np.arctan2(x, z - DOOR_SPRING - 1.25), z > DOOR_SPRING + .02       # a great star over both leaves
    height = np.where(top, np.maximum(height, .85 * rays(r, a, 12, 1.55, .20) * (r > .34)), height)
    for at, wide in ((.34, .06), (.44, .03), (1.10, .035), (1.62, .05)):
        height = np.where(top, np.maximum(height, .8 * ridge(r - at, wide)), height)
    height = np.where(top & (r < .30), .3 + .6 * ridge(r, .31), height)
    for at, wide in ((.055, .055), (.17, .03)):
        height = np.maximum(np.maximum(height, .9 * ridge(edge - at, wide)), .9 * ridge(np.abs(x) - at, wide))
    return np.maximum(height, .7 * ridge((z % .16) - .08, .05) * ridge(edge - .112, .035))


def doors() -> tuple[np.ndarray, np.ndarray]:
    """Colour, and which way every point looks: sideways in the left half of the second picture, up and down in the right half."""
    height = door_height()
    worn = np.clip((height - ndimage.gaussian_filter(height, 7)) * 3.2 + height * .75, 0, 1)[..., None]
    cloud = ndimage.gaussian_filter(np.random.default_rng(2).standard_normal(height.shape), 26)[..., None] * 24
    green, bronze, gold = np.array([.10, .20, .22]), np.array([.34, .19, .10]), np.array([.98, .72, .30])
    color = green * (1 - np.clip(worn * 2.2, 0, 1)) + bronze * np.clip(worn * 2.2, 0, 1)
    color = color * (1 - np.clip(worn * 1.7 - .55, 0, 1)) + gold * np.clip(worn * 1.7 - .55, 0, 1)
    smooth = np.asarray(Image.fromarray(ndimage.gaussian_filter(height, 1.2).astype(np.float32)).resize((640, 1504), Image.LANCZOS), dtype=float)
    down, right = np.gradient(smooth * .10 * 640 / DOOR_WIDE)                   # metres of height per metre along the door
    way = np.stack([-right, down, np.ones_like(right)], -1) / np.sqrt(right ** 2 + down ** 2 + 1)[..., None]
    return np.clip(color * (1 + .22 * cloud), 0, 1), np.hstack([way[..., 0], way[..., 1]]) * .5 + .5
