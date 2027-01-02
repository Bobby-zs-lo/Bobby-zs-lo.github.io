"""Does anything in the picture jump, from the first second of a timer to the end of its finale?

Smooth movement changes every part of the picture by about as much as it did a picture before. When something appears,
vanishes or is somewhere else from one picture to the next, its part changes once, and much more than before and after.
So the whole timer is drawn at 60 pictures a second, and every block (15 fill the short side) is looked at: a jump is a change
of at least LEAST (of 255) that is CLEAR times as large as the changes right before and right after it, and larger than
any change near by: what flies past quickly has moved its neighbours a picture earlier or later. At the very edge nothing
counts: there things leave the picture.
usage: python tests/e2e/jumps.py "http://localhost:5199/harness.html?world=rider" [format ...] [--seconds=60] [--rate=5 | --hands]
The timer is the app's own (src/app/play.ts). rate: with the fast-forward button pressed at the start. hands: somebody starts it,
stops it, goes on, hurries and stops again in the middle of everything, on a page that has been open for three hours.
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from typing import Any, NamedTuple

from browser import FORMATS, browser

LEAST = 12
CLEAR = 3
FINALE_MS = 9_000
OVERLAP_MS = 100
PARTS = 3                # drawn at the same time
RATES = 1, 2, 5, 10       # the fast-forward button goes through these
HOURS_MS = 3 * 3_600_000
# milliseconds after the page is looked at, and the button
HANDS = ((1_000, 'start'), (4_000, 'pause'), (6_500, 'start'), (8_000, 'pause'), (8_600, 'start'), (10_300, 'pause'), (12_500, 'start'), (15_000, 'faster'),
         (17_000, 'faster'), (19_000, 'faster'), (20_500, 'pause'), (22_000, 'start'), (22_600, 'faster'))
FEWEST_BLOCKS = 4        # a spark, a flake or the spike of a gate that flies past fills fewer
SHOWN = 12
MEASURE = (Path(__file__).parent / 'jumps.js').read_text(encoding='utf-8')


class Part(NamedTuple):
    address: str
    format: str
    duration_ms: float
    hands: tuple[tuple[int, str], ...]
    open_ms: float
    number: int


def measure(part: Part) -> dict[str, Any]:
    w, h = FORMATS[part.format]
    with browser() as b:
        page = b.new_page(viewport={'width': w, 'height': h})
        page.goto(part.address); page.wait_for_function('window.ready', timeout=30_000)
        return page.evaluate(MEASURE, {'w': w, 'h': h, 'durationMs': part.duration_ms, 'hands': part.hands, 'openMs': part.open_ms, 'finaleMs': FINALE_MS,
                                       'part': part.number, 'parts': PARTS, 'overlapMs': OVERLAP_MS, 'least': LEAST, 'clear': CLEAR})


def told(name: str, usual: int) -> int:
    return next((int(a.split('=')[1]) for a in sys.argv if a.startswith(f'--{name}=')), usual)


def main() -> int:
    presses = RATES.index(told('rate', 1))
    hands, open_ms = (HANDS, HOURS_MS) if '--hands' in sys.argv else (((1, 'start'), *((2, 'faster'),) * presses), 0)
    names, duration, good = [a for a in sys.argv[2:] if not a.startswith('--')] or list(FORMATS), told('seconds', 60) * 1_000, True
    with ProcessPoolExecutor(PARTS) as pool:
        for name in names:
            parts = [Part(sys.argv[1], name, duration, hands, open_ms, k) for k in range(PARTS)]
            results = list(pool.map(measure, parts))
            found = [f for r in results for f in r['found'] if f['blocks'] >= FEWEST_BLOCKS]
            good = good and not found
            print(f'{name:12} {len(found)} jumps; mean change {sum(r["mean"] for r in results) / PARTS:.1f}', flush=True)
            for f in sorted(found, key=lambda f: -f['blocks'])[:SHOWN]:
                print(f'   at {f["t"] / 1000:7.2f} s: {f["blocks"]} blocks, by up to {f["most"]:.0f}, first at {f["x"]:.2f} across, {f["y"]:.2f} down')
    return 0 if good else 1


if __name__ == '__main__':
    sys.exit(main())
