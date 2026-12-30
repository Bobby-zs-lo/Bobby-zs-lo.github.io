"""Records parts of the music and measures them: nothing may clip, and the alarm must stand out.

usage: python tests/e2e/loudness.py http://localhost:5199/harness.html[?world=hoard] [folder for the recordings]
?world=hall measures the opening and the hall instead: the hall must stay well below the opening.
"""
import base64
import math
import pathlib
import sys
import wave

from browser import browser

PARTS = {'first chapter': (0, 16), 'chapter 5': (118, 134), 'chapter 9': (246, 262), 'build-up': (290, 300), 'fanfare': (300, 307), 'alarm begins': (307, 313), 'alarm': (321, 333)}
HALL_PARTS = {'doors': (0, 5), 'the hall opens': (5, 13), 'hall': (13, 29), 'hall, later': (45, 77)}
LOUDEST_PEAK_DB, ALARM_ABOVE_DB, FILM_ABOVE_DB = -1.0, 6.0, 4.0
QUIETEST_DB = -50.0          # below this a part counts as silent
RECORD = """async ([from, to]) => {
  const { worldOf } = await import('/src/worlds.ts'), { createStudio, playNote } = await import('/src/audio/voices.ts');
  const id = new URLSearchParams(location.search).get('world') ?? 'castle';
  const rate = 44100, lead = 1, score = id === 'hall' ? (await import('/src/hall/music.ts')).hallMusic() : worldOf(id).music(300000);
  const context = new OfflineAudioContext(2, (to - from + lead) * rate, rate), studio = createStudio(context);
  const bus = { dry: studio.input, echo: studio.echo };
  for (const n of score.between((from - lead) * 1000, to * 1000)) if (n.at >= 0) playNote(studio, bus, n, n.at / 1000 - from + lead);
  const sound = await context.startRendering(), start = Math.floor(lead * rate), left = sound.getChannelData(0).subarray(start), right = sound.getChannelData(1).subarray(start);
  let peak = 0, sum = 0;
  const out = new Int16Array(left.length);
  for (let i = 0; i < left.length; i++) { const v = (left[i] + right[i]) / 2; peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i])); sum += v * v; out[i] = Math.max(-1, Math.min(1, v)) * 32767; }
  let text = ''; const bytes = new Uint8Array(out.buffer);
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return [peak, Math.sqrt(sum / left.length), btoa(text)];
}"""


def decibel(value: float) -> float:
    return 20 * math.log10(max(value, 1e-9))


def save(path: pathlib.Path, data: bytes) -> None:
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(44_100); f.writeframes(data)


def main() -> int:
    level: dict[str, float] = {}
    ok, in_hall = True, 'world=hall' in sys.argv[1]
    with browser() as b:
        page = b.new_page(); page.goto(sys.argv[1]); page.wait_for_function('window.ready', timeout=30_000)
        for name, (start, end) in (HALL_PARTS if in_hall else PARTS).items():
            peak, average, data = page.evaluate(RECORD, [start, end])
            level[name] = decibel(average)
            ok &= decibel(peak) <= LOUDEST_PEAK_DB and level[name] >= QUIETEST_DB
            print(f'{name:14} peak {decibel(peak):6.1f} dB, average {level[name]:6.1f} dB')
            if len(sys.argv) > 2:
                save(pathlib.Path(sys.argv[2]) / f"{name.replace(' ', '-')}.wav", base64.b64decode(data))
    if in_hall:
        above = level['the hall opens'] - level['hall']
        print(f'the opening is {above:.1f} dB above the hall')
        return 0 if ok and above >= FILM_ABOVE_DB else 1
    above = level['alarm'] - level['chapter 9']
    print(f'the alarm is {above:.1f} dB above the fullest music')
    return 0 if ok and above >= ALARM_ABOVE_DB else 1


if __name__ == '__main__':
    sys.exit(main())
