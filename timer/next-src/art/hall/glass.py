"""Turns a picture of a world into a pointed window of stained glass, whose panes follow the edges of the picture."""
from __future__ import annotations

from pathlib import Path
from typing import NamedTuple

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage
from scipy.spatial import cKDTree

HERE = Path(__file__).parent
W, H = 560, 1204                             # points while painting; a window is 4.6 wide and 9.89 high
PANES, BORDER, SPRING = 520, 30, 560 * 0.866
GOLD = (0.93, 0.66, 0.20)


class Cut(NamedTuple):
    """Middle of the cut and how much of the picture is seen, the two colours of the border, and how deep the glass is."""
    x: float
    y: float
    seen: float
    first: tuple[float, float, float]
    second: tuple[float, float, float]
    depth: float


CUTS = {'castle': Cut(0.50, 0.53, 0.90, (0.10, 0.20, 0.62), (0.62, 0.14, 0.20), 1.0), 'hoard': Cut(0.47, 0.52, 0.90, (0.34, 0.12, 0.60), (0.70, 0.14, 0.42), 1.0),
        'dive': Cut(0.50, 0.52, 0.93, (0.05, 0.28, 0.66), (0.08, 0.56, 0.62), 0.85), 'larder': Cut(0.50, 0.58, 0.90, (0.62, 0.22, 0.08), (0.24, 0.42, 0.12), 1.1),
        'magpie': Cut(0.50, 0.52, 0.93, (0.42, 0.12, 0.60), (0.10, 0.52, 0.56), 1.1), 'star': Cut(0.50, 0.52, 0.93, (0.12, 0.14, 0.56), (0.48, 0.16, 0.58), 1.0),
        'duel': Cut(0.52, 0.50, 0.93, (0.50, 0.06, 0.12), (0.14, 0.10, 0.40), 0.85), 'angel': Cut(0.50, 0.45, 0.88, (0.10, 0.22, 0.66), (0.30, 0.62, 0.86), 1.9), 'rider': Cut(0.585, 0.50, 0.80, (0.44, 0.14, 0.60), (0.86, 0.34, 0.30), 1.0)}


def inside() -> np.ndarray:
    """True in the window: straight sides, and two arcs that meet in a point."""
    y, x = np.mgrid[0:H, 0:W] + 0.5
    return np.where(y < SPRING, (np.hypot(x, y - SPRING) < W) & (np.hypot(x - W, y - SPRING) < W), True)


def cut_out(name: str) -> np.ndarray:
    m, c = Image.open(HERE / 'worlds' / f'{name}.jpg'), CUTS[name]
    h = m.height * c.seen
    w = h * W / H
    left, top = min(max(0, c.x * m.width - w / 2), m.width - w), min(max(0, c.y * m.height - h / 2), m.height - h)
    return np.asarray(m.resize((W, H), Image.LANCZOS, box=(left, top, left + w, top + h)), dtype=float) / 255


def panes(rgb: np.ndarray, seed: int) -> np.ndarray:
    """Number of the pane at every point."""
    smooth = ndimage.gaussian_filter(rgb, (3, 3, 0))
    y, x = np.mgrid[0:H, 0:W]
    points = np.concatenate([np.stack([x, y], -1) / (W * H / PANES) ** 0.5, smooth * 5.5], -1).reshape(-1, 5)
    detail = ndimage.gaussian_filter(np.linalg.norm(rgb - ndimage.gaussian_filter(rgb, (9, 9, 0)), axis=-1), 14).ravel() + 0.035
    centres = points[np.random.default_rng(seed).choice(len(points), PANES, replace=False, p=detail / detail.sum())]
    for _ in range(7):
        label = cKDTree(centres).query(points, workers=1)[1]
        count = np.maximum(1, np.bincount(label, minlength=PANES))
        centres = np.stack([np.bincount(label, points[:, c], PANES) / count for c in range(5)], -1)
    return ndimage.median_filter(cKDTree(centres).query(points, workers=1)[1].reshape(H, W), 7)


def edges(label: np.ndarray, wide: float) -> np.ndarray:
    e = np.zeros(label.shape, bool)
    e[:-1] |= label[:-1] != label[1:]
    e[:, :-1] |= label[:, :-1] != label[:, 1:]
    return np.clip(wide + 0.5 - ndimage.distance_transform_edt(~e), 0, 1)


def border(shape: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Small jewels follow the frame: where they are, their numbers, and the place along the frame."""
    deep = ndimage.distance_transform_edt(np.pad(shape, 1))[1:-1, 1:-1]
    y, x = np.mgrid[0:H, 0:W]
    along = np.where(y > SPRING, H - y + 0.0, H - SPRING + W * np.arctan2(SPRING - y, np.abs(x - W / 2) + W / 2))
    along = np.where(y > H - BORDER, 5_000 + x, along)
    return deep, (along // 42).astype(int), along


class Window(NamedTuple):
    picture: np.ndarray                      # height x width x rgb, 0 to 1
    label: np.ndarray                        # number of the pane at every point; -1 outside, jewels of the border from 10 000


def window(name: str) -> Window:
    seed = list(CUTS).index(name) + 3
    rgb, shape, rng, c = cut_out(name), inside(), np.random.default_rng(seed), CUTS[name]
    label = panes(rgb, seed)
    index = np.arange(label.max() + 1)
    mean = np.nan_to_num(np.stack([ndimage.mean(rgb[..., k], label, index) for k in range(3)], -1)) * rng.uniform(0.86, 1.16, (len(index), 1))
    lit = 0.50 * mean[label] + 0.50 * ndimage.gaussian_filter(rgb, (1, 1, 0))
    grey = lit.mean(-1, keepdims=True)
    lit = np.clip(grey + (lit - grey) * 1.35, 0, 1) ** (0.92 * c.depth)
    deep, jewel, along = border(shape)
    band = deep < BORDER
    lit = np.where(band[..., None], np.array([c.first, c.second, c.first, GOLD])[jewel % 4] * (0.75 + 0.35 * np.sin(along / 42 * np.pi)[..., None] ** 2), lit)
    lead = np.maximum(edges(label, 1.3) * ~band, edges(jewel, 1.4) * band)
    lead = np.maximum(lead, np.clip(3.2 - np.abs(deep - BORDER), 0, 1))
    y = np.mgrid[0:H, 0:W][0]
    for k in range(1, 6):                                                       # iron bars hold a window of this size
        lead = np.maximum(lead, np.clip(2.6 - np.abs(y - H * k / 6), 0, 1) * ~band)
    ripple = 1 + 0.07 * ndimage.gaussian_filter(rng.standard_normal((H, W)), 5) * 9
    done = np.clip(lit * ripple[..., None], 0, 1) * (1 - 0.94 * lead[..., None]) * shape[..., None]
    side = np.arange(W)[None] >= W // 2
    return Window(done, np.where(~shape, -1, np.where(band, 10_000 + jewel * 2 + side, label)).astype(np.int32))


def outlines(label: np.ndarray, loose: float = 1.9) -> list[np.ndarray]:
    """Every pane as a polygon with few corners; x from -0.5 to 0.5, y from 0 at the foot to 1."""
    found = []
    for number in np.unique(label[label >= 0]):
        shapes, _ = cv2.findContours((label == number).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for s in shapes:
            if cv2.contourArea(s) < 24:
                continue
            p = cv2.approxPolyDP(s, loose, True)[:, 0].astype(float) + 0.5
            if len(p) >= 3:
                found.append(np.stack([p[:, 0] / W - 0.5, 1 - p[:, 1] / H], -1))
    return found
