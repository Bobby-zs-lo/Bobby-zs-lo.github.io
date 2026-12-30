// The music of The Angel Mech: one violin sets something free. A beat lasts a
// second and a bar four; the violin begins alone in D minor, and with every
// jewel one voice joins. Every second a piece of the crystal rings, every ten
// seconds a note stays. At zero the song becomes a sword dance, twice as fast;
// the last cut opens it into D major.
import { chimes, compose, type Note, type Part, type Score, type Voice } from '../audio/score.ts';
import { BAR_MS, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { CAGE_MS, CUTS, HANGS_MS, LAST_CUT_MS, LEAPS_MS, PARTS_MS, POSE_MS, RISES_MS, SPIKES } from './combo.ts';
import { CHAPTERS, JEWELS, NOTES } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const DM = [2, 5, 9], BB = [10, 14, 17], F = [5, 9, 12], C = [0, 4, 7], GM = [7, 10, 14], A = [9, 13, 16];
type Sung = readonly [beat: number, pitch: number, beats: number];
/** Eight bars of four beats, twice: it asks, climbs, and comes home. */
const CHORDS: readonly Chord[] = [DM, BB, F, C, DM, GM, A, A, BB, C, DM, F, GM, DM, A, DM];
const SONG: readonly (readonly Sung[])[] = [
  [[0, 74, 1.5], [1.5, 76, 0.5], [2, 77, 1], [3, 81, 1]], [[0, 82, 1.5], [1.5, 81, 0.5], [2, 77, 2]], [[0, 81, 1.5], [1.5, 79, 0.5], [2, 77, 1], [3, 72, 1]], [[0, 76, 2.5], [2.5, 74, 0.5], [3, 72, 1]],
  [[0, 74, 1.5], [1.5, 76, 0.5], [2, 77, 1], [3, 81, 1]], [[0, 86, 1.5], [1.5, 84, 0.5], [2, 82, 1], [3, 79, 1]], [[0, 81, 1], [1, 79, 0.5], [1.5, 77, 0.5], [2, 76, 2]], [[0, 73, 1], [1, 76, 1], [2, 81, 2]],
  [[0, 86, 1.5], [1.5, 84, 0.5], [2, 82, 1], [3, 77, 1]], [[0, 84, 1.5], [1.5, 82, 0.5], [2, 79, 2]], [[0, 81, 1], [1, 77, 0.5], [1.5, 81, 0.5], [2, 86, 2]], [[0, 84, 1.5], [1.5, 81, 0.5], [2, 77, 2]],
  [[0, 82, 1], [1, 81, 0.5], [1.5, 79, 0.5], [2, 74, 1], [3, 79, 1]], [[0, 77, 1.5], [1.5, 76, 0.5], [2, 74, 2]], [[0, 76, 1], [1, 77, 0.5], [1.5, 76, 0.5], [2, 73, 1], [3, 69, 1]], [[0, 74, 3.5]],
];
const BEAT_MS = 1_000, HALF = 2, BEATS = 4, STEP_MS = BAR_MS / 8;
/** Half a bar, as every player gets it. */
interface Here { readonly start: number; readonly second: boolean; readonly number: number; readonly chord: Chord; readonly sung: readonly Sung[] }
function hereAt(bar: number): Here {
  const number = Math.floor(bar / HALF), second = bar % HALF === 1, k = number % CHORDS.length, from = second ? BEATS / 2 : 0;
  return { start: bar * BAR_MS, second, number, chord: CHORDS[k]!, sung: SONG[k]!.filter(([beat]) => beat >= from && beat < from + BEATS / 2).map(([beat, pitch, beats]) => [beat - from, pitch, beats]) };
}
const chordAt = (ms: number): Chord => hereAt(Math.max(0, Math.floor(ms / BAR_MS))).chord;

// ── instruments ─────────────────────────────────────────────────────────────
type Played = ReturnType<Player>[number];
const near = (chord: Chord, pitch: number): number => nearestIn(chord, pitch), root = (here: Here, around: number): number => near([here.chord[0]!], around);
const on = (here: Here, beat: number, voice: Voice, pitch: number, ms: number, gain: number): Played => ({ at: here.start + beat * BEAT_MS, voice, pitch, ms, gain });
const sings = (here: Here, voice: Voice, shift: number, gain: number, share = 0.97): Played[] => here.sung.map(([beat, pitch, beats]) => on(here, beat, voice, pitch + shift, beats * BEAT_MS * share, gain));
const held = (voice: Voice, around: readonly number[], gain: number) => (here: Here): Played[] => around.map(pitch => on(here, 0, voice, near(here.chord, pitch), BAR_MS * 0.99, gain));

const WAVE = [50, 57, 62, 65, 69, 74, 69, 65] as const, FALLS = [86, 81, 89, 81, 86, 81, 77, 81] as const;
const harp = (here: Here): Played[] => WAVE.map((pitch, k) => on(here, k * STEP_MS / BEAT_MS, 'harp', near(here.chord, pitch + (here.second ? 3 : 0)), 1_300, k ? 0.22 : 0.32));
/** Small glass bells, for the ring that wakes. */
const glass = (here: Here): Played[] => FALLS.map((pitch, k) => on(here, k * STEP_MS / BEAT_MS, 'spark', near(here.chord, pitch), 620, k % 2 ? 0.10 : 0.16));
const cello = (here: Here): Played[] => [on(here, 0, 'cello', near(here.chord, here.second ? 57 : 50), 1_350, 0.40), on(here, 1.5, 'cello', near(here.chord, here.second ? 53 : 55), 480, 0.28)];
const piano = (here: Here): Played[] => [on(here, 0, 'piano', root(here, 40), 2_100, 0.38), ...here.chord.map((tone, k) => on(here, 0.5 + k * 0.5, 'piano', near([tone], 65), 1_100, 0.22))];
/** The blade hums: a fifth that trembles. */
const hum = (here: Here): Played[] => [on(here, 0, 'pad', root(here, 50), BAR_MS * 0.99, 0.30), on(here, 0, 'pad', root(here, 50) + 7, BAR_MS * 0.99, 0.22), on(here, 0, 'bass', root(here, 38), 1_600, 0.50)];
/** Wings: strings that beat eight times in half a bar. */
const wings = (here: Here): Played[] => Array.from({ length: 8 }, (_, k) => on(here, k * STEP_MS / BEAT_MS, 'strings', near(here.chord, [62, 62, 69, 62, 65, 62, 69, 65][k]!), 215, k % 4 ? 0.17 : 0.26));
const brass = (here: Here): Played[] => [on(here, 0, 'brass', near(here.chord, 57), 900, 0.24), on(here, 0, 'brass', near(here.chord, 62), 900, 0.20), on(here, 1.5, 'brass', near(here.chord, here.second ? 65 : 60), 420, 0.22)];
const drums = (here: Here): Played[] => ([[0, 0.55], [0.75, 0.24], [1, 0.40], [1.5, 0.30], [1.75, 0.24]] as const).map(([beat, gain]) => on(here, beat, 'timpani', root(here, 40), 520, gain));

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: (here: Here) => Played[]])[] = [
  ['melody', here => sings(here, 'violin', 0, 0.62)], ['harp', harp], ['sparkle', glass], ['choir', held('choir', [62, 65, 69], 0.17)], ['chords', piano], ['bass', hum], ['pulse', wings], ['answer', cello], ['second', here => [...brass(here), ...sings(here, 'violin', -12, 0.26)]], ['drum', drums],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const single = (ms: number, voice: Voice, part: Part, pitch: number, long: number, gain: number): Note => ({ at: ms, voice, part, pitch, ms: long, gain });
const RUN = [50, 57, 62, 65, 69, 74, 77, 81], RUN_MS = 65;
/** Every ten seconds of five minutes a note stays on the ribbon. */
const stays = (durationMs: number): Note[] => Array.from({ length: NOTES - 1 }, (_, k) => (k + 1) / NOTES * durationMs).flatMap(ms => [single(ms, 'bell', 'notes', near(chordAt(ms), 74), 1_700, 0.26), single(ms + 125, 'bell', 'notes', near(chordAt(ms), 81), 1_500, 0.18)]);
const jewels = (durationMs: number): Note[] => Array.from({ length: JEWELS }, (_, k) => k / JEWELS * durationMs).flatMap(ms => [single(ms, 'bell', 'gems', near(chordAt(ms), 50), 2_800, 0.32), ...RUN.map((pitch, k) => single(ms + k * RUN_MS, 'harp', 'gems', near(chordAt(ms), pitch), 1_000, 0.10 + 0.012 * k))]);

// ── finale ──────────────────────────────────────────────────────────────────
const own = (ms: number, voice: Voice, pitch: number, long: number, gain: number): Note => single(ms, voice, 'fanfare', pitch, long, gain);
const cage = (ms: number, voice: Voice, pitch: number, long: number, gain: number): Note => single(ms, voice, 'cage', pitch, long, gain);
/** At 120 beats per minute: every cut falls on a beat or half a beat. */
const QUICK_MS = 125, DANCE_FROM = 1_500;
/** The violin dances in sixteenths, over one chord for every half second. */
const DANCE: readonly (readonly [chord: Chord, run: readonly number[]])[] = [
  [DM, [74, 77, 81, 77]], [DM, [86, 84, 81, 77]], [BB, [82, 86, 89, 86]], [C, [84, 88, 91, 88]], [A, [81, 85, 88, 91]],
];
const D = [2, 6, 9], G = [7, 11, 14], REST_FROM_MS = 12_000, REST_EVERY_MS = 4_000, RESTS = 14;
/** One cut: the blade through the air, and ice that rings. */
const cut = ({ ms, hand, force }: typeof CUTS[number], k: number): Note[] => [
  cage(ms - 90, 'gust', 0, 200, 0.20), cage(ms, 'blade', [86, 88, 91, 86, 93, 89, 96, 98][k % 8]!, 520, 0.30 + 0.06 * force), cage(ms + 20, 'crystal', near(DM, 88 + k), 900, 0.34), cage(ms, 'timpani', 38, 420, 0.42), ...(hand === 'both' ? [cage(ms, 'shing', 81, 800, 0.26)] : []),
];
const fight = (): Note[] => [
  // the last piece falls, and the cage shuts
  cage(0, 'crystal', 74, 2_200, 0.60), cage(0, 'bell', 50, 2_600, 0.44), cage(0, 'choir', 62, 1_300, 0.20), cage(0, 'violin', 86, 1_300, 0.30),
  ...SPIKES.map(({ risesMs }, k) => cage(risesMs + 120, 'thud', 0, 180, 0.30 + 0.02 * k)), ...SPIKES.map(({ risesMs }, k) => cage(risesMs + 100, 'crystal', near(DM, 62 + k * 2), 500, 0.16)), cage(CAGE_MS + 780, 'slam', 0, 900, 0.44),
  cage(PARTS_MS + 60, 'shing', 74, 1_100, 0.36), cage(PARTS_MS + 60, 'blade', 81, 900, 0.30),
  // the dance
  ...DANCE.flatMap(([chord, run], k) => { const from = DANCE_FROM + k * 500; return [...run.map((pitch, i) => cage(from + i * QUICK_MS, 'violin', pitch, QUICK_MS * 1.05, i ? 0.40 : 0.52)), ...[0, 2, 3].map(i => cage(from + i * QUICK_MS, 'strings', near(chord, 57), 115, 0.24)), cage(from, 'bass', near([chord[0]!], 38), 240, 0.56), cage(from, 'drum', 0, 190, 0.60), cage(from + 250, 'snare', 0, 150, 0.34)]; }),
  cage(4_000, 'violin', 93, 180, 0.44), ...CUTS.flatMap(cut), cage(LEAPS_MS, 'gust', 0, 500, 0.30),
  // breath held
  cage(HANGS_MS, 'violin', 93, LAST_CUT_MS - HANGS_MS - 250, 0.24), cage(HANGS_MS, 'choir', 69, LAST_CUT_MS - HANGS_MS - 100, 0.16), cage(LAST_CUT_MS - 230, 'gust', 0, 300, 0.42),
];
/** From the last cut to the pose: beat, pitch and beats of half a second. */
const HOME = [[0, 81, 1.5], [1.5, 83, 0.5], [2, 85, 0.6], [2.6, 86, 0.6]] as const;
const morning = (): Note[] => [
  own(LAST_CUT_MS, 'slam', 0, 1_700, 0.66), own(LAST_CUT_MS, 'cymbal', 0, 2_000, 0.26), own(LAST_CUT_MS, 'timpani', 38, 1_600, 0.55), ...SPIKES.filter(s => s.fallsMs >= LAST_CUT_MS).map(({ fallsMs }, k) => own(fallsMs + 180 + k * 70, 'crystal', near(D, 81 + 2 * k), 1_300, 0.24)),
  ...[50, 57, 62, 66].map(pitch => own(LAST_CUT_MS, 'strings', near(G, pitch), 1_550, 0.16)), ...HOME.map(([beat, pitch, beats]) => own(LAST_CUT_MS + beat * 500, 'violin', pitch, beats * 480, 0.42)), ...Array.from({ length: 6 }, (_, k) => own(RISES_MS + 60 + k * 140, 'shing', near(D, 74 + 2 * k), 260, 0.10)),
  // six wings
  own(POSE_MS - 120, 'gust', 0, 500, 0.42), own(POSE_MS, 'timpani', 38, 2_400, 0.62), own(POSE_MS, 'cymbal', 0, 2_200, 0.24), own(POSE_MS, 'bell', 62, 4_000, 0.40), own(POSE_MS, 'violin', 90, 3_600, 0.36), own(POSE_MS, 'violin', 81, 3_600, 0.24),
  ...[50, 57, 62, 66, 69].map(pitch => own(POSE_MS, 'strings', pitch, 3_800, 0.15)), ...[62, 66, 69, 74].map(pitch => own(POSE_MS, 'choir', pitch, 3_900, 0.20)), ...[50, 57, 62].map(pitch => own(POSE_MS, 'brass', pitch, 2_600, 0.22)), own(POSE_MS, 'bass', 38, 2_600, 0.55), ...[62, 66, 69, 74, 78, 81, 86, 90].map((pitch, k) => own(POSE_MS + k * 60, 'harp', pitch, 1_700, 0.20)),
];
/** Later only a few notes over the lake. */
const rests = (): Note[] => Array.from({ length: RESTS }, (_, k): Note[] => [[0, 78], [500, 81], [1_000, k % 2 ? 85 : 86]].map(([late, pitch]) => own(REST_FROM_MS + k * REST_EVERY_MS + late!, 'bell', pitch!, 1_900, 0.15))).flat();

const LEVEL = 0.465, CHIME = [69, 74, 81, 86], CLIMB = { pitches: [69, 70, 72, 74, 76, 77, 79, 81, 82, 85], bass: 38 }, PIECE_PITCHES = [86, 93, 89, 98, 91, 96] as const;
export function angelMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND.map(([part, play]) => [part, (bar: number) => play(hereAt(bar))] as const), level: LEVEL, climb: CLIMB, finale: [...fight(), ...morning(), ...rests()].toSorted((a, b) => a.at - b.at),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...stays(durationMs), ...jewels(durationMs)].filter(n => n.at < durationMs),
    everySecond: s => ({ voice: 'crystal', part: 'pieces', pitch: near(chordAt(s * 1_000), PIECE_PITCHES[s % PIECE_PITCHES.length]!), ms: 760, gain: s % 2 ? 0.13 : 0.17 }),
  });
}
