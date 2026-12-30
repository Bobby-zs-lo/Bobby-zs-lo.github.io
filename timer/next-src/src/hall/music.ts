// The music of the hall, counted from the touch on the doors. The film has its own piece, which follows
// what can be seen; then the hall goes on quietly, for as long as somebody looks at the windows.
import { randomAt } from '../core/rng.ts';
import type { Note, Part, Score, Voice } from '../audio/score.ts';
import { BAR_MS, createMelody, EIGHTH, nearestIn, type Chord } from '../audio/tune.ts';
import { BEATS, candlesAt, FILM_MS, visitorAt } from './film.ts';

const note = (at: number, voice: Voice, part: Part, pitch: number, ms: number, gain: number): Note => ({ at, voice, part, pitch, ms, gain });
const chord = (at: number, voice: Voice, part: Part, pitches: readonly number[], ms: number, gain: number): Note[] => pitches.map(p => note(at, voice, part, p, ms, gain));
const D = [2, 6, 9], EM = [4, 7, 11], G = [7, 11, 14], A = [9, 13, 16], BM = [11, 14, 18];
const D_MAJOR = [2, 4, 6, 7, 9, 11, 13], FIVE = [2, 4, 6, 9, 11];
/** The n-th step of a scale, counted from a C. */
const step = (scale: readonly number[], n: number, from: number): number => from + Math.floor(n / scale.length) * 12 + scale[n % scale.length]!;

// ── the film ────────────────────────────────────────────────────────────────
const METRES_PER_STEP = 0.875, LOOK_MS = 10;       // half a round of the walk in scene/visitor.ts
const STEP_MS = 320;                         // while nobody is looking the visitor hurries; that must not be heard
function steps(): Note[] {
  const all: Note[] = [];
  let last = visitorAt(0).far, stepped = -STEP_MS;
  for (let ms = LOOK_MS; ms < FILM_MS; ms += LOOK_MS) {
    const { far, walking } = visitorAt(ms), at = far / METRES_PER_STEP;
    if (Math.floor(at) !== Math.floor(last / METRES_PER_STEP) && walking > 0.05 && ms - stepped >= STEP_MS) {
      stepped = ms;
      const left = Math.floor(at) % 2;
      all.push(note(ms, 'block', 'steps', left ? 43 : 45, 90, 0.10 * walking), note(ms, 'thud', 'steps', 0, 110, 0.09 * walking));
    }
    last = far;
  }
  return all;
}
function doors(): Note[] {
  const roll = Array.from({ length: 13 }, (_, k) => note(BEATS.push + 130 + k * 125, 'timpani', 'doors', k % 2 ? 38 : 33, 500, 0.05 + 0.022 * k));
  return [
    note(BEATS.push, 'creak', 'doors', 29, 1_900, 0.42), ...roll,
    ...chord(300, 'strings', 'doors', [38, 45], BEATS.swing - 300, 0.12), ...chord(BEATS.push, 'choir', 'doors', [50, 57], 1_800, 0.10),
    note(BEATS.swing, 'slam', 'doors', 0, 1_500, 0.42), note(BEATS.swing, 'gust', 'doors', 0, 2_600, 0.34), note(BEATS.swing + 180, 'creak', 'doors', 33, 1_700, 0.30),
    ...chord(BEATS.swing, 'choir', 'choir', [57, 61, 64, 69], 2_050, 0.15), ...chord(BEATS.swing, 'strings', 'chords', [45, 57, 64], 2_000, 0.17), note(BEATS.swing, 'timpani', 'pulse', 45, 1_200, 0.34),
  ];
}
function flames(): Note[] {
  const count = 22, reach = candlesAt(BEATS.candles + 4_600);
  const lit = (share: number): number => { let ms: number = BEATS.candles; while (candlesAt(ms) < share * reach) ms += LOOK_MS; return ms; };
  return Array.from({ length: count }, (_, k) => note(lit((k + 0.5) / count), 'spark', 'candles', step(FIVE, 4 + Math.floor(k * 0.62), 60), 800, 0.10));
}
type Sung = readonly [beat: number, pitch: number, beats: number];
const BEAT = BAR_MS / 4;
/** The hall opens: five bars, one for every chord. */
const THEME: readonly (readonly [chord: Chord, bass: number, melody: readonly Sung[]])[] = [
  [D, 38, [[0, 74, 2], [2, 76, 1], [3, 78, 1]]], [G, 43, [[0, 79, 1.5], [1.5, 78, 0.5], [2, 76, 1], [3, 74, 1]]],
  [BM, 35, [[0, 78, 2], [2, 74, 2]]], [A, 33, [[0, 76, 3], [3, 73, 1]]],
];
function theme(): Note[] {
  const call = [note(BEATS.wide - 2 * EIGHTH, 'brass', 'melody', 69, 240, 0.30), note(BEATS.wide - EIGHTH, 'brass', 'melody', 73, 240, 0.32)];
  return [...call, ...THEME.flatMap(([c, bass, melody], bar): Note[] => {
    const from = BEATS.wide + bar * BAR_MS, fades = 1 - bar * 0.17;
    return [
      ...chord(from, 'choir', 'choir', c.map(p => 60 + p), BAR_MS + 100, 0.15 * fades), ...chord(from, 'strings', 'chords', c.map(p => 48 + p), BAR_MS + 60, 0.15 * fades),
      note(from, 'cello', 'bass', bass, BAR_MS, 0.32 * fades), note(from, 'timpani', 'pulse', bass, 1_300, 0.46 * fades),
      ...melody.flatMap(([beat, pitch, beats]) => [note(from + beat * BEAT, 'brass', 'melody', pitch, beats * BEAT - 30, 0.40 * fades), note(from + beat * BEAT, 'strings', 'melody', pitch, beats * BEAT, 0.24 * fades)]),
      ...Array.from({ length: 8 }, (_, k) => note(from + k * EIGHTH, 'harp', 'harp', nearestIn(c, 57 + k * 4), 900, 0.17 * fades)),
    ];
  }), note(BEATS.wide, 'cymbal', 'cymbals', 0, 2_400, 0.26)];
}
/** The great lamp catches light from its lowest ring to its sun. */
const lamp = (): Note[] => [
  ...[74, 78, 81, 86, 90, 93].map((p, k) => note(BEATS.lamp + k * 75, 'crystal', 'lamps', p, 1_900, 0.13)),
  note(BEATS.lamp, 'shing', 'lamps', 74, 1_800, 0.09), ...chord(BEATS.lamp + 520, 'bell', 'lamps', [86, 90], 1_600, 0.17),
];

// ── the hall afterwards ─────────────────────────────────────────────────────
const CALM_MS = 13_000, CHORD_BARS = 2, SECTION = 8;
const ROUND: readonly (readonly [Chord, bass: number])[] = [[D, 38], [BM, 35], [G, 43], [A, 45], [D, 42], [EM, 40], [G, 43], [A, 45]];
const harmony = (bar: number) => ROUND[Math.floor(bar / CHORD_BARS) % ROUND.length]!;
const sing = createMelody({ seed: 4_711, chordAt: bar => harmony(bar)[0], scale: D_MAJOR, from: 60, rhythms: [[0, 4], [0, 3, 4], [0, 6], [0, 4, 6], [0]], cadence: [0] });

/** One bar of two seconds. The harp always plays; a voice comes and goes every sixteen seconds. */
function calm(bar: number): Note[] {
  const from = CALM_MS + bar * BAR_MS, [c, bass] = harmony(bar), section = Math.floor(bar / SECTION) % 4, notes: Note[] = [];
  if (bar % CHORD_BARS === 0) {
    const long = CHORD_BARS * BAR_MS;
    notes.push(...chord(from, 'choir', 'choir', c.map(p => 60 + p), long + 200, 0.050), ...chord(from, 'strings', 'chords', [48 + c[0]!, 48 + c[2]!], long + 100, 0.040), note(from, 'cello', 'bass', bass, long, 0.11));
  }
  for (let k = 0; k < 8; k++) {
    if (k % 4 !== 0 && randomAt(911 + bar, k) < 0.34) continue;
    notes.push(note(from + k * EIGHTH, 'harp', 'harp', nearestIn(c, 50 + [0, 7, 12, 16, 19, 24, 19, 12][k]! + (randomAt(77 + bar, k) < 0.3 ? 5 : 0)), 1_300, k === 0 ? 0.17 : 0.115));
  }
  if (section === 1 || section === 3) for (const { eighth, pitch, length } of sing(bar)) notes.push(note(from + eighth * EIGHTH, section === 1 ? 'flute' : 'violin', 'melody', pitch, length * EIGHTH - 20, section === 1 ? 0.15 : 0.085));
  if (section === 2 && bar % 2 === 1) notes.push(note(from + 4 * EIGHTH, 'bell', 'bells', nearestIn(c, 84), 1_800, 0.075));
  return notes;
}

export function hallMusic(): Score {
  const film = [...steps(), ...doors(), ...flames(), ...theme(), ...lamp()].toSorted((a, b) => a.at - b.at);
  return {
    between(from, to) {
      const quiet: Note[] = [];
      for (let bar = Math.max(0, Math.floor((from - CALM_MS) / BAR_MS)); CALM_MS + bar * BAR_MS < to; bar++) quiet.push(...calm(bar));
      return [...film, ...quiet].filter(n => n.at >= from && n.at < to);
    },
  };
}

// ── single sounds, played by the touch itself ───────────────────────────────
/** A hand on bronze. */
export const KNOCK: readonly Note[] = [note(0, 'thud', 'doors', 0, 240, 0.34), note(0, 'gong', 'doors', 38, 2_600, 0.13), note(40, 'timpani', 'doors', 38, 900, 0.22)];
/** Every window has a note of its own. */
export const windowNote = (window: number): readonly Note[] => { const p = step(FIVE, window, 72); return [note(0, 'harp', 'harp', p, 1_100, 0.30), note(70, 'spark', 'sparkle', p + 12, 900, 0.07)]; };
/** The panes part, and one goes through the light. */
export const ENTERING: readonly Note[] = [
  ...Array.from({ length: 11 }, (_, k) => note(30 + k * 52, 'crystal', 'pieces', step(FIVE, 3 + Math.floor(randomAt(5, k) * 9), 72), 900, 0.17)),
  note(0, 'gust', 'wings', 0, 1_500, 0.36), note(120, 'shing', 'lamps', 74, 1_700, 0.14), ...chord(100, 'choir', 'choir', [62, 66, 69, 74], 1_700, 0.12), note(0, 'timpani', 'pulse', 38, 1_200, 0.26),
];
