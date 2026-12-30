// Turns a timer length into what happens when: a beat every second, a chapter
// for each part of the build, and a build-up before zero. Pure calculation.
import { requireDuration } from './duration.ts';

export const BEAT_MS = 1000;
export const BUILD_UP_MS = 10_000;
const TENTHS: readonly number[] = Array.from({ length: 10 }, (_, k) => k / 10);

export interface Schedule {
  readonly durationMs: number;
  readonly beats: number;
  readonly chapterCount: number;
  /** How many beats have fallen so far. */
  beatAt(elapsedMs: number): number;
  /** The chapter being built, counted from 0. */
  chapterAt(progress: number): number;
  isBuildUp(elapsedMs: number): boolean;
}

export interface ScheduleOptions {
  /** Where each chapter starts, from 0 up to but not including 1. Default: every tenth. */
  chapterStarts?: readonly number[];
}

function requireStarts(starts: readonly number[]): readonly number[] {
  const rising = starts.every((s, k) => s < 1 && (k === 0 ? s === 0 : s > (starts[k - 1] ?? 0)));
  if (starts.length === 0 || !rising) throw new RangeError(`Chapters must start at 0 and rise to below 1: ${starts}`);
  return [...starts];
}

export function createSchedule(durationMs: number, { chapterStarts = TENTHS }: ScheduleOptions = {}): Schedule {
  requireDuration(durationMs);
  const starts = requireStarts(chapterStarts);
  const beats = Math.floor(durationMs / BEAT_MS);
  return {
    durationMs,
    beats,
    chapterCount: starts.length,
    beatAt: elapsedMs => Math.min(beats, Math.max(0, Math.floor(elapsedMs / BEAT_MS))),
    chapterAt: progress => Math.max(0, starts.findLastIndex(s => s <= progress)),
    isBuildUp: elapsedMs => elapsedMs < durationMs && elapsedMs >= durationMs - BUILD_UP_MS,
  };
}
