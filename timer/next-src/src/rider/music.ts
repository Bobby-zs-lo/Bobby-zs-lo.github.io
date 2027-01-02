// The music of The Hour Rider: a gallop in E minor, two strides to the second.
// Every age brings its own instrument, and they grow older on the way: a
// synthesizer in the last city, a piano, a violin, a horn, a harp, a lute of
// the desert, bells of ice, drums, voices, and at last all strings at once. At
// zero the hooves slow down, he rears, and where the lance meets the first star
// the song comes home in E major.
import { chimes, compose, type Note, type Part, type Score, type Voice } from '../audio/score.ts';
import { at, BAR_MS, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { REARS_MS, TOUCH_MS } from './finale.ts';
import { CHAPTERS, gatesBetween } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const EM = [4, 7, 11], C = [0, 4, 7], G = [7, 11, 14], D = [2, 6, 9], AM = [9, 12, 16], BM = [11, 14, 18], B = [11, 15, 18];
type Sung = readonly [eighth: number, pitch: number, long: number];
/** Sixteen bars of eight quavers: he sets out, climbs, looks far over the land, and rides on. */
const CHORDS: readonly Chord[] = [EM, C, G, D, EM, C, AM, B, C, D, EM, G, AM, BM, C, B];
const SONG: readonly (readonly Sung[])[] = [
  [[0, 71, 3], [3, 76, 1], [4, 78, 2], [6, 79, 2]], [[0, 79, 3], [3, 78, 1], [4, 76, 4]], [[0, 74, 3], [3, 79, 1], [4, 83, 3], [7, 81, 1]], [[0, 78, 6], [6, 74, 1], [7, 76, 1]],
  [[0, 71, 3], [3, 76, 1], [4, 78, 2], [6, 79, 2]], [[0, 84, 3], [3, 83, 1], [4, 79, 4]], [[0, 81, 3], [3, 79, 1], [4, 76, 2], [6, 72, 2]], [[0, 75, 6], [6, 71, 2]],
  [[0, 76, 2], [2, 79, 2], [4, 84, 4]], [[0, 86, 3], [3, 84, 1], [4, 81, 2], [6, 78, 2]], [[0, 83, 6], [6, 79, 1], [7, 81, 1]], [[0, 83, 3], [3, 86, 1], [4, 83, 2], [6, 79, 2]],
  [[0, 81, 3], [3, 83, 1], [4, 84, 2], [6, 81, 2]], [[0, 78, 3], [3, 81, 1], [4, 83, 4]], [[0, 79, 3], [3, 76, 1], [4, 72, 2], [6, 76, 2]], [[0, 75, 3], [3, 78, 1], [4, 83, 4]],
];
const QUAVER_MS = BAR_MS / 8, chordOf = (bar: number): Chord => CHORDS[bar % CHORDS.length]!, songOf = (bar: number): readonly Sung[] => SONG[bar % SONG.length]!, chordAt = (ms: number): Chord => chordOf(Math.max(0, Math.floor(ms / BAR_MS)));

// ── instruments ─────────────────────────────────────────────────────────────
type Played = ReturnType<Player>[number];
/** One note at an eighth of a bar; halves are sixteenths. */
const on = (bar: number, eighth: number, voice: Voice, pitch: number, ms: number, gain: number): Played => ({ at: at(bar, eighth), voice, pitch, ms, gain });
const near = (bar: number, pitch: number): number => nearestIn(chordOf(bar), pitch), root = (bar: number, around: number): number => nearestIn([chordOf(bar)[0]!], around);
const sings = (bar: number, voice: Voice, shift: number, gain: number): Played[] => songOf(bar).map(([eighth, pitch, long]) => on(bar, eighth, voice, pitch + shift, long * QUAVER_MS * 0.94, gain));
/** Long, short, short: one stride. */
const STRIDE = [0, 1, 1.5] as const, STRIDES = [0, 2, 4, 6] as const;
const gallop = (play: (eighth: number, beat: number, inStride: number) => Played): Played[] => STRIDES.flatMap((from, beat) => STRIDE.map((late, k) => play(from + late, beat, k)));

const city = (bar: number): Played[] => [...sings(bar, 'lead', 0, 0.44), ...gallop((e, beat, k) => on(bar, e, 'bass', root(bar, 40) + (beat === 3 && k ? 7 : 0), k ? 105 : 190, k ? 0.38 : 0.56))];
const pistons = (bar: number): Played[] => [1, 3, 5, 7].flatMap(e => chordOf(bar).map(tone => on(bar, e, 'piano', nearestIn([tone], 62), 190, 0.20)));
/** The violin answers high above while the song rests, and holds on when it moves. */
const violin = (bar: number): Played[] => [on(bar, 0, 'violin', near(bar, bar % 2 ? 83 : 86), BAR_MS * 0.48, 0.24), on(bar, 4, 'violin', near(bar, bar % 2 ? 88 : 81), BAR_MS * 0.48, 0.24)];
const horn = (bar: number): Played[] => bar % 2 ? [[4, 59], [5, 59], [5.5, 59], [6, 64], [7, 67]].map(([e, pitch]) => on(bar, e!, 'brass', near(bar, pitch!), e === 7 ? 260 : 170, 0.26)) : [on(bar, 0, 'brass', near(bar, 55), 850, 0.20), on(bar, 0, 'brass', near(bar, 59), 850, 0.18)];
const WAVE = [52, 59, 64, 67, 71, 76, 71, 67] as const;
const harp = (bar: number): Played[] => WAVE.map((pitch, k) => on(bar, k, 'harp', near(bar, pitch), 1_100, k ? 0.19 : 0.28));
const desert = (bar: number): Played[] => [[0.5, 76], [1, 79], [1.5, 78], [2, 76], [4.5, 83], [5, 81], [5.5, 79], [6, 76]].map(([e, pitch]) => on(bar, e!, 'zither', e! % 2 ? pitch! : near(bar, pitch!), 420, 0.17));
const ice = (bar: number): Played[] => [[0, 83], [3, 88], [6, 91]].map(([e, pitch]) => on(bar, e!, 'bell', near(bar, pitch!), 1_300, 0.13));
const drums = (bar: number): Played[] => [...gallop((e, beat, k) => on(bar, e, 'timpani', root(bar, 40), k ? 170 : 420, k ? 0.16 : beat % 2 ? 0.30 : 0.44)), ...(bar % 4 === 3 ? [6.5, 7, 7.5].map(e => on(bar, e, 'tanggu', 45, 260, 0.26)) : [on(bar, 0, 'tanggu', 45, 500, 0.30)])];
const voices = (bar: number): Played[] => [59, 64, 67].map(pitch => on(bar, 0, 'choir', near(bar, pitch), BAR_MS * 0.99, 0.17));
const strings = (bar: number): Played[] => [...Array.from({ length: 16 }, (_, k) => on(bar, k / 2, 'strings', near(bar, [64, 64, 71, 64, 67, 64, 71, 67][k % 8]!), 112, k % 4 ? 0.15 : 0.24)), ...sings(bar, 'strings', -12, 0.20)];

/** In the order of the ages, one part each. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['melody', city], ['chords', pistons], ['second', violin], ['answer', horn], ['harp', harp], ['sparkle', desert], ['bells', ice], ['drum', drums], ['choir', voices], ['pulse', strings],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const single = (ms: number, voice: Voice, part: Part, pitch: number, long: number, gain: number): Note => ({ at: ms, voice, part, pitch, ms: long, gain });
const gate = (ms: number, voice: Voice, pitch: number, long: number, gain: number): Note => single(ms, voice, 'gongs', pitch, long, gain);
/** A great gate: wind as he leaps, a deep gong, and a run up through the new chord. A small one rings once. */
function gates(durationMs: number): Note[] {
  return gatesBetween(durationMs, 0, durationMs).flatMap(({ ms, age }): Note[] => {
    const chord = chordAt(ms), to = (pitch: number): number => nearestIn(chord, pitch);
    if (!age) return [gate(ms, 'bell', to(76), 1_300, 0.22), gate(ms, 'shing', to(83), 420, 0.10)];
    return [gate(ms - 420, 'gust', 0, 700, 0.34), gate(ms, 'gong', to(45), 2_600, 0.36), gate(ms, 'shing', to(76), 900, 0.24), ...[52, 59, 64, 67, 71, 76, 79, 83].map((pitch, k) => gate(ms + k * 55, 'harp', to(pitch), 1_200, 0.13 + 0.014 * k))];
  });
}

// ── finale ──────────────────────────────────────────────────────────────────
const own = (ms: number, voice: Voice, pitch: number, long: number, gain: number): Note => single(ms, voice, 'fanfare', pitch, long, gain);
/** Every hoof a little later than the one before. */
const HOOVES = [0, 105, 220, 345, 485, 640, 820, 1_040, 1_300] as const, HOLD_MS = 340, HOME = [4, 8, 11], REST_FROM_MS = 12_000, REST_EVERY_MS = 4_000, RESTS = 14;
const arrives = (): Note[] => [
  own(0, 'gong', 40, 2_400, 0.44), own(0, 'bell', 64, 2_200, 0.40), ...[52, 59, 64].map(p => own(0, 'strings', p, 1_300, 0.18)), own(0, 'bass', 40, 1_100, 0.50),
  ...HOOVES.map((ms, k) => own(ms, 'thud', 0, 170, 0.46 - 0.025 * k)),
  // he rears: everything climbs, and holds its breath
  ...[59, 64, 66, 67, 71, 75].map((pitch, k) => own(REARS_MS + k * 150, 'brass', pitch, k === 5 ? 320 : 170, 0.20 + 0.03 * k)), ...[71, 76, 78, 79, 83, 87].map((pitch, k) => own(REARS_MS + k * 150, 'violin', pitch, k === 5 ? 330 : 170, 0.26 + 0.02 * k)),
  ...Array.from({ length: 8 }, (_, k) => own(REARS_MS + k * 135, 'timpani', 47, 150, 0.16 + 0.05 * k)), own(TOUCH_MS - HOLD_MS + 30, 'gust', 0, 420, 0.34),
];
/** The lance meets the first star, and out of it grows a galaxy. */
const meets = (): Note[] => [
  own(TOUCH_MS, 'slam', 0, 1_500, 0.42), own(TOUCH_MS, 'cymbal', 0, 2_400, 0.26), own(TOUCH_MS, 'timpani', 40, 2_400, 0.60), own(TOUCH_MS, 'bass', 40, 2_800, 0.55), own(TOUCH_MS, 'bell', 76, 3_600, 0.42),
  ...[52, 59, 64, 68, 71].map(p => own(TOUCH_MS, 'strings', p, 3_900, 0.16)), ...[64, 68, 71, 76].map(p => own(TOUCH_MS, 'choir', p, 4_100, 0.21)), ...[52, 59, 64].map(p => own(TOUCH_MS, 'brass', p, 2_400, 0.22)),
  ...([[0, 83, 3], [3, 88, 1], [4, 90, 2], [6, 92, 7]] as const).map(([e, pitch, long]) => own(TOUCH_MS + 2 + e * QUAVER_MS, 'violin', pitch, long * QUAVER_MS * 0.96, 0.36)),
  ...Array.from({ length: 20 }, (_, k) => own(TOUCH_MS + 120 + k * 150, k % 3 ? 'spark' : 'harp', nearestIn(HOME, 64 + (k * 7) % 31), 1_300, 0.19 - 0.006 * k)),
];
/** Later only a few stars ring. */
const rests = (): Note[] => Array.from({ length: RESTS }, (_, k): Note[] => [[0, 76], [500, 80], [1_000, k % 2 ? 83 : 88]].map(([late, pitch]) => own(REST_FROM_MS + k * REST_EVERY_MS + late!, 'bell', pitch!, 1_900, 0.15))).flat();

const LEVEL = 0.62, CHIME = [71, 76, 79, 83], CLIMB = { pitches: [64, 66, 67, 69, 71, 72, 74, 75, 78, 83], bass: 40 };
export function riderMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND, level: LEVEL, climb: CLIMB, finale: [...arrives(), ...meets(), ...rests()].toSorted((a, b) => a.at - b.at),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...gates(durationMs)].filter(n => n.at >= 0 && n.at < durationMs),
    everySecond: s => ({ voice: 'block', part: 'steps', pitch: s % 2 ? 83 : 76, ms: 90, gain: s % 2 ? 0.17 : 0.21 }),      // tick, and tock
  });
}
