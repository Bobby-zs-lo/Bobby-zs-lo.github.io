// Frame rate readout for testing on a real phone. Only shown when the address ends in ?facts.
import { LEVELS } from '../render/quality.ts';

const SECOND = 1_000, LINES = 10;

export function createReadout(): (frameMs: number, level: number) => void {
  const box = document.createElement('div');
  box.id = 'facts';
  document.body.append(box);
  const minutes: number[] = [];
  let time = 0, frames = 0, longest = 0, total = 0, all = 0, late = 0, minuteFrames = 0, minuteMs = 0;

  return (frameMs, level) => {
    if (frameMs > SECOND) return;                 // the page was hidden
    time += frameMs; frames++; total += frameMs; all++; longest = Math.max(longest, frameMs);
    minuteMs += frameMs; minuteFrames++;
    if (frameMs > 34) late++;
    if (minuteMs >= 60 * SECOND) { minutes.push(Math.round(minuteFrames / minuteMs * SECOND)); minuteMs = minuteFrames = 0; }
    if (time < SECOND) return;
    const l = LEVELS[level]!;
    box.textContent = [
      `${Math.round(frames / time * SECOND)} pictures/s, longest ${Math.round(longest)} ms`,
      `average ${(all / total * SECOND).toFixed(1)}, late ${(late / all * 100).toFixed(1)}%`,
      `detail ${level + 1} of ${LEVELS.length} (${l.pixels}x), after ${Math.floor(total / 60_000)} min`,
      ...(minutes.length ? [`per minute: ${minutes.slice(-LINES).join(' ')}`] : []),
    ].join('\n');
    time = frames = longest = 0;
  };
}
