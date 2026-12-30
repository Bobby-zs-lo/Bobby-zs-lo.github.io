// The music of the duel: a battle in A minor at 120 beats per minute, so that
// every blow falls on a beat. Drums and a galloping bass begin, and with every
// chapter one instrument joins. A blade rings every second, a heavy blow lands
// every ten. At zero: one cut, silence, and then the theme in C major.
import { chimes, compose, type Note, type Part, type Score, type Voice } from '../audio/score.ts';
import { BAR_MS, createMelody, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { SECOND_MS } from '../core/pace.ts';
import { randomAt } from '../core/rng.ts';
import { CHAPTERS, ROUND_MS } from './story.ts';

// ── harmony and theme ───────────────────────────────────────────────────────
const AM = [9, 12, 16], F = [5, 9, 12], C = [0, 4, 7], G = [7, 11, 14], E = [4, 8, 11], EM = [4, 7, 11];
const CHORDS: readonly Chord[] = [AM, F, C, G, AM, F, G, E, F, G, EM, AM, F, G, AM, AM];
const chordAt = (bar: number): Chord => CHORDS[bar % CHORDS.length]!;
type Sung = readonly [eighth: number, pitch: number, length: number];
/** Sixteen bars: it calls twice, and then it climbs. */
const THEME: readonly (readonly Sung[])[] = [
  [[0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 74, 2]], [[0, 72, 3], [3, 69, 3], [6, 69, 1], [7, 71, 1]], [[0, 72, 3], [3, 74, 1], [4, 76, 2], [6, 79, 2]], [[0, 74, 6], [6, 71, 1], [7, 74, 1]],
  [[0, 76, 3], [3, 74, 1], [4, 72, 2], [6, 76, 2]], [[0, 77, 3], [3, 76, 1], [4, 74, 2], [6, 72, 2]], [[0, 74, 3], [3, 76, 1], [4, 79, 2], [6, 74, 2]], [[0, 76, 2], [2, 80, 2], [4, 83, 4]],
  [[0, 84, 3], [3, 83, 1], [4, 81, 2], [6, 79, 2]], [[0, 83, 3], [3, 81, 1], [4, 79, 4]], [[0, 79, 2], [2, 76, 1], [3, 79, 3], [6, 83, 2]], [[0, 81, 6], [6, 76, 1], [7, 79, 1]],
  [[0, 81, 3], [3, 79, 1], [4, 77, 2], [6, 81, 2]], [[0, 83, 3], [3, 81, 1], [4, 83, 2], [6, 86, 2]], [[0, 88, 3], [3, 84, 1], [4, 81, 4]], [[0, 76, 2], [2, 74, 2], [4, 72, 2], [6, 71, 2]],
];
/** Every other time the guitar plays freely over the same chords. */
const free = createMelody({ seed: 5_100, chordAt, scale: [0, 3, 5, 7, 10], from: 69, rhythms: [[0, 1, 2, 3, 4, 6], [0, 2, 3, 4, 5, 6, 7], [0, 1, 2, 4, 5, 6], [0, 3, 4, 6, 7]], cadence: [0, 2, 3, 4] });
const themeAt = (bar: number): readonly Sung[] => THEME[bar % THEME.length]!;
const sungAt = (bar: number): readonly Sung[] => Math.floor(bar / THEME.length) % 2 === 0 ? themeAt(bar) : free(bar).map(({ eighth, pitch, length }) => [eighth, pitch, length] as const);

// ── instruments ─────────────────────────────────────────────────────────────
type Played = ReturnType<Player>[number];
const EIGHTH = BAR_MS / 8, SIXTEENTH = BAR_MS / 16;
const on = (bar: number, sixteenth: number, voice: Voice, pitch: number, ms: number, gain: number): Played => ({ at: bar * BAR_MS + sixteenth * SIXTEENTH, voice, pitch, ms, gain });
const root = (bar: number, around: number): number => nearestIn([chordAt(bar)[0]!], around);
/** One long and two short: like hooves. */
const GALLOP = [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15] as const, KICKS = [0, 4, 6, 8, 12] as const, SNARES = [4, 12] as const;
const lastOfFour = (bar: number): boolean => bar % 4 === 3;
const drums: Player = bar => [
  ...KICKS.map((s, k) => on(bar, s, 'drum', 0, 190, k === 2 ? 0.42 : 0.68)), ...SNARES.map(s => on(bar, s, 'snare', 0, 170, 0.42)),
  ...(lastOfFour(bar) ? [13, 14, 15].map((s, k) => on(bar, s, 'snare', 0, 120, 0.20 + 0.07 * k)) : []),
  ...GALLOP.filter((_, k) => k % 3 !== 2).map((s, k) => on(bar, s, 'bass', root(bar, 38), k % 2 ? 110 : 200, k % 2 ? 0.40 : 0.58)),
];
const hooves: Player = bar => GALLOP.map((s, k) => on(bar, s, 'strings', nearestIn(chordAt(bar), [57, 57, 64, 57, 57, 69, 57, 57, 64, 57, 64, 69][k]!), k % 3 ? 120 : 210, k % 3 ? 0.20 : 0.30));
const lead: Player = bar => sungAt(bar).map(([eighth, pitch, length]) => on(bar, eighth * 2, 'lead', pitch, length * EIGHTH * 0.96, 0.40));
const below: Player = bar => sungAt(bar).map(([eighth, pitch, length]) => on(bar, eighth * 2, 'lead', nearestIn(chordAt(bar), pitch - 5), length * EIGHTH * 0.92, 0.24));
const steel: Player = bar => [...Array.from({ length: 8 }, (_, k) => on(bar, k * 2, 'shaker', 0, k % 2 ? 90 : 45, k % 2 ? 0.17 : 0.10)), ...(bar % 8 === 0 ? [on(bar, 0, 'cymbal', 0, 1_500, 0.22)] : [])];
const stabs: Player = bar => ([[0, 330], [3, 170], [6, 170], ...(bar % 2 ? [[10, 170], [12, 420]] : [])] as const).flatMap(([s, ms]) => chordAt(bar).map(tone => on(bar, s!, 'brass', nearestIn([tone], 62), ms!, 0.21)));
const choir: Player = bar => [...chordAt(bar).map(tone => on(bar, 0, 'choir', nearestIn([tone], 65), BAR_MS * 0.99, 0.20)), on(bar, 0, 'choir', root(bar, 48), BAR_MS * 0.99, 0.20)];
const giants: Player = bar => ([[0, 0.50], [3, 0.30], [6, 0.38], [8, 0.46], [11, 0.30], [14, 0.34]] as const).map(([s, gain]) => on(bar, s, 'tanggu', root(bar, 40), 330, gain));
const RUN = [0, 1, 2, 1, 3, 2, 1, 2] as const;
const run: Player = bar => { const [a, b, c] = chordAt(bar) as readonly [number, number, number], tones = [a, b, c, a + 12]; return Array.from({ length: 16 }, (_, s) => on(bar, s, 'pluck', nearestIn([tones[RUN[s % 8]!]! % 12], RUN[s % 8] === 3 ? 84 : 76 + (s >= 8 ? 4 : 0)), 110, s % 4 ? 0.13 : 0.19)); };
const bells: Player = bar => [on(bar, 0, 'bell', root(bar, 57), 1_900, 0.34), on(bar, 8, 'bell', nearestIn([chordAt(bar)[2]!], 64), 900, 0.20)];

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['drum', drums], ['pulse', hooves], ['melody', lead], ['shaker', steel], ['chords', stabs], ['choir', choir], ['second', below], ['hammer', giants], ['harp', run], ['bells', bells],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const single = (ms: number, voice: Voice, part: Part, pitch: number, long: number, gain: number): Note => ({ at: ms, voice, part, pitch, ms: long, gain });
/** Every technique ends with a blow that shakes the arena. */
const blows = (durationMs: number): Note[] => Array.from({ length: Math.ceil(durationMs / ROUND_MS) - 1 }, (_, k) => (k + 1) * ROUND_MS).flatMap(ms => [single(ms, 'slam', 'blows', 0, 1_150, 0.46), single(ms, 'cymbal', 'blows', 0, 900, 0.13), single(ms + 40, 'shing', 'blows', 81, 700, 0.10)]);
/** With every new chapter the giant loses something, and does not like it. */
const roars = (durationMs: number): Note[] => CHAPTERS.slice(1).map(({ start }) => single(start * durationMs, 'growl', 'roars', 0, 1_900, 0.34));
const SWORDS_FLY = 9, BREATH_MS = 9_600;
/** The last seconds: a heart, a held note, and one sword of light after the other. */
const lastSeconds = (durationMs: number): Note[] => [
  ...Array.from({ length: SWORDS_FLY }, (_, k) => durationMs - (SWORDS_FLY - k) * SECOND_MS).flatMap((ms, k) => [
    single(ms, 'shing', 'swords', nearestIn(k % 2 ? E : AM, 76 + k), 800, 0.22 + 0.012 * k), single(ms - 300, 'gust', 'swords', 0, 320, 0.10), single(ms, 'tanggu', 'swords', 40, 420, 0.40 + 0.02 * k), single(ms + 250, 'tanggu', 'swords', 40, 300, 0.22 + 0.02 * k),
  ]),
  ...[40, 52, 59, 64].map(pitch => single(durationMs - BREATH_MS, 'choir', 'swords', pitch, BREATH_MS - 200, 0.17)),
  ...Array.from({ length: 8 }, (_, k) => single(durationMs - 1_000 + k * SIXTEENTH, 'snare', 'swords', 0, 110, 0.10 + 0.035 * k)),
];

// ── finale ──────────────────────────────────────────────────────────────────
/** So long after the cut nothing happens. Then the giant breaks in two. */
export const BREAKS_MS = 1_200;
const own = (ms: number, voice: Voice, pitch: number, long: number, gain: number): Note => single(ms, voice, 'fanfare', pitch, long, gain);
/** The theme once more, in the light: beat, pitch and beats. */
const AGAIN = [[0, 84, 1.5], [1.5, 83, 0.5], [2, 81, 1], [3, 79, 1], [4, 83, 1.5], [5.5, 84, 0.5], [6, 86, 2], [8, 88, 5]] as const, UNDER = [[0, F, 1_900], [4, G, 1_900], [8, C, 3_400]] as const;
const BEAT_MS = 500, REST_FROM_MS = 12_000, REST_EVERY_MS = 4_000, RESTS = 14;
function finale(): Note[] {
  const sung = (beat: number): number => BREAKS_MS + beat * BEAT_MS;
  return [
    own(0, 'blade', 93, 900, 0.50), own(30, 'shing', 88, 1_100, 0.32),
    own(BREAKS_MS, 'slam', 0, 1_900, 0.70), own(BREAKS_MS, 'timpani', 41, 2_000, 0.50), own(BREAKS_MS, 'cymbal', 0, 2_400, 0.30), own(BREAKS_MS + 80, 'growl', 0, 2_600, 0.26),
    ...UNDER.flatMap(([beat, chord, long]) => [...[53, 60, 64, 69].map(pitch => own(sung(beat), 'strings', nearestIn(chord, pitch), long, 0.15)), ...[60, 65, 69].map(pitch => own(sung(beat), 'choir', nearestIn(chord, pitch), long, 0.22)), ...[57, 62].map(pitch => own(sung(beat), 'brass', nearestIn(chord, pitch), long, 0.18)), own(sung(beat), 'bass', nearestIn([chord[0]!], 41), 1_500, 0.55)]),
    ...AGAIN.map(([beat, pitch, beats]) => own(sung(beat), 'lead', pitch, beats * BEAT_MS * 0.96, 0.34)), ...AGAIN.map(([beat, pitch]) => own(sung(beat), 'bell', pitch, 1_500, 0.24)),
    ...[0, 2, 4, 6].map(beat => own(sung(beat), 'drum', 0, 200, 0.55)), ...[1, 3, 5, 7].map(beat => own(sung(beat), 'snare', 0, 170, 0.34)), own(sung(8), 'timpani', 36, 2_200, 0.60), own(sung(8), 'cymbal', 0, 2_000, 0.24),
    // later only a few bells in the morning
    ...Array.from({ length: RESTS }, (_, k): Note[] => [[0, 76], [500, 79], [1_000, randomAt(5_200, k) > 0.5 ? 84 : 83]].map(([late, pitch]) => own(REST_FROM_MS + k * REST_EVERY_MS + late!, 'bell', pitch!, 1_900, 0.15))).flat(),
  ].toSorted((a, b) => a.at - b.at);
}

const LEVEL = 0.50, CHIME = [69, 76, 81, 88], CLIMB = { pitches: [67, 69, 71, 72, 74, 76, 77, 79, 81, 83], bass: 40 };
/** The blade never rings the same way twice in a row. */
const RINGS = [81, 88, 84, 91, 83, 86] as const;

export function duelMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND, level: LEVEL, climb: CLIMB, finale: finale(),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...blows(durationMs), ...roars(durationMs), ...lastSeconds(durationMs)].filter(n => n.at >= 0 && n.at < durationMs),
    everySecond: s => ({ voice: 'blade', part: 'blades', pitch: RINGS[s % RINGS.length]!, ms: 330, gain: s % 2 ? 0.15 : 0.19 }),
  });
}
