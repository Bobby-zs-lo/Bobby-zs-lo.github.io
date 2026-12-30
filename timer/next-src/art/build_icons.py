"""Photographs the finished castle for the app icons.

usage (dev server running): python art/build_icons.py http://localhost:5173/harness.html
"""
import io
import pathlib
import sys

from PIL import Image
from playwright.sync_api import sync_playwright

PUBLIC = pathlib.Path(__file__).parent.parent / 'public'
SIZE = 900
MOMENT = {'progress': 1, 'finaleMs': 35_540, 'ambientMs': 0, 'phase': 'finale', 'calm': True}     # the crane has left and no firework is open
DAYLIGHT = .3                           # the light of this part of the timer
CLOSE = (.20, .155, .80, .755)          # left, top, right, bottom of the picture
WIDE = (.09, .06, .91, .88)             # phones cut the edges off this one


def cut(picture: Image.Image, box: tuple[float, float, float, float], size: int) -> Image.Image:
    left, top, right, bottom = (round(v * picture.width) for v in box)
    out = Image.new('RGB', (right - left, bottom - top), picture.getpixel((5, 5)))
    out.paste(picture, (-left, -top))
    return out.resize((size, size), Image.LANCZOS).quantize(256, dither=Image.Dither.FLOYDSTEINBERG)


def main() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(channel='chromium', args=['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'])
        page = browser.new_page(viewport={'width': SIZE, 'height': SIZE}, device_scale_factor=2)
        page.goto(sys.argv[1]); page.wait_for_function('window.ready')
        page.evaluate('([light, state]) => { window.holdLight(light); window.show(state); }', [DAYLIGHT, MOMENT])
        picture = Image.open(io.BytesIO(page.screenshot())).convert('RGB')
        browser.close()
    for size in (180, 192, 512):
        cut(picture, CLOSE, size).save(PUBLIC / f'icon-{size}.png', optimize=True)
    cut(picture, WIDE, 512).save(PUBLIC / 'icon-maskable.png', optimize=True)


if __name__ == '__main__':
    main()
