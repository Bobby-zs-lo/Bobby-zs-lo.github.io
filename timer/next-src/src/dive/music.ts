// The music of The Dive: a barcarole, the song of boats, rocking in six in D
// minor. A harp alone in the sunlight first, then one instrument more with every
// seal. Every second a bubble rises, and at the end Barcarole sings itself.
import { chimes, compose, type Note, type Part, type Score } from '../audio/score.ts';
import { BAR_MS, createMelody, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { BUILD_UP_MS } from '../core/schedule.ts';
import { randomAt } from '../core/rng.ts';
import { ARRIVED_MS, RISES_MS, SPLASHES } from './finale.ts';
import { CHAPTERS, WAVE_EVERY_MS } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const DM = [2, 5, 9], BB = [10, 14, 17], F = [5, 9, 12], C = [0, 4, 7], GM = [7, 10, 14], A = [9, 13, 16];
const VERSE: readonly Chord[] = [DM, BB, F, C, DM, GM, A, DM];
const BRIDGE: readonly Chord[] = [F, C, BB, F, GM, DM, A, A];
const CHORUS: readonly Chord[] = [BB, C, DM, DM, BB, C, F, A];
const FORM = [VERSE, VERSE, BRIDGE, CHORUS, VERSE, BRIDGE, CHORUS] as const;

const PARTS = 6, SIXTH = BAR_MS / PARTS;
const at = (bar: number, sixth: number): number => (bar * PARTS + sixth) * SIXTH;
const chordAt = (bar: number): Chord => FORM[Math.floor(bar / 8) % FORM.length]![bar % 8]!;
const sung = createMelody({ seed: 9021, chordAt, from: 72, scale: [0, 2, 5, 7, 9], parts: PARTS, cadence: [0, 3], rhythms: [[0, 2, 3], [0, 3], [0, 2, 3, 5], [0, 3, 4, 5], [0, 1, 2, 3], [0, 3, 5]] });
/** Over the chord of A the melody takes C sharp, as harmonic minor does. */
const melodyOf = (bar: number) => sung(bar).map(n => chordAt(bar) === A && n.pitch % 12 === 0 ? { ...n, pitch: n.pitch + 1 } : n);

// ── instruments ─────────────────────────────────────────────────────────────
/** Up and back again, like a boat. */
const ROCKING = [0, 1, 2, 3, 2, 1], GLINTS = [1, 2, 4, 5];
const near = (bar: number, pitch: number): number => nearestIn(chordAt(bar), pitch);

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['harp', bar => {
    const root = nearestIn([chordAt(bar)[0]!], 50), notes = [root, near(bar, root + 7), near(bar, root + 12), near(bar, root + 16)];
    return ROCKING.map((step, e) => ({ at: at(bar, e), voice: 'harp', pitch: notes[step]!, ms: 1_400, gain: e === 0 ? 0.82 : e === 3 ? 0.56 : 0.38 }));
  }],
  ['bass', bar => [[0, 1_300, 0.50], [3, 700, 0.30]].map(([e, ms, gain]) => ({ at: at(bar, e!), voice: 'cello', pitch: nearestIn([chordAt(bar)[e ? 2 : 0]!], 41), ms: ms!, gain: gain! }))],
  ['pad', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'strings', pitch: nearestIn([n], 60), ms: BAR_MS * 0.98, gain: 0.15 }))],
  ['melody', bar => melodyOf(bar).map(({ eighth, pitch, length }) => ({ at: at(bar, eighth), voice: 'flute', pitch, ms: length * SIXTH * 0.97, gain: 0.46 }))],
  ['answer', bar => melodyOf(bar).slice(0, 2).map(({ eighth, pitch }) => ({ at: at(bar, eighth + 1), voice: 'bell', pitch: near(bar, pitch + 7), ms: 1_200, gain: 0.24 }))],
  ['choir', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'choir', pitch: nearestIn([n], 55), ms: BAR_MS * 1.06, gain: 0.115 }))],
  ['sparkle', bar => GLINTS.map((e, k) => ({ at: at(bar, e), voice: 'pluck', pitch: near(bar, 76 + k * 3), ms: 420, gain: 0.13 }))],
  ['drum', bar => [[0, 0.42], [3, 0.24], ...(bar % 4 === 3 ? [[5, 0.26]] : [])].map(([e, gain]) => ({ at: at(bar, e!), voice: 'timpani', pitch: nearestIn([chordAt(bar)[0]!], 43), ms: 650, gain: gain! }))],
  ['chords', bar => chordAt(bar).map(n => ({ at: at(bar, bar % 2 ? 3 : 0), voice: 'brass', pitch: nearestIn([n], 53), ms: bar % 2 ? 950 : 1_600, gain: 0.11 }))],
  ['bells', bar => [0, 3].map((e, k) => ({ at: at(bar, e), voice: 'bell', pitch: near(bar, 86 + k * 4), ms: 1_000, gain: 0.15 }))],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const BUBBLES = [74, 77, 81, 79, 84, 86];
const waves = (durationMs: number): Note[] => Array.from({ length: Math.ceil(durationMs / WAVE_EVERY_MS) }, (_, k): Note => ({ at: k * WAVE_EVERY_MS, voice: 'gust', part: 'waves', pitch: 0, ms: 3_000, gain: 0.10 }));
const tolls = (durationMs: number): Note[] => CHAPTERS.slice(1).map(({ start }): Note => ({ at: start * durationMs, voice: 'bell', part: 'seals', pitch: 50, ms: 2_800, gain: 0.42 }));
/** It sings in its sleep, far away: half way, and when it opens an eye. */
const dreams = (durationMs: number): Note[] => [0.5, 0.9].map(share => share * durationMs + 1_500).filter(ms => ms < durationMs - BUILD_UP_MS).map((ms, k): Note => ({ at: ms, voice: 'song', part: 'song', pitch: 57 + k * 5, ms: 2_600, gain: 0.16 + 0.08 * k }));

// ── finale ──────────────────────────────────────────────────────────────────
type Blow = readonly [ms: number, pitches: readonly number[], length: number];
/** Dark while it swims around the spire; in the moonlight it comes to rest in C, the key of the alarm. */
const BRASS: readonly Blow[] = [[700, [38, 50, 57, 62, 65], 1_100], [2_300, [46, 53, 58, 62, 65], 1_000], [3_700, [43, 55, 58, 62, 67], 900], [5_000, [46, 53, 58, 65, 70], 900], [6_200, [41, 53, 60, 65, 69], 900], [ARRIVED_MS, [36, 48, 55, 60, 64, 67, 72], 2_600]];
const RISING = [48, 52, 55, 60, 64, 67, 72, 76, 79, 84], SONGS = [[350, 53, 1_900], [RISES_MS + 50, 55, 3_300]] as const, STORM = 52, SWELLS = 14, SWELL_EVERY_MS = 4_000;

function finale(): Note[] {
  return [
    { at: 0, voice: 'timpani', part: 'fanfare', pitch: 38, ms: 1_000, gain: 0.7 }, { at: 0, voice: 'bell', part: 'seals', pitch: 50, ms: 3_000, gain: 0.6 },
    ...SONGS.map(([ms, pitch, length]): Note => ({ at: ms, voice: 'song', part: 'song', pitch, ms: length, gain: 0.62 })),
    ...BRASS.flatMap(([ms, pitches, length]) => pitches.map((pitch): Note => ({ at: ms, voice: 'brass', part: 'fanfare', pitch, ms: length, gain: 0.19 }))),
    ...BRASS.map(([ms, [low]]): Note => ({ at: ms, voice: 'timpani', part: 'fanfare', pitch: low!, ms: 800, gain: 0.5 })),
    ...[60, 64, 67, 72].map((pitch): Note => ({ at: ARRIVED_MS, voice: 'choir', part: 'fanfare', pitch, ms: 3_000, gain: 0.15 })),
    ...RISING.map((pitch, k): Note => ({ at: ARRIVED_MS + k * 75, voice: 'harp', part: 'fanfare', pitch, ms: 1_500, gain: 0.34 })),
    ...SPLASHES.map(({ fromMs }): Note => ({ at: fromMs, voice: 'splash', part: 'waves', pitch: 0, ms: 1_500, gain: 0.46 })),
    ...Array.from({ length: STORM }, (_, k): Note => ({ at: 300 + k * 110, voice: 'bubble', part: 'bubbles', pitch: BUBBLES[Math.floor(randomAt(77, k) * BUBBLES.length)]!, ms: 110, gain: 0.10 })),
    ...Array.from({ length: SWELLS }, (_, k): Note => ({ at: ARRIVED_MS + 1_500 + k * SWELL_EVERY_MS, voice: 'gust', part: 'waves', pitch: 0, ms: 3_200, gain: 0.16 })),
  ].toSorted((a, b) => a.at - b.at) as Note[];
}

const LEVEL = 0.49, CHIME = [74, 77, 81, 86], CLIMB = { pitches: [62, 64, 65, 67, 69, 70, 72, 74, 76, 77], bass: 38 };

export function diveMusic(durationMs: number): Score {
  const chapterStarts = CHAPTERS.map(c => c.start);
  return compose({
    durationMs, chapterStarts, band: BAND, level: LEVEL, climb: CLIMB, finale: finale(),
    events: [...chimes({ durationMs, chapterStarts }, CHIME), ...tolls(durationMs).filter(n => n.at < durationMs), ...waves(durationMs), ...dreams(durationMs)],
    everySecond: s => ({ voice: 'bubble', part: 'bubbles', pitch: BUBBLES[Math.floor(randomAt(12, s) * BUBBLES.length)]!, ms: 120, gain: s % 2 ? 0.15 : 0.20 }),
  });
}
