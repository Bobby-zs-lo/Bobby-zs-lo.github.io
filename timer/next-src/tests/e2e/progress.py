"""Is there visible progress? Measures how much of the picture changes for good in every 10 seconds.

The light is held still and all idle movement is off, so only the building work counts.
usage: python tests/e2e/progress.py http://localhost:5199/harness.html[?world=hoard] [format ...]
"""
import sys

from browser import FORMATS, browser

# Least change in 10 seconds, in per cent of the picture. In an hour there are 360 such steps, so each may be smaller.
LEAST = {1: 0.15, 5: 0.15, 30: 0.15, 60: 0.08}
MEASURE = """([minutes, w, h]) => {
  const durationMs = minutes * 60000, steps = durationMs / 10000, found = [];
  holdLight(0.5);
  const settleMs = (new URLSearchParams(location.search).get('world') ?? 'castle') === 'castle' ? 1000 : 0;     // the stones of the castle have to land first
  const at = s => pixels({ durationMs, progress: s / steps, elapsedMs: s * 10000, ambientMs: 0, calm: true, settleMs });
  let last = at(0);
  for (let s = 1; s <= steps; s++) {
    const now = at(s); let changed = 0;
    for (let i = 0; i < now.length; i += 4) {
      if (Math.max(Math.abs(now[i] - last[i]), Math.abs(now[i + 1] - last[i + 1]), Math.abs(now[i + 2] - last[i + 2])) > 20) changed++;
    }
    found.push(changed / (now.length / 4) * 100); last = now;
  }
  return found;
}"""


def main() -> int:
    failed = 0
    with browser() as b:
        for name in sys.argv[2:] or FORMATS:
            w, h = FORMATS[name]
            page = b.new_page(viewport={'width': w, 'height': h})
            page.goto(sys.argv[1]); page.wait_for_function('window.ready', timeout=30_000)
            for minutes, least in LEAST.items():
                found = page.evaluate(MEASURE, [minutes, w, h])
                low = [(i + 1, round(v, 3)) for i, v in enumerate(found) if v < least]
                failed += len(low)
                middle = sorted(found)[len(found) // 2]
                print(f'{name:12} {minutes:2} min: {len(found):3} steps, least {min(found):.2f}%, middle {middle:.2f}%, below {least}%: {len(low)} {low[:12]}, below 0.15%: {sum(v < 0.15 for v in found)}')
            page.close()
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
