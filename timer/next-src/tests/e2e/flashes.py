"""Is the finale safe for people who are sensitive to flashing light?

WCAG 2.3.1: never more than three flashes in one second, unless the flashing area is small (a quarter
of a 341 x 256 block, about 6% of a phone). A flash is a pair of opposite changes of at least 10% of the
brightest light, where the darker one is below 80%. This check looks at every spot of 8 x 8 points and
allows only 0.5% of the picture to pass three flashes; single stones that fall past count too.
That suits a world with a quiet camera. A world whose camera flies (duel) cannot keep it, because single spots
then change all the time without anything flashing: flicker.py judges it instead, over the whole timer.
usage: python tests/e2e/flashes.py http://localhost:5199/harness.html[?world=hoard] [format ...]
"""
import sys

from browser import FORMATS, browser

FRAMES_PER_SECOND = 30
MOST_TOO_OFTEN = 0.5     # per cent of the picture
MEASURE = """([fps, w, h]) => {
  const durationMs = 60000, from = -3000, to = 11000, step = 1000 / fps, size = 8;
  holdLight(null);
  const across = Math.floor(w / size), down = Math.floor(h / size), n = across * down;
  const linear = Float32Array.from({ length: 256 }, (_, v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  const extreme = new Float32Array(n).fill(-1), direction = new Int8Array(n), turns = Array.from({ length: n }, () => []);
  let most = 0, widest = 0, tooOften = 0;
  for (let t = from; t <= to; t += step) {
    const elapsedMs = Math.min(durationMs, durationMs + t), finaleMs = Math.max(0, t);
    const px = pixels({ durationMs, elapsedMs, progress: elapsedMs / durationMs, ambientMs: durationMs + t, finaleMs, phase: finaleMs > 0 ? 'finale' : 'working' });
    let flashing = 0, often = 0;
    for (let b = 0; b < n; b++) {
      const x0 = b % across * size, y0 = Math.floor(b / across) * size; let sum = 0;
      for (let y = 0; y < size; y += 2) for (let x = 0; x < size; x += 2) { const i = ((y0 + y) * w + x0 + x) * 4; sum += 0.2126 * linear[px[i]] + 0.7152 * linear[px[i + 1]] + 0.0722 * linear[px[i + 2]]; }
      const light = sum / 16;
      if (extreme[b] < 0) { extreme[b] = light; continue; }
      const change = light - extreme[b];
      if (Math.sign(change) === direction[b]) { extreme[b] = light; }
      else if (Math.abs(change) >= 0.1 && Math.min(light, extreme[b]) < 0.8) { direction[b] = Math.sign(change); extreme[b] = light; turns[b].push(t); }
      while (turns[b].length && turns[b][0] < t - 1000) turns[b].shift();
      const flashes = Math.floor(turns[b].length / 2);
      most = Math.max(most, flashes);
      if (flashes) flashing++;
      if (flashes > 3) often++;
    }
    widest = Math.max(widest, flashing / n * 100); tooOften = Math.max(tooOften, often / n * 100);
  }
  return [most, widest, tooOften];
}"""


def main() -> int:
    worst = 0.0
    with browser() as b:
        for name in sys.argv[2:] or FORMATS:
            w, h = FORMATS[name]
            page = b.new_page(viewport={'width': w, 'height': h})
            page.goto(sys.argv[1]); page.wait_for_function('window.ready', timeout=30_000)
            most, widest, too_often = page.evaluate(MEASURE, [FRAMES_PER_SECOND, w, h])
            print(f'{name:12} most flashes in one second at any spot: {most}, largest part of the picture that flashes: {widest:.2f}%, more than three times a second: {too_often:.2f}%')
            worst = max(worst, too_often); page.close()
    return 1 if worst > MOST_TOO_OFTEN else 0


if __name__ == '__main__':
    sys.exit(main())
