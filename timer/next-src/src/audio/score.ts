// The music, as a pure function of time: ask for any stretch of the timer and
// get its notes. It never loops. Every world brings its own band; what they
// share is here: one instrument more per chapter, the climb, and the alarm.
import { BUILD_UP_MS } from '../core/schedule.ts';
import { BAR_MS, type Player } from './tune.ts';

export type Voice = 'bell' | 'bass' | 'shaker' | 'pluck' | 'flute' | 'block' | 'pad' | 'drum' | 'brass' | 'clink' | 'thud'
  | 'harp' | 'strings' | 'choir' | 'cello' | 'timpani' | 'coin' | 'growl' | 'fire' | 'gust'
  | 'munch' | 'pop' | 'squeak' | 'snore'
  | 'bubble' | 'song' | 'splash'
  | 'zither' | 'bamboo' | 'erhu' | 'tanggu' | 'gong' | 'cymbal' | 'cracker' | 'chirp'
  | 'piano' | 'spark'
  | 'lead' | 'snare' | 'blade' | 'slam' | 'shing'
  | 'violin' | 'crystal'
  | 'creak';
export type Part = 'box' | 'bass' | 'shaker' | 'chords' | 'melody' | 'block' | 'second' | 'pad' | 'drum' | 'sparkle' | 'hammer' | 'stones' | 'chime' | 'climb' | 'fanfare' | 'alarm'
  | 'harp' | 'pulse' | 'choir' | 'answer' | 'bells' | 'coins' | 'sacks' | 'dragon'
  | 'bites' | 'foods' | 'mice'
  | 'bubbles' | 'seals' | 'waves' | 'song'
  | 'gongs' | 'cymbals' | 'wings' | 'lamps' | 'lotus'
  | 'sparks' | 'stars' | 'gems' | 'heart'
  | 'blades' | 'blows' | 'roars' | 'swords'
  | 'pieces' | 'notes' | 'cage'
  | 'steps' | 'doors' | 'candles';
export interface Note {
  /** Milliseconds since the start of the timer. The finale follows on the same line. */
  readonly at: number;
  readonly voice: Voice;
  readonly part: Part;
  /** MIDI number, 60 is middle C; 0 for sounds without a pitch. */
  readonly pitch: number;
  readonly ms: number;
  readonly gain: number;
}
export interface Score {
  between(fromMs: number, toMs: number): Note[];
  /** One bar of the band alone, without the sounds that belong to the picture. Fast forward needs it, which the hall does not have. */
  bar?(bar: number): Note[];
}

export interface Music {
  readonly durationMs: number;
  readonly chapterStarts: readonly number[];
  /** In the order in which they join, one per chapter. */
  readonly band: readonly (readonly [part: Part, play: Player])[];
  /** Loudness of the band; 1 when left out. The alarm must stay 6 dB above it (tests/e2e/loudness.py). */
  readonly level?: number;
  /** Ten steps for the last ten seconds, and the low note under them. */
  readonly climb: { readonly pitches: readonly number[]; readonly bass: number };
  /** Single sounds that belong to what can be seen. */
  readonly events: readonly Note[];
  /** The small sound of a full second. */
  readonly everySecond: (second: number) => Omit<Note, 'at'> | null;
  /** From zero on, in time order. The alarm comes on top. */
  readonly finale: readonly Note[];
}

/** The music stays well below the alarm. */
const MUSIC = 0.49;
const CHIME_STEP = 90, HALF_BEAT_MS = 500;
const byTime = (a: Note, b: Note) => a.at - b.at;

/** The part of a list in time order that lies in a stretch of time, without going through all of it. */
function stretch(notes: readonly Note[], from: number, to: number): Note[] {
  const firstAt = (ms: number) => {
    let low = 0, high = notes.length;
    while (low < high) { const middle = (low + high) >> 1; if (notes[middle]!.at < ms) low = middle + 1; else high = middle; }
    return low;
  };
  return notes.slice(firstAt(from), firstAt(to));
}

/** A few notes at every new chapter, on the beat. */
export function chimes({ durationMs, chapterStarts }: Pick<Music, 'durationMs' | 'chapterStarts'>, pitches: readonly number[]): Note[] {
  const starts = chapterStarts.slice(1).map(s => Math.ceil(s * durationMs / HALF_BEAT_MS) * HALF_BEAT_MS).filter(t => t < durationMs - BUILD_UP_MS);
  return starts.flatMap(t => pitches.map((pitch, k): Note => ({ at: t + k * CHIME_STEP, voice: 'bell', part: 'chime', pitch, ms: 900, gain: 0.3 })));
}

/** Seconds of the build-up: a bell climbs the scale, twice per second near the end. */
function climbNotes({ durationMs, climb }: Music): Note[] {
  const from = Math.max(0, durationMs - BUILD_UP_MS), first = climb.pitches.length - Math.ceil((durationMs - from) / 1000);
  return climb.pitches.slice(first).flatMap((pitch, k): Note[] => {
    const second = from + k * 1000, near = k + first >= 5;
    const note = (offset: number, p: number, gain: number): Note => ({ at: second + offset, voice: 'bell', part: 'climb', pitch: p, ms: 700, gain });
    return [note(0, pitch, 0.4 + (k + first) * 0.022), ...(near ? [note(500, pitch, 0.3)] : []),
      { at: second, voice: 'bass', part: 'climb', pitch: climb.bass, ms: 380, gain: 0.34 }];
  });
}

export function compose(music: Music): Score {
  const { durationMs, chapterStarts, band, level = 1, events, everySecond, finale } = music, calmUntil = Math.max(0, durationMs - BUILD_UP_MS);
  const chapterOf = (ms: number) => Math.max(0, chapterStarts.findLastIndex(s => s * durationMs <= ms));
  const single = [...events, ...climbNotes(music)].toSorted(byTime);

  function seconds(from: number, to: number): Note[] {
    const notes: Note[] = [];
    for (let s = Math.max(1, Math.ceil(from / 1000)); s * 1000 < Math.min(to, durationMs); s++) {
      const note = everySecond(s);
      if (note) notes.push({ ...note, at: s * 1000 });
    }
    return notes;
  }
  function barOf(bar: number): Note[] {
    return band.slice(0, chapterOf(bar * BAR_MS) + 1).flatMap(([part, play]) => play(bar).filter(n => n.at < calmUntil).map((n): Note => ({ ...n, part, gain: n.gain * MUSIC * level })));
  }
  function playing(from: number, to: number): Note[] {
    const notes: Note[] = [];
    for (let bar = Math.max(0, Math.floor(from / BAR_MS)); bar * BAR_MS < Math.min(to, calmUntil); bar++) notes.push(...barOf(bar));
    return notes.filter(n => n.at >= from && n.at < to);
  }

  return {
    bar: barOf,
    between(from, to) {
      const after = to > durationMs ? finaleBetween(finale, from - durationMs, to - durationMs).map(n => ({ ...n, at: n.at + durationMs })) : [];
      return [...playing(from, to), ...stretch(single, from, to), ...seconds(from, to), ...after];
    },
  };
}

// ── the alarm ───────────────────────────────────────────────────────────────
export const ALARM_FROM_MS = 7_000;
const ALARM_EVERY_MS = 2_000, ALARM_UNTIL_MS = 127_000, ALARM_RISE_MS = 12_000;
const ALARM_TUNE = [84, 88, 91, 96, 91, 88];

function alarm(round: number): Note[] {
  const start = ALARM_FROM_MS + round * ALARM_EVERY_MS;
  const gain = 0.55 + 0.95 * Math.min(1, round * ALARM_EVERY_MS / ALARM_RISE_MS);
  return ALARM_TUNE.flatMap((pitch, k): Note[] => [
    { at: start + k * 160, voice: 'bell', part: 'alarm', pitch, ms: 900, gain },
    { at: start + k * 160, voice: 'pluck', part: 'alarm', pitch: pitch - 12, ms: 300, gain: gain * 0.7 },
    ...(k === 0 ? [72, 76, 79].map((p): Note => ({ at: start, voice: 'brass', part: 'alarm', pitch: p, ms: 1_100, gain: gain * 0.36 })) : []),
  ]);
}

/** What a world plays after zero, and the alarm. Times are counted from zero. */
export function finaleBetween(own: readonly Note[], from: number, to: number): Note[] {
  const rounds: Note[] = [], first = Math.max(0, Math.floor((from - ALARM_FROM_MS) / ALARM_EVERY_MS));
  for (let r = first; ALARM_FROM_MS + r * ALARM_EVERY_MS < Math.min(to, ALARM_UNTIL_MS); r++) rounds.push(...alarm(r));
  return [...stretch(own, from, to), ...rounds.filter(n => n.at >= from && n.at < to)];
}
