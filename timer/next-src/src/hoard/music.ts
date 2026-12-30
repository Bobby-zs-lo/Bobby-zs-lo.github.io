// The music of The Hoard: a night in A minor. Harp and low strings first, then
// choir, cello, drums and bells. Every coin, sack and treasure that lands can
// be heard, and at the end the dragon.
import { chimes, compose, type Note, type Part, type Score } from '../audio/score.ts';
import { at, BAR_MS, createMelody, EIGHTH, nearestIn, type Chord, type Player } from '../audio/tune.ts';
import { BUILD_UP_MS } from '../core/schedule.ts';
import { BURST_MS, FIRE_EVERY_MS, FIRE_FROM_MS, FIRE_MS, treasureLandsAt, WINGS_FROM_MS } from './finale.ts';
import { sackLandsAt } from './gang.ts';
import { stowedAtMs } from './heist.ts';
import { CHAPTERS, TREASURES } from './story.ts';

// ── harmony and melody ──────────────────────────────────────────────────────
const AM = [9, 12, 16], F = [5, 9, 12], C = [0, 4, 7], G = [7, 11, 14], DM = [2, 5, 9], E = [4, 8, 11];
const VERSE: readonly Chord[] = [AM, F, C, G, AM, F, DM, E];
const BRIDGE: readonly Chord[] = [DM, AM, F, C, DM, AM, E, E];
const CHORUS: readonly Chord[] = [F, G, AM, AM, F, G, C, E];
const FORM = [VERSE, VERSE, BRIDGE, CHORUS, VERSE, BRIDGE, CHORUS] as const;
const G_STEP = 7;

const chordAt = (bar: number): Chord => FORM[Math.floor(bar / 8) % FORM.length]![bar % 8]!;
const sung = createMelody({
  seed: 4711, chordAt, from: 60, scale: [0, 2, 4, 7, 9],
  rhythms: [[0, 3, 4], [0, 4, 6], [0, 2, 4], [0, 4], [0, 3, 6], [0, 2, 3, 4]],
});
/** Over the chord of E the melody takes G sharp, as harmonic minor does. */
const melodyOf = (bar: number) => sung(bar).map(n => chordAt(bar) === E && n.pitch % 12 === G_STEP ? { ...n, pitch: n.pitch + 1 } : n);

// ── instruments ─────────────────────────────────────────────────────────────
const RIPPLE = [0, 1, 2, 3, 4, 3, 2, 1];
/** The notes of a chord one after another, upwards from a pitch. */
function spreadFrom(chord: Chord, from: number, count: number): number[] {
  const steps = chord.map(c => c % 12), pitches: number[] = [];
  for (let p = from; pitches.length < count; p++) if (steps.includes(p % 12)) pitches.push(p);
  return pitches;
}

/** In the order in which they join, one per chapter. */
const BAND: readonly (readonly [part: Part, play: Player])[] = [
  ['harp', bar => {
    const notes = spreadFrom(chordAt(bar), bar % 2 ? 60 : 57, 5);
    return RIPPLE.map((step, e) => ({ at: at(bar, e), voice: 'harp', pitch: notes[step]!, ms: 1_300, gain: e === 0 ? 0.80 : e % 2 ? 0.40 : 0.56 }));
  }],
  ['bass', bar => {
    const root = nearestIn([chordAt(bar)[0]!], 41);
    return [[0, 1_800, 0.42], [6, 420, 0.24]].map(([e, ms, gain]) => ({ at: at(bar, e!), voice: 'cello', pitch: root, ms: ms!, gain: gain! * 1.3 }));
  }],
  ['pulse', bar => {
    const low = nearestIn(chordAt(bar), 50), high = nearestIn(chordAt(bar), 57);
    return [0, 1, 2, 3, 4, 5, 6, 7].map(e => ({ at: at(bar, e), voice: 'strings', pitch: e % 4 === 3 ? high : low, ms: 170, gain: e % 4 === 0 ? 0.30 : 0.17 }));
  }],
  ['choir', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'choir', pitch: 48 + n, ms: BAR_MS * 1.06, gain: 0.115 }))],
  ['melody', bar => melodyOf(bar).map(({ eighth, pitch, length }) => ({ at: at(bar, eighth), voice: 'cello', pitch, ms: length * EIGHTH * 0.98, gain: 0.52 }))],
  ['drum', bar => {
    const root = nearestIn([chordAt(bar)[0]!], 43);
    return [[0, 0.46], [3, 0.22], [4, 0.36], ...(bar % 4 === 3 ? [[6, 0.24], [7, 0.30]] : [])].map(([e, gain]) => ({ at: at(bar, e!), voice: 'timpani', pitch: root, ms: 620, gain: gain! }));
  }],
  ['answer', bar => melodyOf(bar).slice(0, 2).map(({ eighth, pitch }) => ({ at: at(bar, eighth + 1), voice: 'bell', pitch: nearestIn(chordAt(bar), pitch + 15), ms: 1_100, gain: 0.26 }))],
  ['pad', bar => chordAt(bar).map(n => ({ at: at(bar, 0), voice: 'strings', pitch: 60 + n % 12, ms: BAR_MS * 0.98, gain: 0.13 }))],
  ['chords', bar => chordAt(bar).map(n => ({ at: at(bar, bar % 2 ? 4 : 0), voice: 'brass', pitch: nearestIn([n], 55), ms: bar % 2 ? 900 : 1_500, gain: 0.115 }))],
  ['bells', bar => [2, 6].map((e, k) => ({ at: at(bar, e), voice: 'bell', pitch: nearestIn(chordAt(bar), 86 + k * 4), ms: 900, gain: 0.15 }))],
];
if (BAND.length !== CHAPTERS.length) throw new Error('Every chapter needs an instrument');

// ── what can be seen can be heard ───────────────────────────────────────────
const ring = (time: number, gain: number, ms = 200): Note => ({ at: time, voice: 'coin', part: 'coins', pitch: 0, ms, gain });
/** A handful of coins falls: quick at first, then single ones. */
const spill = (time: number, count: number, gain: number): Note[] => Array.from({ length: count }, (_, k) => ring(time + 34 * k ** 1.25, gain * (1 - 0.6 * k / count), 170));

function landings(durationMs: number): Note[] {
  const until = durationMs - BUILD_UP_MS, sacks: Note[] = [];
  for (let k = 0; sackLandsAt(k) < durationMs; k++) {
    sacks.push({ at: sackLandsAt(k), voice: 'thud', part: 'sacks', pitch: 0, ms: 170, gain: 0.26 }, ...spill(sackLandsAt(k) + 30, 5, 0.10));
  }
  const prizes = TREASURES.map((_, k) => stowedAtMs(k, durationMs)).filter(t => t < until);
  return [...sacks, ...prizes.flatMap(t => [
    ...[69, 76, 81, 88].map((pitch, k): Note => ({ at: t + k * 70, voice: 'harp', part: 'chime', pitch, ms: 1_400, gain: 0.34 })), ...spill(t, 7, 0.11),
  ])];
}

// ── finale ──────────────────────────────────────────────────────────────────
type Blow = readonly [ms: number, pitches: readonly number[], length: number];
/** Dark when the gold bursts; with the sunrise it turns to C, in which the alarm rings too. */
const BRASS: readonly Blow[] = [
  [BURST_MS, [45, 52, 57, 60, 64], 900], [1_900, [41, 53, 57, 60, 65], 600], [2_500, [43, 55, 59, 62, 67], 560], [FIRE_FROM_MS, [45, 57, 60, 64, 69], 1_300],
  [4_500, [41, 53, 60, 65, 69], 900], [5_500, [43, 55, 62, 67, 71], 900], [6_500, [48, 55, 60, 64, 67, 72, 76], 2_400],
];
const FIRES = 16, RISING = [60, 64, 67, 72, 76, 79, 84, 88];

function finale(): Note[] {
  const fires = Array.from({ length: FIRES }, (_, k) => FIRE_FROM_MS + k * FIRE_EVERY_MS);
  return [
    { at: 0, voice: 'timpani', part: 'dragon', pitch: 40, ms: 900, gain: 0.7 }, { at: 0, voice: 'growl', part: 'dragon', pitch: 0, ms: 950, gain: 0.42 },
    ...BRASS.flatMap(([ms, pitches, length]) => pitches.map((pitch): Note => ({ at: ms, voice: 'brass', part: 'fanfare', pitch, ms: length, gain: 0.23 }))),
    ...BRASS.map(([ms, [low]]): Note => ({ at: ms, voice: 'timpani', part: 'fanfare', pitch: low!, ms: 800, gain: 0.6 })),
    ...[4_500, 5_500, 6_500].flatMap((ms, k) => [[65, 69, 72], [67, 71, 74], [67, 72, 76]][k]!.map((pitch): Note => ({ at: ms, voice: 'choir', part: 'fanfare', pitch, ms: k === 2 ? 2_600 : 1_050, gain: 0.15 }))),
    ...RISING.map((pitch, k): Note => ({ at: 6_500 + k * 80, voice: 'harp', part: 'fanfare', pitch, ms: 1_300, gain: 0.34 })),
    { at: WINGS_FROM_MS, voice: 'gust', part: 'dragon', pitch: 0, ms: 1_300, gain: 0.7 },
    ...spill(BURST_MS, 18, 0.16), ...TREASURES.flatMap((_, k) => spill(treasureLandsAt(k), 6, 0.11)),
    ...fires.flatMap((ms, k): Note[] => [
      { at: ms - 150, voice: 'growl', part: 'dragon', pitch: 0, ms: FIRE_MS, gain: k === 0 ? 0.62 : 0.30 }, { at: ms, voice: 'fire', part: 'dragon', pitch: 0, ms: FIRE_MS, gain: k === 0 ? 0.50 : 0.24 },
    ]),
  ].toSorted((a, b) => a.at - b.at) as Note[];
}

const LEVEL = 0.42, CHIME = [69, 72, 76, 81], CLIMB = { pitches: [64, 65, 68, 69, 71, 72, 74, 76, 77, 80], bass: 40 };

export function hoardMusic(durationMs: number): Score {
  return compose({
    durationMs, chapterStarts: CHAPTERS.map(c => c.start), band: BAND, level: LEVEL, climb: CLIMB, finale: finale(),
    events: [...chimes({ durationMs, chapterStarts: CHAPTERS.map(c => c.start) }, CHIME), ...landings(durationMs)],
    everySecond: s => ({ voice: 'coin', part: 'coins', pitch: 0, ms: 160, gain: s % 2 ? 0.085 : 0.12 }),
  });
}
