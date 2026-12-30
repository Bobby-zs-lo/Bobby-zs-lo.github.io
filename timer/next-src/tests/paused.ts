// A timer that is stopped once and started again, picture by picture, for the tests of the worlds.
import { Play, type PlayView } from '../src/app/play.ts';

const FRAME_MS = 20;
/** Every picture from just before the stop until the lead of the pause is used up. */
export function pausedOnce(durationMs: number, stopAtMs: number, standsMs: number, afterMs = 4_000): readonly PlayView[] {
  let now = 1_000_000; const kept = new Map<string, string>(), out: PlayView[] = [];
  const play = new Play({ storage: { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v); }, removeItem: k => { kept.delete(k); } }, worldId: 'castle', now: () => now });
  const run = (ms: number): void => { for (let t = 0; t < ms; t += FRAME_MS) { now += FRAME_MS; play.frame(FRAME_MS); out.push(play.view()); } };
  play.choose(durationMs); play.start(); now += stopAtMs - 200; play.frame(FRAME_MS);
  run(200); play.pause(); run(standsMs); play.start(); run(afterMs);
  return out;
}
