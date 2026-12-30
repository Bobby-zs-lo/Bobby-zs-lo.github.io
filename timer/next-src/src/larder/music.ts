// The music of The Larder: a cosy evening in F major. A music box begins, and
// with every box that is empty one instrument more joins in. Every bite and
// every hop can be heard, and each little one gets a short lullaby,
// unless the last ten seconds have begun.
import { chimes, compose, type Note, type Part, type Score } from '../audio/score.ts';
import { at, BAR_MS, createMelody, EIGHTH, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { BUILD_UP_MS } from '../core/schedule.ts';
import { DOME_FROM_MS, DOME_MS, NAP_FROM_MS, PARTY_UNTIL_MS, pieceFrom, PIECE_MS, PIECES } from './finale.ts';
import { TRIP } from './lift.ts';
import { bedtimeOf, CHAPTERS, KIN, MEALS } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const F = [5, 9, 12], DM = [2, 5, 9], BB = [10, 14, 17], C = [0, 4, 7], AM = [9, 12, 16], GM = [7, 10, 14];
const VERSE: readonly Chord[] = [F, DM, BB, C, F, AM, BB, C];
const BRIDGE: readonly Chord[] = [BB, C, AM, DM, BB, GM, C, C];
const EVENING: readonly Chord[] = [DM, AM, BB, F, GM, DM, BB, C];
const FORM = [VERSE, VERSE, BRIDGE, VERSE, EVENING, BRIDGE] as const;

const chordAt = (bar: number): Chord => FORM[Math.floor(bar / 8) % FORM.length]![bar % 8]!;
const melodyOf = createMelody({ seed: 1887, chordAt, from: 72, scale: [0, 2, 5, 7, 9], rhythms: [[0, 2, 3, 4], [0, 3, 4, 6], [0, 2, 4, 6], [0, 4], [0, 3, 6], [0, 2, 4, 5, 6]] });

// ── instruments ─────────────────────────────────────────────────────────────
const BOX = [0, 2, 1, 2, 0, 2, 1, 2], STRUM = [2, 3, 6, 7];
/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['box', bar => {
    const notes = chordAt(bar).map(n => nearestIn([n], 77)).toSorted((a, b) => a - b);
    return BOX.map((step, e) => ({ at: at(bar, e), voice: 'bell', pitch: notes[step]!, ms: 900, gain: e % 4 === 0 ? 0.42 : 0.25 }));
  }],
  ['bass', bar => {
    const root = nearestIn([chordAt(bar)[0]!], 41), fifth = nearestIn([chordAt(bar)[2]!], 41);
    return [[0, root, 0.62], [4, fifth, 0.46], ...(bar % 4 === 3 ? [[6, root, 0.36]] : [])].map(([e, pitch, gain]) => ({ at: at(bar, e!), voice: 'bass', pitch: pitch!, ms: 420, gain: gain! }));
  }],
  ['chords', bar => STRUM.flatMap(e => chordAt(bar).map((n, k) => ({ at: at(bar, e) + k * 14, voice: 'pluck' as const, pitch: nearestIn([n], 65), ms: 260, gain: e % 4 === 2 ? 0.20 : 0.12 })))],
  ['melody', bar => melodyOf(bar).map(({ eighth, pitch, length }) => ({ at: at(bar, eighth), voice: 'flute', pitch, ms: length * EIGHTH * 0.94, gain: 0.44 }))],
  ['shaker', bar => [0, 1, 2, 3, 4, 5, 6, 7].map(e => ({ at: at(bar, e), voice: 'shaker', pitch: 0, ms: 60, gain: e % 2 ? 0.055 : 0.025 }))],
  ['block', bar => [[2, 72], [6, 67], ...(bar % 2 ? [[7, 72]] : [])].map(([e, pitch]) => ({ at: at(bar, e!), voice: 'block', pitch: pitch!, ms: 70, gain: 0.17 }))],
  ['pad', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'strings', pitch: nearestIn([n], 58), ms: BAR_MS * 0.98, gain: 0.14 }))],
  ['answer', bar => melodyOf(bar).slice(-1).map(({ pitch }) => ({ at: at(bar, 7), voice: 'pluck', pitch: nearestIn(chordAt(bar), pitch + 12), ms: 400, gain: 0.24 }))],
  ['harp', bar => {
    const [a, b, c] = chordAt(bar).map(n => n % 12) as [number, number, number];
    return [a, b, c, a, b].map((n, k) => ({ at: at(bar, 0) + k * 62, voice: 'harp', pitch: nearestIn([n], 56 + k * 5), ms: 1_500, gain: 0.30 }));
  }],
  ['choir', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'choir', pitch: nearestIn([n], 62), ms: BAR_MS * 1.05, gain: 0.10 }))],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const LULLABY = [81, 79, 77, 72], SNORE_MS = 900;
const hops = (durationMs: number): Note[] => Array.from({ length: MEALS }, (_, m): Note => ({ at: m * durationMs / MEALS, voice: 'pop', part: 'foods', pitch: 65 + [0, 4, 7][m % 3]!, ms: 190, gain: 0.30 }));
function bedtimes(durationMs: number): Note[] {
  return KIN.flatMap((_, k): Note[] => {
    const { from, lasts } = bedtimeOf(k, durationMs), bed = from + TRIP.bed * lasts;
    if (bed > durationMs - BUILD_UP_MS) return [];
    return [
      { at: from + TRIP.out * lasts, voice: 'squeak', part: 'mice', pitch: 86 - k % 3 * 2, ms: 160, gain: 0.16 },
      ...LULLABY.map((pitch, i): Note => ({ at: bed + i * 230, voice: 'bell', part: 'mice', pitch, ms: 1_200, gain: 0.26 - 0.03 * i })),
      { at: bed + 1_300, voice: 'snore', part: 'mice', pitch: 45, ms: SNORE_MS, gain: 0.10 },
    ];
  });
}

// ── finale ──────────────────────────────────────────────────────────────────
type Blow = readonly [ms: number, pitches: readonly number[], length: number];
/** The dome lifts over a rising chord, then a small dance; the alarm joins it in C. */
const DANCE: readonly Blow[] = [[DOME_FROM_MS + DOME_MS, [53, 60, 65, 69, 72], 700], [2_600, [58, 62, 65, 70, 74], 450], [3_100, [60, 64, 67, 72, 76], 450], [3_600, [53, 65, 69, 72, 77], 900], [4_600, [58, 65, 70, 74], 450], [5_100, [55, 62, 67, 70, 74], 450], [5_600, [60, 64, 67, 72, 76], 1_200]];
const RISING = [60, 64, 67, 70, 72, 76, 79, 82, 84], CHEERS = 7, SNORES = 14, SNORE_EVERY_MS = 4_000;

function finale(): Note[] {
  const seconds = Array.from({ length: PARTY_UNTIL_MS / 1_000 }, (_, s) => s * 1_000);
  return [
    ...RISING.map((pitch, k): Note => ({ at: DOME_FROM_MS + k * DOME_MS / RISING.length, voice: 'harp', part: 'fanfare', pitch, ms: 1_200, gain: 0.40 })),
    ...DANCE.flatMap(([ms, pitches, length]) => pitches.map((pitch): Note => ({ at: ms, voice: 'brass', part: 'fanfare', pitch, ms: length, gain: 0.17 }))),
    ...DANCE.flatMap(([ms, pitches]) => [0, 1, 2].map((k): Note => ({ at: ms + k * 90, voice: 'bell', part: 'fanfare', pitch: pitches[pitches.length - 1]! + [0, 5, 12][k]!, ms: 800, gain: 0.26 }))).filter(n => F_MAJOR.has(n.pitch % 12)),
    ...DANCE.map(([ms]): Note => ({ at: ms, voice: 'drum', part: 'fanfare', pitch: 0, ms: 240, gain: 0.42 })),
    ...Array.from({ length: CHEERS }, (_, k): Note => ({ at: 800 + k * 190, voice: 'squeak', part: 'mice', pitch: [84, 88, 86, 91, 89, 84, 93][k]!, ms: 190, gain: 0.22 })),
    ...Array.from({ length: PIECES }, (_, k): Note => ({ at: pieceFrom(k) + PIECE_MS, voice: 'pop', part: 'foods', pitch: 72 + [0, 4, 5, 9, 12][k % 5]!, ms: 180, gain: 0.26 })),
    ...seconds.filter(ms => ms > pieceFrom(1) + PIECE_MS).map((ms): Note => ({ at: ms, voice: 'munch', part: 'bites', pitch: 0, ms: 150, gain: 0.16 })),
    ...Array.from({ length: SNORES }, (_, k): Note => ({ at: NAP_FROM_MS + 1_200 + k * SNORE_EVERY_MS, voice: 'snore', part: 'mice', pitch: 41, ms: 1_700, gain: 0.16 })),
  ].toSorted((a, b) => a.at - b.at);
}
const F_MAJOR = new Set([5, 7, 9, 10, 0, 2, 4]);

const LEVEL = 0.62, CHIME = [77, 81, 84, 89], CLIMB = { pitches: [65, 67, 69, 70, 72, 74, 76, 77, 79, 81], bass: 41 };

export function larderMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND, level: LEVEL, climb: CLIMB, finale: finale(), events: [...chimes({ durationMs, chapterStarts }, CHIME), ...hops(durationMs), ...bedtimes(durationMs)],
    everySecond: s => ({ voice: 'munch', part: 'bites', pitch: 0, ms: 150, gain: s % 2 ? 0.20 : 0.25 }),
  });
}
