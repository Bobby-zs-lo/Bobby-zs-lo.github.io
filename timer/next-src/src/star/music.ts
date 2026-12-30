// The music of The Star Keeper: one song for one life. A beat lasts a second and
// a bar four. A music box begins it for the child, and with every gem one voice
// joins. It is a song in G major; in autumn it turns to minor, in the last winter
// only its long notes are left, and the new star opens it into C major.
import { chimes, compose, type Note, type Part, type Score, type Voice } from '../audio/score.ts';
import { BAR_MS, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { BRIGHT_EVERY_MS } from './heaven.ts';
import { CHAPTERS, GEMS } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const G = [7, 11, 14], D = [2, 6, 9], EM = [4, 7, 11], C = [0, 4, 7], AM = [9, 12, 16], BM = [11, 14, 18], B = [11, 15, 18];
type Sung = readonly [beat: number, pitch: number, beats: number];
interface Age { readonly chords: readonly Chord[]; readonly song: readonly (readonly Sung[])[] }
/** Long, short, long: everybody who sings it begins like this. */
const call = (a: number, b: number, c: number): readonly Sung[] => [[0, a, 1.5], [1.5, b, 0.5], [2, c, 2]];
const steps = (...pitches: readonly number[]): readonly Sung[] => pitches.map((pitch, k) => [k, pitch, 1]);

const YOUTH: Age = { chords: [G, D, EM, C, G, C, AM, D], song: [call(74, 71, 79), call(78, 76, 74), call(71, 74, 76), steps(76, 74, 72, 71), call(74, 71, 79), call(81, 79, 76), steps(76, 72, 69, 72), [[0, 74, 3]]] };
const SUMMER: Age = { chords: [C, D, BM, EM, C, G, AM, D], song: [call(79, 76, 84), call(81, 79, 78), call(78, 74, 71), [[0, 76, 1], [1, 79, 1], [2, 83, 2]], call(84, 83, 79), call(79, 78, 74), steps(76, 74, 72, 69), call(74, 76, 78)] };
const AUTUMN: Age = { chords: [EM, C, G, D, AM, EM, C, B], song: [call(71, 67, 76), call(76, 74, 72), call(71, 72, 74), [[0, 74, 1], [1, 72, 1], [2, 69, 2]], call(72, 69, 76), call(76, 74, 71), steps(72, 71, 67, 64), [[0, 66, 3]]] };
const WINTER: Age = { chords: [EM, BM, C, G, AM, EM, B, EM], song: [[[0, 71, 3]], [[0, 74, 3]], [[0, 72, 3]], [[0, 71, 2], [2, 67, 2]], [[0, 69, 3]], [[0, 67, 2], [2, 71, 2]], [[0, 66, 3]], [[0, 64, 4]]] };
/** Which age each chapter sings. */
const AGES: readonly Age[] = [YOUTH, YOUTH, SUMMER, YOUTH, SUMMER, SUMMER, AUTUMN, AUTUMN, WINTER, WINTER];

const BEAT_MS = 1_000, HALF = 2, BEATS = 4, STEP_MS = BAR_MS / 8;

/** One half of a bar as the band asks for it: the age, its chord, and what is sung in this half. */
interface Here { readonly start: number; readonly second: boolean; readonly number: number; readonly winter: boolean; readonly chord: Chord; readonly sung: readonly Sung[] }
function songOf(durationMs: number): (bar: number) => Here {
  return bar => {
    const start = bar * BAR_MS, age = AGES[Math.min(CHAPTERS.length - 1, Math.max(0, CHAPTERS.findLastIndex(c => c.start * durationMs <= start)))]!, number = Math.floor(bar / HALF), second = bar % HALF === 1, k = number % age.chords.length, from = second ? BEATS / 2 : 0;
    return { start, second, number, winter: age === WINTER, chord: age.chords[k]!, sung: age.song[k]!.filter(([beat]) => beat >= from && beat < from + BEATS / 2).map(([beat, pitch, beats]) => [beat - from, pitch, beats]) };
  };
}

// ── instruments ─────────────────────────────────────────────────────────────
type Played = ReturnType<Player>[number];
const near = (chord: Chord, pitch: number): number => nearestIn(chord, pitch);
const on = (here: Here, beat: number, voice: Voice, pitch: number, ms: number, gain: number): Played => ({ at: here.start + beat * BEAT_MS, voice, pitch, ms, gain });
const sings = (here: Here, voice: Voice, shift: number, gain: number, share = 0.95): Played[] => here.sung.map(([beat, pitch, beats]) => on(here, beat, voice, pitch + shift, beats * BEAT_MS * share, gain));

/** The harp goes up and down over two octaves, eight notes in half a bar, four in winter. */
const WAVE = [43, 50, 55, 59, 62, 67, 62, 59] as const, HEART = [[0, 0.40], [0.25, 0.24], [1, 0.34], [1.25, 0.20]] as const;
const box = (here: Here): Played[] => [
  ...sings(here, 'bell', 12, 0.50, 1.4),
  ...[0, 0.5, 1, 1.5].filter(beat => !here.winter || beat % 1 === 0).map((beat, k) => on(here, beat, 'bell', near(here.chord, [67, 74, 71, 74][k]!), 900, k ? 0.22 : 0.31)),
];
const harp = (here: Here): Played[] => WAVE.flatMap((pitch, k) => here.winter && k % 2 ? [] : [on(here, k * STEP_MS / BEAT_MS, 'harp', near(here.chord, pitch + (here.second ? 5 : 0)), 1_300, k ? 0.24 : 0.34)]);
const piano = (here: Here): Played[] => [
  on(here, 0, 'piano', near([here.chord[0]!], 43), 2_200, 0.40),
  ...here.chord.map((tone, k) => on(here, 0.5 + k * STEP_MS / BEAT_MS, 'piano', near([tone], 62), 1_500, 0.22)),
  ...sings(here, 'piano', 0, 0.42, 1.5), ...(here.winter ? [] : sings(here, 'piano', -12, 0.26, 1.5)),
];
/** The deep voice moves where the song rests: from the third of the chord to its root. */
const cello = (here: Here): Played[] => [on(here, 0, 'cello', near([here.chord[here.second ? 0 : 1]!], 52), 1_250, 0.36), on(here, 1.25, 'cello', near([here.chord[here.second ? 2 : 0]!], 50), 720, 0.28)];
const held = (voice: Voice, around: number, gain: number) => (here: Here): Played[] => here.chord.map(tone => on(here, 0, voice, near([tone], around), BAR_MS * 0.99, gain));

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: (here: Here) => Played[]])[] = [
  ['box', box],
  ['harp', harp],
  ['melody', here => sings(here, 'flute', 0, here.winter ? 0.30 : 0.42)],
  ['bass', here => [on(here, 0, 'bass', near([here.chord[0]!], 40), 1_500, 0.55), on(here, 1.5, 'bass', near([here.chord[2]!], 43), 420, 0.30)]],
  ['chords', piano],
  ['pad', held('strings', 59, 0.17)],
  ['answer', cello],
  ['choir', held('choir', 64, 0.13)],
  ['heart', here => HEART.map(([beat, gain]) => on(here, beat, 'timpani', near([here.chord[0]!], 40), 620, gain))],
  ['bells', here => [on(here, 0, 'bell', near([here.chord[here.second ? 2 : 0]!], 55), 2_600, here.second ? 0.24 : 0.36)]],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
type SongAt = (ms: number) => Chord;
const SPARKS = [86, 91, 88, 95], RUN = [55, 59, 62, 67, 71, 74, 79, 83], RUN_MS = 70;
/** A gem begins to burn: a run up the harp and a deep bell. */
const gems = (durationMs: number, chordAt: SongAt): Note[] => Array.from({ length: GEMS }, (_, gem) => gem / GEMS * durationMs).flatMap((ms): Note[] => [
  { at: ms, voice: 'bell', part: 'gems', pitch: near(chordAt(ms), 48), ms: 2_800, gain: 0.30 },
  ...RUN.map((pitch, k): Note => ({ at: ms + k * RUN_MS, voice: 'harp', part: 'gems', pitch: near(chordAt(ms), pitch), ms: 1_100, gain: 0.10 + 0.012 * k })),
]);
/** A bright star comes out: two high notes. */
const stars = (durationMs: number, chordAt: SongAt): Note[] => Array.from({ length: Math.ceil(durationMs / BRIGHT_EVERY_MS) - 1 }, (_, k) => (k + 1) * BRIGHT_EVERY_MS)
  .flatMap(ms => [[0, 86, 0.15], [160, 98, 0.12]].map(([late, pitch, gain]): Note => ({ at: ms + late!, voice: 'bell', part: 'stars', pitch: near(chordAt(ms), pitch!), ms: 1_600, gain: gain! })));

// ── finale ──────────────────────────────────────────────────────────────────
/** The star has drawn itself together; now it opens. */
export const OPENS_MS = 1_400;
const UP = [48, 52, 55, 60, 64, 67, 72, 76, 79, 84, 88, 91, 96], HALF_BEAT = 500, REST_FROM_MS = 12_000, REST_EVERY_MS = 4_000, RESTS = 14;
const F = [5, 9, 12], WIDE = [48, 55, 60, 64, 67];
/** The song of the child once more, twice as fast and all in the light. */
const AGAIN = [[0, 79, 1.5], [1.5, 76, 0.5], [2, 84, 2], [4, 83, 1.5], [5.5, 81, 0.5], [6, 79, 2], [8, 81, 1.5], [9.5, 84, 0.5], [10, 88, 5]] as const, UNDER = [[0, C, 2_000], [4, G, 2_000], [8, F, 1_000], [10, C, 2_600]] as const;
const own = (voice: Voice, ms: number, pitch: number, long: number, gain: number): Note => ({ at: ms, voice, part: 'fanfare', pitch, ms: long, gain });
function finale(): Note[] {
  const sung = (beat: number): number => OPENS_MS + beat * HALF_BEAT;
  return [
    // a last breath: everything falls towards the middle
    own('timpani', 0, 43, 1_300, 0.55), own('gust', 60, 0, 1_500, 0.16), ...[50, 57, 62, 67].map(pitch => own('strings', 0, pitch, 1_250, 0.15)), ...UP.slice(0, 11).toReversed().map((pitch, k) => own('harp', 80 + k * 95, near(D, pitch), 700, 0.24 - 0.012 * k)),
    // and the new star opens
    own('timpani', OPENS_MS, 36, 2_200, 0.70), own('cymbal', OPENS_MS, 0, 2_600, 0.30), own('bell', OPENS_MS, 60, 4_000, 0.42), ...UP.map((pitch, k) => own('harp', OPENS_MS + k * 60, pitch, 1_800, 0.22 + 0.012 * k)),
    ...UNDER.flatMap(([beat, chord, long]) => [...WIDE.map(pitch => own('strings', sung(beat), near(chord, pitch), long, 0.15)), ...[60, 64, 67].map(pitch => own('choir', sung(beat), near(chord, pitch), long, 0.20)), own('bass', sung(beat), near([chord[0]!], 41), 1_400, 0.55)]),
    ...AGAIN.flatMap(([beat, pitch, beats]) => [own('brass', sung(beat), pitch - 12, beats * HALF_BEAT * 0.95, 0.26), own('bell', sung(beat), pitch, 1_600, 0.34), own('piano', sung(beat), pitch, 1_400, 0.38)]),
    own('timpani', sung(4), 43, 900, 0.40), own('timpani', sung(8), 41, 900, 0.40), own('timpani', sung(10), 36, 1_600, 0.55), own('cymbal', sung(10), 0, 1_800, 0.18),
    // later only the music box, as at the beginning
    ...Array.from({ length: RESTS }, (_, k): Note[] => [[0, 79], [750, 76], [1_000, k % 2 ? 83 : 84]].map(([late, pitch]) => own('bell', REST_FROM_MS + k * REST_EVERY_MS + late!, pitch!, 1_800, 0.17))).flat(),
  ].toSorted((a, b) => a.at - b.at);
}

const LEVEL = 0.49, CHIME = [74, 79, 83, 86], CLIMB = { pitches: [67, 69, 71, 72, 74, 76, 78, 79, 81, 83], bass: 43 };

export function starMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start), song = songOf(durationMs), chordAt = (ms: number): Chord => song(Math.floor(ms / BAR_MS)).chord;
  return compose({
    durationMs, chapterStarts, band: BAND.map(([part, play]) => [part, (bar: number) => play(song(bar))] as const), level: LEVEL, climb: CLIMB, finale: finale(),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...gems(durationMs, chordAt), ...stars(durationMs, chordAt)].filter(n => n.at < durationMs),
    everySecond: s => ({ voice: 'spark', part: 'sparks', pitch: near(chordAt(s * 1_000), SPARKS[s % SPARKS.length]!), ms: 700, gain: s % 2 ? 0.12 : 0.15 }),
  });
}
