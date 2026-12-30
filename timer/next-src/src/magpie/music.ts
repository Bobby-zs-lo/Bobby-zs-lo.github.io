// The music of The Magpie Bridge: a lantern festival. All tunes use the five
// notes C, D, E, G and A, as old Chinese tunes do. A zither begins alone; wood,
// drum, bamboo flute, fiddle, gongs and cymbals join, one with every lotus lamp.
import { chimes, compose, type Note, type Part, type Score, type Voice } from '../audio/score.ts';
import { BAR_MS, createMelody, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { randomAt } from '../core/rng.ts';
import { MEET_MS } from './finale.ts';
import { LAMP_EVERY_MS } from './heaven.ts';
import { CHAPTERS } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
/** Only fourths, fifths and thirds that the five notes allow. */
const C = [0, 4, 7], A = [9, 12, 16], G = [7, 14, 19], D = [2, 9, 14], E = [4, 9, 16];
const VERSE: readonly Chord[] = [C, A, G, C, D, G, A, G];
const BRIDGE: readonly Chord[] = [A, E, G, D, A, C, D, G];
const CHORUS: readonly Chord[] = [C, C, A, A, D, G, E, C];
const FORM = [VERSE, CHORUS, BRIDGE, CHORUS, VERSE, BRIDGE, CHORUS] as const;

const PARTS = 16, STEP = BAR_MS / PARTS, FIVE = [0, 2, 4, 7, 9];
const at = (bar: number, step: number): number => (bar * PARTS + step) * STEP;
const chordAt = (bar: number): Chord => FORM[Math.floor(bar / 8) % FORM.length]![bar % 8]!;
const near = (bar: number, pitch: number): number => nearestIn(chordAt(bar), pitch);
/** Long, short-short, long: the gait of dances at a festival. */
const melodyOf = createMelody({
  seed: 707, chordAt, from: 72, scale: FIVE, parts: PARTS, cadence: [0, 2, 4, 8],
  rhythms: [[0, 4, 6, 8, 12], [0, 2, 4, 8, 12, 14], [0, 3, 4, 8, 10, 12], [0, 4, 8, 10, 12, 14], [0, 2, 3, 4, 8, 12], [0, 6, 8, 12, 14]],
});
/** `by` notes higher on the five-note scale. */
function higher(pitch: number, by: number): number {
  const k = FIVE.indexOf(pitch % 12) + by, turns = Math.floor(k / FIVE.length);
  return Math.floor(pitch / 12) * 12 + turns * 12 + FIVE[k - turns * FIVE.length]!;
}

// ── instruments ─────────────────────────────────────────────────────────────
type Hit = readonly [step: number, gain: number];
const hits = (voice: Voice, pitch: number, ms: number, pattern: readonly Hit[]) => (bar: number) => pattern.map(([step, gain]) => ({ at: at(bar, step), voice, pitch, ms, gain }));
/** Hand over hand: thumb on the deep strings, fingers on the tune. Every fourth bar ends in a run over all strings. */
const ARPEGGIO = [[2, 55, 0.24], [4, 60, 0.30], [6, 64, 0.26], [10, 60, 0.28], [12, 67, 0.28], [14, 64, 0.22]] as const, RUN = 8;
const zither: Player = bar => {
  const root = nearestIn([chordAt(bar)[0]!], 45), runs = bar % 4 === 3;
  return [
    { at: at(bar, 0), voice: 'zither', pitch: root, ms: 1_500, gain: 0.52 }, { at: at(bar, 8), voice: 'zither', pitch: near(bar, root + 7), ms: 1_100, gain: 0.36 },
    ...ARPEGGIO.filter(([step]) => !runs || step < 12).map(([step, pitch, gain]) => ({ at: at(bar, step), voice: 'zither' as const, pitch: near(bar, pitch), ms: 800, gain })),
    ...melodyOf(bar).filter(({ eighth }) => !runs || eighth < 12).map(({ eighth, pitch }) => ({ at: at(bar, eighth), voice: 'zither' as const, pitch, ms: 900, gain: eighth % 8 ? 0.40 : 0.50 })),
    ...(runs ? Array.from({ length: RUN }, (_, k) => ({ at: at(bar, 12 + k / 2), voice: 'zither' as const, pitch: higher(bar % 8 === 3 ? 60 : 88, bar % 8 === 3 ? k : -k), ms: 520, gain: 0.18 + 0.022 * k })) : []),
  ];
};
/** The flute plays the tune and turns around its long notes. */
const flute: Player = bar => melodyOf(bar).flatMap(({ eighth, pitch, length }, k) => {
  const note = (step: number, p: number, steps: number, gain: number) => ({ at: at(bar, step), voice: 'bamboo' as const, pitch: p, ms: steps * STEP * 0.96, gain });
  return length >= 4 && randomAt(311, bar * 8 + k) < 0.5 ? [note(eighth, pitch, 1, 0.40), note(eighth + 1, higher(pitch, 1), 0.5, 0.30), note(eighth + 1.5, pitch, length - 1.5, 0.38)] : [note(eighth, pitch, length, 0.40)];
});
/** The fiddle answers in long notes, one after the other, like somebody who sings from the other shore. */
const fiddle: Player = bar => {
  const [first, ...rest] = melodyOf(bar), last = rest.at(-1) ?? first!;
  return [[2, first!.pitch, 6], [8, last.pitch, bar % 2 ? 8 : 5]].map(([step, pitch, steps]) => ({ at: at(bar, step!), voice: 'erhu', pitch: near(bar, pitch! - 7), ms: steps! * STEP * 0.98, gain: 0.34 }));
};
/** Dong, dong, dong-da-dong: the walk of the festival lion; every fourth bar is a roll. */
const WALK: readonly Hit[] = [[0, 0.62], [4, 0.40], [6, 0.34], [8, 0.54], [10, 0.28], [12, 0.44]], ROLL: readonly Hit[] = [[0, 0.62], [4, 0.44], [8, 0.36], [9, 0.28], [10, 0.38], [11, 0.32], [12, 0.44], [13, 0.38], [14, 0.52], [15, 0.46]];
const walk = hits('tanggu', 43, 330, WALK), roll = hits('tanggu', 43, 280, ROLL);

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['harp', zither],
  ['block', bar => [...hits('block', 84, 60, [[0, 0.20], [6, 0.13], [8, 0.18], [14, 0.13]])(bar), ...hits('block', 79, 60, [[4, 0.15], [12, 0.15]])(bar)]],
  ['drum', bar => bar % 4 === 3 ? roll(bar) : walk(bar)],
  ['melody', flute],
  ['answer', fiddle],
  ['gongs', bar => [...hits('gong', 76, 420, [[4, 0.20], [12, 0.22], ...(bar % 2 ? [[14, 0.15]] as const : [])])(bar), ...hits('gong', 48, 1_900, bar % 4 === 0 ? [[0, 0.28]] : [])(bar)]],
  ['second', bar => Array.from({ length: PARTS }, (_, k) => ({ at: at(bar, k), voice: 'zither', pitch: near(bar, k < 8 ? 79 : 84), ms: 150, gain: k % 4 ? 0.10 : 0.16 }))],
  ['cymbals', hits('cymbal', 0, 190, [[2, 0.09], [6, 0.10], [10, 0.09], [12, 0.12], [14, 0.13]])],
  ['chords', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'strings', pitch: nearestIn([n], 60), ms: BAR_MS * 0.97, gain: 0.13 }))],
  ['bells', bar => [0, 4, 8, 12].map((step, k) => ({ at: at(bar, step), voice: 'bell', pitch: near(bar, 88 + (k % 2) * 5), ms: 700, gain: 0.15 }))],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const CALLS = [84, 88, 86, 91, 88, 93], SWEEP = 9, SWEEP_MS = 55;
/** A lantern rises: a quick run up the zither. */
const lanterns = (durationMs: number): Note[] => Array.from({ length: Math.ceil(durationMs / LAMP_EVERY_MS) - 1 }, (_, i) => (i + 1) * LAMP_EVERY_MS)
  .flatMap(ms => Array.from({ length: SWEEP }, (_, k): Note => ({ at: ms + k * SWEEP_MS, voice: 'zither', part: 'lamps', pitch: higher(67, k), ms: 700, gain: 0.09 + 0.008 * k })));
/** A lotus lamp opens: a large gong and four bells. */
const lotuses = (durationMs: number): Note[] => CHAPTERS.map(({ start }): Note => ({ at: start * durationMs, voice: 'gong', part: 'lotus', pitch: 43, ms: 2_600, gain: 0.34 }));

// ── finale ──────────────────────────────────────────────────────────────────
/** From here on everybody celebrates. */
export const FESTIVAL_FROM_MS = 4_000;
const TOGETHER_MS = 1_350, BEAT = 250, CRACKERS = 74, CRACKERS_MS = 5_600, CROWN = [60, 64, 67, 72, 76, 79, 84];
/** Drum strokes that come closer and closer while they take the last step. */
const CALLING = [0, 480, 900, 1_260, 1_570, 1_830, 2_050, 2_230, 2_370, 2_480] as const;
/** The dance after they have met, in steps of a quarter of a second. */
const DANCE = [[0, 84, 1], [1, 81, 1], [2, 84, 1], [3, 86, 1], [4, 88, 2], [6, 86, 0.5], [6.5, 84, 0.5], [7, 81, 1], [8, 79, 1], [9, 81, 1], [10, 84, 1], [11, 88, 1], [12, 84, 6]] as const;

const own = (voice: Voice, ms: number, pitch: number, long: number, gain: number): Note => ({ at: ms, voice, part: 'fanfare', pitch, ms: long, gain });
function finale(): Note[] {
  const start = FESTIVAL_FROM_MS, beats = Array.from({ length: 12 }, (_, k) => start + k * BEAT), chord = (ms: number, pitches: readonly number[]) => pitches.map(pitch => own('brass', ms, pitch, 950, 0.13));
  return [
    own('gong', 0, 43, 3_000, 0.55), ...CALLING.map((ms, k) => own('tanggu', ms, 43, 420, 0.38 + 0.035 * k)),
    ...Array.from({ length: 15 }, (_, k) => own('zither', 1_500 + k * 68, higher(55, k), 900, 0.16 + 0.012 * k)),
    // they meet: flute and fiddle find the same note
    own('bamboo', MEET_MS, 79, TOGETHER_MS, 0.42), own('erhu', MEET_MS - 60, 76, 640, 0.42), own('erhu', MEET_MS + 600, 79, TOGETHER_MS - 600, 0.46), own('bell', MEET_MS, 84, 2_400, 0.36),
    ...[48, 55, 60, 64].map(pitch => own('strings', MEET_MS, pitch, TOGETHER_MS, 0.18)),
    // and the festival begins
    own('gong', start, 43, 3_600, 0.5), ...beats.map((ms, k) => own('tanggu', ms, 43, 300, k % 4 ? 0.42 : 0.62)), ...beats.map((ms, k) => own('cymbal', ms, 0, k % 4 ? 200 : 600, k % 4 ? 0.13 : 0.24)), ...beats.filter((_, k) => k % 2).map(ms => own('gong', ms, 76, 420, 0.26)),
    ...DANCE.flatMap(([k, pitch, long]) => [own('bamboo', start + k * BEAT, pitch, long * BEAT * 0.95, 0.42), own('zither', start + k * BEAT, pitch - 12, 700, 0.40)]),
    ...chord(start, [48, 55, 60, 64]), ...chord(start + 1_000, [45, 52, 57, 60]), ...chord(start + 2_000, [43, 50, 55, 62]), ...CROWN.map(pitch => own('brass', start + 3_000, pitch, 2_400, 0.12)),
    own('tanggu', start + 3_000, 36, 900, 0.7), own('cymbal', start + 3_000, 0, 1_500, 0.32), own('gong', start + 3_000, 43, 3_600, 0.5),
    ...Array.from({ length: CRACKERS }, (_, k) => own('cracker', start + CRACKERS_MS * (k + 0.8 * randomAt(88, k)) / CRACKERS, 0, 50, 0.07 + 0.10 * randomAt(89, k))),
    // later only the zither and the wings
    ...Array.from({ length: 14 }, (_, k): Note[] => [0, 2, 5].map((up, j) => own('zither', 12_000 + k * 4_000 + j * 250, higher(60, up), 1_500, 0.16))).flat(),
  ].toSorted((a, b) => a.at - b.at);
}

const LEVEL = 0.56, CHIME = [79, 84, 88, 91], CLIMB = { pitches: [60, 62, 64, 67, 69, 72, 74, 76, 79, 81], bass: 36 };

export function magpieMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND, level: LEVEL, climb: CLIMB, finale: finale(),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...lotuses(durationMs), ...lanterns(durationMs).filter(n => n.at < durationMs)],
    everySecond: s => ({ voice: 'chirp', part: 'wings', pitch: CALLS[Math.floor(randomAt(12, s) * CALLS.length)]!, ms: 190, gain: s % 2 ? 0.11 : 0.15 }),
  });
}
