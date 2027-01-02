"""Does the picture ever flash too often, from the first second of a timer to the end of its finale?

flashes.py asks this of every single spot, which suits a world with a quiet camera. Where the camera
flies, single spots change all the time without anything flashing, so this check asks what WCAG 2.3.1
asks: within any block of 341 x 256 points (10 degrees of sight)
  1. a quarter of the block may not turn brighter and darker together more than three times in one second;
  2. the same for deep red, which harms at a smaller change;
  3. the spots that change more than three times in one second may not fill a quarter of the block.
A block counts as turned only if CLEAR times as many of its spots went one way as the other; else things
only moved within it. The third rule has no such exception and is stricter than the guideline.
usage: python tests/e2e/flicker.py "http://localhost:5199/harness.html?world=duel" [format ...] [--minutes=5]
The opening and the hall take 21 seconds: "...?world=hall" --minutes=0.2. The hall and The Hour Rider (GLIDES) are judged only by
the guideline's own two rules: there the camera glides past fine masonry, or land and road rush by, so single spots change often
although nothing flashes. The third number is still shown.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import NamedTuple

from browser import FORMATS, browser

FRAMES_PER_SECOND = 30
MOST_FLASHES = 3
SHARE = 0.25
CLEAR = 1.5
FINALE_MS = 9_000
OVERLAP_MS = 1_000       # every part begins a second early, so that no second is cut in two
GLIDES = 'hall', 'rider'
PARTS = 3                # drawn at the same time
MEASURE = (Path(__file__).parent / 'flicker.js').read_text(encoding='utf-8')


class Part(NamedTuple):
    address: str
    format: str
    duration_ms: float
    start_ms: float
    end_ms: float


def measure(part: Part) -> dict[str, list[float]]:
    w, h = FORMATS[part.format]
    with browser() as b:
        page = b.new_page(viewport={'width': w, 'height': h})
        page.goto(part.address); page.wait_for_function('window.ready', timeout=30_000)
        return page.evaluate(MEASURE, {
            'fps': FRAMES_PER_SECOND, 'w': w, 'h': h, 'durationMs': part.duration_ms, 'from': part.start_ms, 'to': part.end_ms,
            'mostFlashes': MOST_FLASHES, 'share': SHARE, 'clear': CLEAR,
        })


def parts_of(address: str, name: str, duration_ms: float) -> list[Part]:
    long = (duration_ms + FINALE_MS) / PARTS
    return [Part(address, name, duration_ms, max(0.0, k * long - OVERLAP_MS), (k + 1) * long) for k in range(PARTS)]


def main() -> int:
    minutes = next((float(a.split('=')[1]) for a in sys.argv if a.startswith('--minutes=')), 5.0)
    names = [a for a in sys.argv[2:] if not a.startswith('--')] or list(FORMATS)
    good, most_often = True, 1.0 if any(f'world={name}' in sys.argv[1] for name in GLIDES) else SHARE
    with ProcessPoolExecutor(PARTS) as pool:
        for name in names:
            found = list(pool.map(measure, parts_of(sys.argv[1], name, minutes * 60_000)))
            general, red, often = (max((f[k] for f in found), key=lambda v: v[0]) for k in ('general', 'red', 'often'))
            fine = general[0] <= MOST_FLASHES and red[0] <= MOST_FLASHES and often[0] <= most_often
            print(f'{name:12} most flashes in one second: {general[0]} (at {general[1] / 1000:.1f} s), deep red: {red[0]} (at {red[1] / 1000:.1f} s), '
                  f'busiest block: {often[0] * 100:.1f}% changes too often (at {often[1] / 1000:.1f} s) {"" if fine else "TOO MUCH"}', flush=True)
            good = good and fine
    return 0 if good else 1


if __name__ == '__main__':
    sys.exit(main())
