// Decides which notes come next. At normal speed they follow the timer note by note. In fast forward the
// band keeps its own beat: every two seconds it plays the bar the timer has reached by then, so that ten
// times as fast is still music. Sounds of single stones and blows are left out; the bells of a new chapter stay.
import type { Note, Score } from './score.ts';
import { BAR_MS } from './tune.ts';

export const AHEAD_MS = 350, AHEAD_HIDDEN_MS = 1_600;      // a hidden page is only woken once per second
export const EVERY_MS = 90;                                // how often the player asks
const LATE_MS = 400;                                       // a busy page may ask this much too late, and still nothing is missed
const CHIME_MS = 1_000;                                    // notes of one chime lie closer together than this, two chimes further apart
const JUMP_MS = 500;                                       // further away than this: the timer was moved, start afresh

/** `ms` counts from the start of the timer and goes on after zero, `rate` times as fast as a clock. */
export interface Moment { readonly playing: boolean; readonly ms: number; readonly rate: number }
export interface Due { readonly note: Note; readonly inMs: number }
export interface Turn {
  /** What was handed over before must fall silent. */
  readonly cut: boolean;
  readonly due: readonly Due[];
}
export interface Sequencer {
  setScore(score: Score): void;
  /** `clockMs` is the time of the sound card. */
  next(moment: Moment, clockMs: number, aheadMs: number): Turn;
}

export function createSequencer(): Sequencer {
  let score: Score | null = null, playing = false, rate = 1, done = 0, askedAt = 0, nextBarAt = 0, chime = { at: -CHIME_MS, clockMs: 0 };

  function hasJumped({ ms }: Moment): boolean {
    return rate === 1 && (ms > done + JUMP_MS || ms < done - AHEAD_HIDDEN_MS - JUMP_MS);
  }
  function startAfresh(now: Moment, clockMs: number): void {
    const slowsDown = playing && now.playing && rate > now.rate && now.rate === 1;
    // the speed changed after the last time somebody asked; what has begun since then still counts
    done = now.ms - (slowsDown ? Math.min(LATE_MS, Math.max(EVERY_MS, clockMs - askedAt)) : 0);
    nextBarAt = clockMs;
    chime = { at: -CHIME_MS, clockMs };
    ({ playing, rate } = now);
  }
  /** Everything between what was handed over and `until`. */
  function upTo(until: number, from: Score): Note[] {
    if (until <= done) return [];
    const notes = from.between(done, until);
    done = until;
    return notes;
  }
  /** The bells of a new chapter begin with it, but ring at their own tempo. */
  function chimes(now: Moment, clockMs: number, notes: readonly Note[]): Due[] {
    return notes.filter(n => n.part === 'chime').map(note => {
      if (note.at - chime.at >= CHIME_MS) chime = { at: note.at, clockMs: clockMs + (note.at - now.ms) / rate };
      return { note, inMs: chime.clockMs - clockMs + note.at - chime.at };
    }).filter(d => d.inMs >= -EVERY_MS);
  }
  function bars(now: Moment, clockMs: number, aheadMs: number, from: Score): Due[] {
    const due: Due[] = [];
    nextBarAt = Math.max(nextBarAt, clockMs);              // later than the last bar ended: the page was stuck
    for (; nextBarAt < clockMs + aheadMs; nextBarAt += BAR_MS) {
      const inMs = nextBarAt - clockMs, bar = Math.floor((now.ms + inMs * rate) / BAR_MS);
      due.push(...(from.bar?.(bar) ?? []).map(note => ({ note, inMs: inMs + note.at - bar * BAR_MS })));
    }
    return due;
  }

  return {
    setScore(next) { score = next; playing = false; },
    next(now, clockMs, aheadMs) {
      const cut = now.playing !== playing || now.rate !== rate || (playing && hasJumped(now));
      if (cut) startAfresh(now, clockMs);
      askedAt = clockMs;
      if (!playing || !score) return { cut, due: [] };
      const notes = upTo(now.ms + aheadMs * rate, score);
      return { cut, due: rate === 1 ? notes.map(note => ({ note, inMs: note.at - now.ms })) : [...chimes(now, clockMs, notes), ...bars(now, clockMs, aheadMs, score)] };
    },
  };
}
