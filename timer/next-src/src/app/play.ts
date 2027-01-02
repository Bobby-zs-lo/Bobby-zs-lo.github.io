// One timer from start to finale: what the buttons do, and what the picture
// and the sound should show right now. Knows nothing about the page.
import { Countdown } from '../core/clock.ts';
import { clearSession, readSession, saveSession } from '../core/session.ts';
import { BUILD_UP_MS } from '../core/schedule.ts';
import { SETTLE_MS } from '../core/standstill.ts';
import { STANDING, stepTravel, travelAt, type Travel } from '../core/travel.ts';
import type { Store } from './storage.ts';

export type Phase = 'ready' | 'working' | 'paused' | 'finale';
export interface PlayView {
  readonly phase: Phase;
  readonly durationMs: number;
  readonly remainingMs: number;
  readonly elapsedMs: number;
  readonly progress: number;
  /** Time for everything that moves by itself: clouds, water, breathing. */
  readonly ambientMs: number;
  /** Lets stones in the air come down during a pause: core/standstill.ts. */
  readonly settleMs: number;
  readonly stoodAtMs: number;
  readonly finaleMs: number;
  /** How many times faster than a clock the timer runs. */
  readonly rate: number;
  /** The same way for what has weight, like a rider: core/travel.ts. */
  readonly rideMs: number;
  readonly strideMs: number;
  readonly pace: number;
}
export interface PlayOptions {
  readonly storage: Store;
  /** The world to begin with, unless a stored timer belongs to another one. */
  readonly worldId: string;
  readonly isWorld?: (id: string) => boolean;
  readonly now?: () => number;
}

const UNSETTLE = 0.5;                // after a pause the lead is given back at half speed, so nothing moves backwards
const FINALE_MISSED_MS = 1_500;      // the first look at the finale came later than this: show it from the start
const FINALE_SEEN_MS = 5_000;
const FIRST_DURATION_MS = 300_000;
/** Further from zero than this, what rides was not seen arriving: then it is there. */
const UNSEEN_MS = 400;
/** What the fast-forward button goes through. */
const RATES = [1, 2, 5, 10] as const;

export class Play {
  readonly #storage: Store;
  #worldId: string;
  readonly #now: () => number;
  #timer: Countdown;
  #ambientMs = 0;
  #settleMs = 0;
  #stoodAtMs = 0;
  #travel: Travel = STANDING;
  #finaleFromMs: number | null = null;       // how long after zero somebody first looked
  #seen = false;
  #hushed = false;

  constructor({ storage, worldId, isWorld = id => id === worldId, now = Date.now }: PlayOptions) {
    this.#storage = storage;
    this.#now = now;
    const saved = readSession(storage, now(), isWorld);
    this.#worldId = saved?.worldId ?? worldId;
    this.#timer = new Countdown(saved?.durationMs ?? FIRST_DURATION_MS, { now, ...(saved ? { remainingMs: saved.remainingMs } : {}) });
    if (!saved) return;
    this.#timer.start();
    if (saved.status === 'paused') { this.#timer.pause(); this.#settleMs = SETTLE_MS; this.#stoodAtMs = this.#timer.elapsed(); }
    this.#timer.poll();
    this.#travel = travelAt(this.#timer.elapsed(), this.#timer.state === 'running');
  }

  get phase(): Phase {
    const { state } = this.#timer;
    return state === 'idle' ? 'ready' : state === 'running' ? 'working' : state === 'done' ? 'finale' : 'paused';
  }

  get worldId(): string { return this.#worldId; }

  /** Only while choosing: a running timer stays in its world. */
  enter(worldId: string): void {
    if (this.phase === 'ready') this.#worldId = worldId;
  }

  choose(durationMs: number): void {
    if (this.phase === 'ready') this.#renew(durationMs);
  }

  /** Starts, or continues after a pause. */
  start(): void { this.#timer.start(); this.save(); }

  pause(): void {
    this.#timer.pause();
    if (this.phase !== 'paused') return;
    this.#stoodAtMs = this.#timer.elapsed();
    this.save();
  }

  /** Not before the start, and not in the last seconds. */
  canHurry(): boolean { return (this.phase === 'working' || this.phase === 'paused') && this.#timer.remaining() > BUILD_UP_MS; }

  /** The next speed; after the fastest comes the normal one. */
  faster(): void { if (this.canHurry()) this.#runAt(RATES.find(r => r > this.#timer.rate) ?? 1); }

  /** Only who looks at a timer hurries it. One that was put away must not ring early. */
  unhurry(): void { if (this.canHurry() && this.#timer.rate > 1) this.#runAt(1); }

  again(): void { this.#renew(this.#timer.durationMs); this.start(); }

  home(): void { clearSession(this.#storage); this.#renew(this.#timer.durationMs); }

  /** Stops the alarm; the celebration goes on. */
  hush(): void { if (this.phase === 'finale') this.#hushed = true; }

  /** Call when something changes and when the app goes to the background. */
  save(): void {
    if (this.phase === 'ready' || this.#seen) return;
    saveSession(this.#storage, {
      worldId: this.#worldId, durationMs: this.#timer.durationMs, remainingMs: this.#timer.remaining(), paused: this.phase === 'paused',
    }, this.#now());
  }

  /** Call once per picture, with the time since the last one. */
  frame(ms: number): void {
    this.#timer.poll();
    this.#ambientMs += ms;
    this.#settleMs = this.phase === 'paused' ? Math.min(SETTLE_MS, this.#settleMs + ms) : Math.max(0, this.#settleMs - ms * UNSETTLE);
    if (this.phase !== 'finale') { this.#travel = stepTravel(this.#travel, { elapsedMs: this.#timer.elapsed(), rate: this.#timer.rate, isRunning: this.phase === 'working' }, ms); return; }
    const since = this.#timer.sinceZero(), { durationMs } = this.#timer;
    if (this.#finaleFromMs === null && durationMs - this.#travel.rideMs > UNSEEN_MS) this.#travel = travelAt(durationMs, true);
    this.#finaleFromMs ??= since > FINALE_MISSED_MS ? since : 0;
    if (!this.#seen && since - this.#finaleFromMs >= FINALE_SEEN_MS) { this.#seen = true; clearSession(this.#storage); }
  }

  view(): PlayView {
    const timer = this.#timer, finaleMs = Math.max(0, timer.sinceZero() - (this.#finaleFromMs ?? 0));
    return {
      phase: this.phase, durationMs: timer.durationMs, remainingMs: timer.remaining(), elapsedMs: timer.elapsed(), progress: timer.progress(), rate: timer.rate,
      ambientMs: this.#ambientMs, settleMs: this.#settleMs, stoodAtMs: this.#stoodAtMs, finaleMs, ...this.#travel,
    };
  }

  /** Where the sound should be. It also runs when no pictures are drawn. */
  moment(): { playing: boolean; ms: number; rate: number } {
    this.#timer.poll();
    const { phase, durationMs, elapsedMs, finaleMs, rate } = this.view();
    return { playing: phase === 'working' || (phase === 'finale' && !this.#hushed), ms: phase === 'finale' ? durationMs + finaleMs : elapsedMs, rate };
  }

  /** Saved at once: the stored timer goes on at normal speed, from here. */
  #runAt(rate: number): void { this.#timer.rate = rate; this.save(); }

  #renew(durationMs: number): void {
    this.#timer = new Countdown(durationMs, { now: this.#now });
    this.#settleMs = this.#stoodAtMs = 0;
    this.#travel = STANDING;
    this.#finaleFromMs = null;
    this.#seen = this.#hushed = false;
  }
}
