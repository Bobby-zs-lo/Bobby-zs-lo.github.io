"""Paints every picture of the hall into public/ and writes the outlines of all panes for build_hall.py.

python art/hall/pictures.py <file for the outlines>.npz        (numpy, Pillow, SciPy and OpenCV)"""
from __future__ import annotations

import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
import glass                                          # noqa: E402
import paint                                          # noqa: E402
from plan import ROSE_TILE, TILE, TILES, UPPER_TILE, VAULT_TILE, WORLDS       # noqa: E402

PUBLIC = Path(__file__).parents[2] / 'public'
SMALL = 96, 206                                       # a window in the row at the bottom of the menu


def as_image(a: np.ndarray) -> Image.Image:
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


def all_windows(made: list[glass.Window]) -> Image.Image:
    sheet = Image.new('RGB', (TILE[0] * TILES[0], TILE[1] * TILES[1]))
    tiles = {**dict(enumerate(w.picture for w in made)), UPPER_TILE: paint.night_window(), ROSE_TILE: paint.rose(), VAULT_TILE: paint.vault()}
    for k, picture in tiles.items():
        sheet.paste(as_image(picture).resize(TILE, Image.LANCZOS), (k % TILES[0] * TILE[0], k // TILES[0] * TILE[1]))
    return sheet


def small_windows(made: list[glass.Window]) -> Image.Image:
    """A strip for the page, see-through around the windows."""
    strip, shape = Image.new('RGBA', (SMALL[0] * len(made), SMALL[1])), as_image(glass.inside().astype(float)).resize(SMALL, Image.LANCZOS)
    for k, w in enumerate(made):
        one = as_image(np.clip(w.picture * 1.15 + 0.02, 0, 1)).resize(SMALL, Image.LANCZOS)
        one.putalpha(shape)
        strip.paste(one, (k * SMALL[0], 0))
    return strip


def main(outlines: Path) -> None:
    with Pool(4) as pool:
        made = pool.map(glass.window, WORLDS)
        polygons = pool.map(glass.outlines, [w.label for w in made])
    all_windows(made).save(PUBLIC / 'hall-glass.webp', quality=82, method=6)
    small_windows(made).save(PUBLIC / 'hall-windows.webp', quality=84, method=6)
    color, form = paint.doors()
    as_image(color).resize((640, 1504), Image.LANCZOS).save(PUBLIC / 'hall-door.webp', quality=82, method=6)
    as_image(form).convert('L').save(PUBLIC / 'hall-door-form.webp', quality=88, method=6)
    flat = {name: (np.vstack(p), np.array([len(q) for q in p])) for name, p in zip(WORLDS, polygons)}
    np.savez_compressed(outlines, **{f'{n}-points': v for n, (v, _) in flat.items()}, **{f'{n}-sizes': s for n, (_, s) in flat.items()})


if __name__ == '__main__':
    main(Path(sys.argv[1]))
