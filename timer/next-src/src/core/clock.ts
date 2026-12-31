// The countdown. It stores when it will reach zero, so a locked screen or a
// slow phone never makes it wrong. The current time is passed in for tests.
// It can run faster, but never through its last seconds: those are the best part.
import { requireDuration } from './duration.ts';
import { BUILD_UP_MS } from './schedule.ts';

export type CountdownState = 'idle' | 'running' | 'paused' | 'done';

export interface CountdownOptions {
  now?: () => number;
  /** Start part-way, for a timer that is picked up again. */
  remainingMs?: number;
}

export class Countdown {
  readonly durationMs: number;
  state: CountdownState = 'idle';
  readonly #now: () => number;
  /** Time left when the clock last stood still. */
  #heldMs: number;
  #zeroAt = 0;
  #rate = 1;
  /** The last time read from the clock, to notice when somebody sets the device clock back. */
  #seenAt = 0;

  constructor(durationMs: number, { now = Date.now, remainingMs = durationMs }: CountdownOptions = {}) {
    this.durationMs = requireDuration(durationMs);
    if (Number.isNaN(remainingMs)) throw new RangeError('The time left is not a number');
    this.#now = now;
    this.#heldMs = Math.min(durationMs, Math.max(0, remainingMs));
  }

  /** Starts, or continues after a pause. */
  start(): void {
    if (this.state !== 'idle' && this.state !== 'paused') return;
    this.#seenAt = this.#now();
    this.#zeroAt = this.#seenAt + this.#takes(this.#heldMs);
    this.state = 'running';
  }

  pause(): void {
    this.poll();   // the time may have run out since the last frame
    if (this.state !== 'running') return;
    this.#heldMs = this.remaining();
    this.state = 'paused';
  }

  /** Call once per frame: notices when the time is up. */
  poll(): void {
    if (this.state === 'running' && this.remaining() === 0) this.state = 'done';
  }

  remaining(): number {
    if (this.state === 'done') return 0;
    if (this.state !== 'running') return this.#heldMs;
    const now = this.#readClock();   // first, because it may move the zero point
    return Math.max(0, this.#leftAfter(this.#zeroAt - now));
  }

  /** How many times faster than a clock it runs right now. */
  get rate(): number { return this.remaining() > BUILD_UP_MS ? this.#rate : 1; }
  set rate(rate: number) {
    if (!(rate >= 1 && rate < Infinity)) throw new RangeError(`A timer cannot run ${rate} times as fast`);
    const left = this.remaining();
    this.#rate = rate;
    if (this.state === 'running') this.#zeroAt = this.#seenAt + this.#takes(left);
  }

  /** How long it takes until zero when so much is left on the timer, and the other way round. */
  #takes(leftMs: number): number { return leftMs > BUILD_UP_MS ? BUILD_UP_MS + (leftMs - BUILD_UP_MS) / this.#rate : leftMs; }
  #leftAfter(realMs: number): number { return realMs > BUILD_UP_MS ? BUILD_UP_MS + (realMs - BUILD_UP_MS) * this.#rate : realMs; }

  elapsed(): number {
    return this.durationMs - this.remaining();
  }

  /** From 0 at the start to 1 at zero. */
  progress(): number {
    return this.elapsed() / this.durationMs;
  }

  /** How long ago the time ran out, or 0 before that. The finale is drawn from this. */
  sinceZero(): number {
    return this.state === 'done' ? Math.max(0, this.#readClock() - this.#zeroAt) : 0;
  }

  /** Reads the time. If the clock jumped back, zero moves back with it, so the countdown goes on from where it was. */
  #readClock(): number {
    const now = this.#now();
    if (now < this.#seenAt) this.#zeroAt -= this.#seenAt - now;
    this.#seenAt = now;
    return now;
  }
}

/** Minutes and seconds, rounded up so that 0:00 only shows when the time is up. */
export function clockText(remainingMs: number): string {
  const seconds = Math.ceil(remainingMs / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
