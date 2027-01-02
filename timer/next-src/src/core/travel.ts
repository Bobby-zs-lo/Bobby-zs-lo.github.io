// A ride on the time. The clock starts, stops and hurries at once, but a horse
// cannot: what rides gathers speed, rolls out, and is soon again exactly where
// the clock is. It never goes backwards. This is kept from picture to picture,
// because how far something rolls depends on how fast it was.

export interface Travel {
  /** What the timer would show if it had weight. */
  readonly rideMs: number;
  /** The same for legs: they hurry less than the road. */
  readonly strideMs: number;
  /** How many times faster than a clock; 0 when it stands. */
  readonly pace: number;
}
export const STANDING: Travel = { rideMs: 0, strideMs: 0, pace: 0 };
/** Without a past: a timer that is picked up again. */
export const travelAt = (elapsedMs: number, isRunning: boolean): Travel => ({ rideMs: elapsedMs, strideMs: elapsedMs, pace: isRunning ? 1 : 0 });

/** Per second: how hard it pulls towards the clock, and how soon it stands. */
const PULL = 2, STOP = 2.5;
/** While the timer runs it slows down, but does not stand. */
const SLOWEST = 0.3;
/** Paces gained per second until it goes as fast as a clock; only then does it follow a hurried one more quickly. */
const GATHER = 3.8;
/** Longer than this nobody looked, and a clock that is further ahead than this was set by somebody else. */
const GAP_MS = 400, FAR_MS = 6_000;
const LEGS = 0.45;
const legs = (pace: number): number => pace <= 1 ? pace : 1 + LEGS * Math.log2(pace);

export interface Clockwork { readonly elapsedMs: number; readonly rate: number; readonly isRunning: boolean }

export function stepTravel({ rideMs, strideMs, pace }: Travel, { elapsedMs, rate, isRunning }: Clockwork, frameMs: number): Travel {
  if (frameMs <= 0) return { rideMs, strideMs, pace };
  if (frameMs > GAP_MS || Math.abs(elapsedMs - rideMs) > FAR_MS) return { rideMs: isRunning ? Math.max(elapsedMs, 0) : Math.max(elapsedMs, rideMs), strideMs: strideMs + legs(isRunning ? rate : 0) * frameMs, pace: isRunning ? rate : 0 };
  const s = frameMs / 1_000, walked = (now: number): number => strideMs + legs((pace + now) / 2) * frameMs;
  if (!isRunning) {
    const now = pace * Math.exp(-STOP * s);
    return { rideMs: rideMs + (pace - now) / STOP * 1_000, strideMs: walked(now), pace: now };
  }
  // the distance to the clock fades like a spring that does not swing
  const from = (elapsedMs - rate * frameMs - rideMs) / 1_000, away = rate - pace, fade = Math.exp(-PULL * s), drift = away + PULL * from;
  const left = (from + drift * s) * fade, now = Math.max(rate - (away - PULL * drift * s) * fade, Math.min(pace, SLOWEST)), gathered = pace + GATHER * (pace < 1 ? 1 : rate) * s;
  if (now > gathered) return { rideMs: rideMs + (pace + gathered) / 2 * frameMs, strideMs: walked(gathered), pace: gathered };
  return { rideMs: Math.max(elapsedMs - left * 1_000, rideMs + Math.min(pace, now, SLOWEST) * frameMs), strideMs: walked(now), pace: now };
}
