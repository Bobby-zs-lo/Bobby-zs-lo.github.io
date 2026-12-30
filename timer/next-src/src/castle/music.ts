// The music of the castle: cheerful, in C. Every chapter adds one instrument,
// the masons' hammer marks the seconds, and stones can be heard landing.
import { chimes, compose, finaleBetween, type Note, type Part, type Score } from '../audio/score.ts';
import { at, BAR_MS, createMelody, EIGHTH, nearestIn, type Chord, type Player } from '../audio/tune.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const C = [0, 4, 7], DM = [2, 5, 9], EM = [4, 7, 11], F = [5, 9, 12], G = [7, 11, 14], AM = [9, 12, 16];
const VERSE: readonly Chord[] = [C, AM, F, G, C, EM, F, G];
const BRIDGE: readonly Chord[] = [AM, F, C, G, AM, F, DM, G];
const CHORUS: readonly Chord[] = [F, G, EM, AM, F, G, C, C];
const FORM = [VERSE, VERSE, BRIDGE, VERSE, CHORUS, BRIDGE] as const;

const chordAt = (bar: number): Chord => FORM[Math.floor(bar / 8) % FORM.length]![bar % 8]!;
const melodyOf = createMelody({
  seed: 1207, chordAt, from: 72, scale: [0, 2, 4, 7, 9],              // five notes that always fit
  rhythms: [[0, 2, 3, 4, 6], [0, 3, 4, 6], [0, 2, 4, 5, 6], [0, 4, 6], [0, 1, 2, 4, 6], [0, 3, 6]],
});

// ── instruments ─────────────────────────────────────────────────────────────
/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['box', bar => {
    const [a, b, c] = chordAt(bar) as [number, number, number];
    const figure = bar % 2 ? [a, c, b + 12, c] : [a, b, c, b];
    return figure.map((n, k) => ({ at: at(bar, k * 2), voice: 'bell', pitch: 72 + n % 24, ms: 900, gain: k === 0 ? 0.52 : 0.36 }));
  }],
  ['bass', bar => {
    const root = 36 + chordAt(bar)[0]!;
    return [[0, root, 700, 0.5], [3, root, 220, 0.26], [4, root + 7 > 52 ? root - 5 : root + 7, 600, 0.4]].map(([e, pitch, ms, gain]) => ({ at: at(bar, e!), voice: 'bass', pitch: pitch!, ms: ms!, gain: gain! }));
  }],
  ['shaker', bar => [0, 1, 2, 3, 4, 5, 6, 7].map(e => ({ at: at(bar, e), voice: 'shaker', pitch: 0, ms: 60, gain: e % 2 ? 0.1 : 0.055 }))],
  ['chords', bar => [2, 6].flatMap(e => chordAt(bar).map(n => ({ at: at(bar, e), voice: 'pluck' as const, pitch: 60 + n, ms: 260, gain: 0.15 })))],
  ['melody', bar => melodyOf(bar).map(({ eighth, pitch, length }) => ({ at: at(bar, eighth), voice: 'flute', pitch, ms: length * EIGHTH * 0.92, gain: 0.27 }))],
  ['block', bar => [3, 6, 7].slice(0, 2 + bar % 2).map((e, k) => ({ at: at(bar, e), voice: 'block', pitch: 79 + (k % 2) * 5, ms: 70, gain: 0.13 }))],
  ['second', bar => melodyOf(bar).filter(n => n.eighth % 4 === 0).map(({ eighth, pitch, length }) => ({ at: at(bar, eighth), voice: 'pluck', pitch: nearestIn(chordAt(bar), pitch - 9), ms: length * EIGHTH, gain: 0.22 }))],
  ['pad', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'pad', pitch: 48 + n, ms: BAR_MS * 1.04, gain: 0.115 }))],
  ['drum', bar => [0, 4, ...(bar % 4 === 3 ? [6, 7] : [])].map(e => ({ at: at(bar, e), voice: 'drum', pitch: 0, ms: 220, gain: e < 6 ? 0.42 : 0.26 }))],
  ['sparkle', bar => [1, 5].map((e, k) => ({ at: at(bar, e), voice: 'bell', pitch: 84 + chordAt(bar)[(bar + k) % 3]! % 12, ms: 700, gain: 0.13 }))],
];

// ── finale ──────────────────────────────────────────────────────────────────
type Blow = readonly [eighth: number, pitches: readonly number[], length: number];
const FANFARE: readonly Blow[] = [
  [0, [60, 64, 67, 72], 3], [3, [67], 1], [4, [72], 1], [5, [76], 1], [6, [65, 69, 72, 77], 4], [10, [76], 1], [11, [74], 1],
  [12, [67, 71, 74, 79], 4], [16, [60, 64, 67, 76, 84], 9],
];
const RUN = [72, 74, 76, 79, 81, 84, 86, 88, 91, 96];
const RUN_GAP_MS = 85;

const FINALE: readonly Note[] = [
  ...FANFARE.flatMap(([e, pitches, length]) => pitches.map((pitch): Note => ({ at: e * EIGHTH, voice: 'brass', part: 'fanfare', pitch, ms: length * EIGHTH * 0.95, gain: 0.26 }))),
  ...FANFARE.map(([e, pitches]): Note => ({ at: e * EIGHTH, voice: 'bass', part: 'fanfare', pitch: 36 + pitches[0]! % 12, ms: 420, gain: 0.45 })),
  ...[0, 6, 12, 16].map((e): Note => ({ at: e * EIGHTH, voice: 'drum', part: 'fanfare', pitch: 0, ms: 300, gain: 0.55 })),
  ...RUN.map((pitch, k): Note => ({ at: 16 * EIGHTH + k * RUN_GAP_MS, voice: 'bell', part: 'fanfare', pitch, ms: 1_100, gain: 0.3 })),
].toSorted((a, b) => a.at - b.at);

export const finaleNotesBetween = (from: number, to: number): Note[] => finaleBetween(FINALE, from, to);

// ── the whole piece ─────────────────────────────────────────────────────────
const CHIME = [72, 76, 79, 84], CLIMB = { pitches: [67, 69, 71, 72, 74, 76, 77, 79, 81, 83], bass: 43 };
const THUD_GAP_MS = 450;

/** Leaves out landings that follow each other too quickly to be heard apart. */
function thinned(times: readonly number[]): number[] {
  let last = -Infinity;
  return times.filter(t => { if (t - last < THUD_GAP_MS) return false; last = t; return true; });
}


export interface CastleMusic {
  readonly durationMs: number;
  readonly chapterStarts: readonly number[];
  /** When stones land, as parts of the timer, in rising order. */
  readonly landings: readonly number[];
  /** Part of the timer at which the masons put down their hammers. */
  readonly hammerUntil: number;
}
export function castleMusic({ durationMs, chapterStarts, landings, hammerUntil }: CastleMusic): Score {
  return compose({
    durationMs, chapterStarts, band: BAND, climb: CLIMB, finale: FINALE,
    events: [
      ...chimes({ durationMs, chapterStarts }, CHIME),
      ...thinned(landings.map(l => l * durationMs)).map((t): Note => ({ at: t, voice: 'thud', part: 'stones', pitch: 0, ms: 120, gain: 0.13 })),
    ],
    everySecond: s => s * 1_000 < hammerUntil * durationMs ? { voice: 'clink', part: 'hammer', pitch: 0, ms: 90, gain: s % 4 === 0 ? 0.15 : 0.1 } : null,
  });
}
