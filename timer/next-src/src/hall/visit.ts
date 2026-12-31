// Somebody visits the hall: before the doors, in the film, in front of a window, on the way in.
// Knows the time and where one looks, nothing about the page and nothing about the picture.
import type { Moment } from '../audio/sequence.ts';
import { FILM_MS } from './film.ts';
import { worldIn } from './place.ts';

export type Where = 'away' | 'door' | 'film' | 'hall' | 'entering';
export interface HallView {
  readonly where: Where;
  /** Since this part began. */
  readonly sinceMs: number;
  /** How long the doors waited for a touch. */
  readonly waitedMs: number;
  /** Where the film is: 0 before the doors, FILM_MS in the hall. */
  readonly filmMs: number;
  /** The window in front. Between two windows it is a number between theirs. */
  readonly place: number;
  /** Windows per second. */
  readonly speed: number;
  /** The window that hung opposite the doors when the visit began. */
  readonly first: number;
  readonly enterMs: number;
}

export const ENTER_MS = 1_150;
const PULL = 5.4;                            // how firmly the next window is pulled in front, per second
const ENOUGH = 0.34;                         // pulled this far towards the next window, the hall goes on to it
const FLICK = 0.9;                           // windows per second: faster than this, the hall goes on by itself

interface Turn { readonly atMs: number; readonly from: number; readonly speed: number; readonly to: number }
/** A soft spring that never swings past its goal, as a function of time. */
function turned({ from, speed, to }: Turn, ms: number): { place: number; speed: number } {
  const t = ms / 1000, a = from - to, b = speed + PULL * a, fades = Math.exp(-PULL * t);
  return { place: to + (a + b * t) * fades, speed: (b - PULL * (a + b * t)) * fades };
}

export class Visit {
  readonly #count: number;
  readonly #now: () => number;
  readonly #calm: () => boolean;
  #where: Where = 'away';
  #sinceMs = 0;
  #waitedMs = 0;
  #first = 0;
  #turn: Turn = { atMs: 0, from: 0, speed: 0, to: 0 };
  #held: number | null = null;               // where the finger holds the hall
  #soundFromMs = 0;

  /** `calm`: somebody asked for less motion, maybe only now. */
  constructor({ count, now = () => performance.now(), calm = () => false }: { readonly count: number; readonly now?: () => number; readonly calm?: () => boolean }) { this.#count = count; this.#now = now; this.#calm = calm; }

  /** With the film one stands before the closed doors, without it at once in front of the window. */
  come(world: number, { film = true }: { readonly film?: boolean } = {}): void {
    this.#first = world; this.#held = null;
    this.#turn = { atMs: this.#now(), from: world, speed: 0, to: world };
    this.#go(film ? 'door' : 'hall');
    if (!film) this.#soundFromMs = this.#now() - FILM_MS;
  }
  /** Touches the doors. */
  knock(): void { if (this.#where === 'door') { this.#waitedMs = this.#now() - this.#sinceMs; this.#go('film'); this.#soundFromMs = this.#now(); } }
  skip(): void { if (this.#poll() === 'door' || this.#where === 'film') { this.#go('hall'); this.#soundFromMs = this.#now() - FILM_MS; } }
  /** True when somebody now goes through the window in front. */
  enter(): boolean {
    if (this.#poll() !== 'hall') return false;
    this.letGo(0);
    this.#go('entering');
    return true;
  }
  leave(): void { this.#go('away'); }

  get where(): Where { return this.#poll(); }
  /** The world of the window in front, or of the one that is on its way there. */
  get front(): number { return worldIn(this.#turn.to, this.#count); }
  turn(by: number): void { if (this.#poll() === 'hall') this.#aimAt(this.#turn.to + by); }
  /** To the window of a world, by the shorter way. */
  go(world: number): void {
    const on = worldIn(world - this.#turn.to, this.#count);
    this.turn(on > this.#count / 2 ? on - this.#count : on);
  }
  /** The finger moved the hall by so many windows. */
  drag(by: number): void { if (this.#poll() === 'hall') this.#held = (this.#held ?? this.#place().place) + by; }
  letGo(speed: number): void {
    if (this.#held === null) return;
    const from = this.#held, way = Math.sign(from - this.#turn.to), to = Math.abs(speed) > FLICK ? (speed > 0 ? Math.floor(from) + 1 : Math.ceil(from) - 1) : Math.round(from + way * (0.5 - ENOUGH));
    this.#held = null;
    this.#turn = this.#calm() ? { atMs: this.#now(), from: to, speed: 0, to } : { atMs: this.#now(), from, speed, to };
  }

  view(): HallView {
    const where = this.#poll(), sinceMs = this.#now() - this.#sinceMs;
    return { where, sinceMs, waitedMs: where === 'door' ? sinceMs : this.#waitedMs, filmMs: where === 'door' ? 0 : where === 'film' ? sinceMs : FILM_MS, ...this.#place(), first: this.#first, enterMs: where === 'entering' ? sinceMs : 0 };
  }
  sound(): Moment { const where = this.#poll(); return { playing: where !== 'away' && where !== 'door', ms: this.#now() - this.#soundFromMs, rate: 1 }; }

  #go(where: Where): void { this.#where = where; this.#sinceMs = this.#now(); }
  #poll(): Where {
    if (this.#where === 'film' && this.#calm()) { this.#go('hall'); this.#soundFromMs = this.#now() - FILM_MS; }
    if (this.#where === 'film' && this.#now() - this.#sinceMs >= FILM_MS) { this.#where = 'hall'; this.#sinceMs += FILM_MS; }
    return this.#where;
  }
  #place(): { place: number; speed: number } { return this.#held === null ? turned(this.#turn, this.#now() - this.#turn.atMs) : { place: this.#held, speed: 0 }; }
  #aimAt(to: number): void {
    const { place, speed } = this.#place();
    this.#held = null;
    this.#turn = this.#calm() ? { atMs: this.#now(), from: to, speed: 0, to } : { atMs: this.#now(), from: place, speed, to };
  }
}
