// A finger or a mouse that pulls something along sideways. Knows points and times, nothing about the page.
const STARTS_AT = 8;                         // less than this is a tap
const RESTED_MS = 90;                        // a finger that stood still this long before it lifted does not flick

export type SwipeEnd = { readonly tapAt: number } | { readonly speed: number } | null;

export class Swipe {
  /** How many points of the screen are one step. */
  width: number;
  #from: number | null = null;
  #moving = false;
  #trail: readonly { readonly x: number; readonly ms: number }[] = [];

  constructor(width: number) { this.width = width; }

  down(x: number, ms: number): void { this.#from = x; this.#moving = false; this.#trail = [{ x, ms }]; }
  /** Steps since the last call; to the left is forward. */
  move(x: number, ms: number): number {
    if (this.#from === null) return 0;
    if (!this.#moving && Math.abs(x - this.#from) < STARTS_AT) return 0;
    const last = this.#moving ? this.#trail.at(-1)!.x : this.#from;
    this.#moving = true;
    this.#trail = [...this.#trail.filter(p => ms - p.ms < RESTED_MS), { x, ms }];
    return (last - x) / this.width;
  }
  up(ms: number): SwipeEnd {
    const from = this.#from, moved = this.#moving, trail = this.#trail.filter(p => ms - p.ms < RESTED_MS);
    this.cancel();
    if (from === null) return null;
    if (!moved) return { tapAt: from };
    const first = trail[0], last = trail.at(-1);
    return { speed: first && last && last.ms > first.ms ? (first.x - last.x) / this.width / (last.ms - first.ms) * 1000 : 0 };
  }
  cancel(): void { this.#from = null; this.#moving = false; }
  get moving(): boolean { return this.#moving; }
}
