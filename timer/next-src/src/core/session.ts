// Remembers the timer so that closing the app never loses it. Storage and the
// current time are passed in, so the tests need no browser.
// Save at start, pause and continue, and when the app goes to the background.
// A running timer is worked out from when it was saved, at normal speed, so the
// record does not go stale; after fast forward a crash gives back some time. Only a device clock set back while the app is closed can give time
// back, and never more than was left at the last save.
// Clear it once the finale has been shown; until then a missed finale plays on return.

import { isDuration } from './duration.ts';

/** Not `pt.session`: that one belongs to the current app on the same site. */
export const SESSION_KEY = 'pt.next.session';
const VERSION = 1;
const FINISHED_RELEVANT_MS = 60 * 60 * 1000;      // older finishes are not news
const PAUSED_RELEVANT_MS = 24 * 60 * 60 * 1000;   // older pauses were abandoned

export interface TimerSnapshot {
  worldId: string;
  durationMs: number;
  remainingMs: number;
  paused: boolean;
}

export interface ResumedTimer {
  status: 'running' | 'paused' | 'finished';
  worldId: string;
  durationMs: number;
  remainingMs: number;
}

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type StoredTimer = TimerSnapshot & { version: number; savedAt: number };

/** Returns false when storage is unavailable. The timer still runs; it just cannot be picked up again. */
export function saveSession(storage: Store, { worldId, durationMs, remainingMs, paused }: TimerSnapshot, now: number): boolean {
  const record: StoredTimer = { version: VERSION, worldId, durationMs, remainingMs, paused, savedAt: now };
  try {
    storage.setItem(SESSION_KEY, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

/** Forget the timer: finished, reset or left on purpose. */
export function clearSession(storage: Store): void {
  try {
    storage.removeItem(SESSION_KEY);
  } catch {
    // Storage is blocked, so nothing was stored either.
  }
}

function isStoredTimer(value: unknown): value is StoredTimer {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Partial<Record<keyof StoredTimer, unknown>>;
  return v.version === VERSION && typeof v.worldId === 'string' && typeof v.paused === 'boolean'
    && Number.isFinite(v.savedAt)
    && isDuration(v.durationMs)
    && typeof v.remainingMs === 'number' && v.remainingMs >= 0 && v.remainingMs <= v.durationMs;
}

function load(storage: Store): StoredTimer | null {
  try {
    const value: unknown = JSON.parse(storage.getItem(SESSION_KEY) ?? 'null');
    return isStoredTimer(value) ? value : null;
  } catch {
    return null;   // blocked storage or damaged data: start fresh
  }
}

/** What the stored timer has become by `now`, or null when there is nothing worth showing. */
export function readSession(storage: Store, now: number, isPlayable: (worldId: string) => boolean): ResumedTimer | null {
  const saved = load(storage);
  if (!saved || !isPlayable(saved.worldId)) return null;
  const { worldId, durationMs } = saved;
  const awayMs = Math.max(0, now - saved.savedAt);   // the device clock may have been set back

  if (saved.paused) {
    return awayMs > PAUSED_RELEVANT_MS ? null : { status: 'paused', worldId, durationMs, remainingMs: saved.remainingMs };
  }
  const remainingMs = saved.remainingMs - awayMs;
  if (remainingMs > 0) return { status: 'running', worldId, durationMs, remainingMs };
  return -remainingMs > FINISHED_RELEVANT_MS ? null : { status: 'finished', worldId, durationMs, remainingMs: 0 };
}
