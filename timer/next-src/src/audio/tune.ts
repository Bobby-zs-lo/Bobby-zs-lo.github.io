// What composers share: chords, and melodies that never repeat bar for bar but
// always fit. Details come from repeatable random numbers.
import { randomAt } from '../core/rng.ts';
import type { Note } from './score.ts';

export const BAR_MS = 2_000;                 // 120 beats per minute, so every full second falls on a beat
export const EIGHTH = BAR_MS / 8;
/** Semitones above C. */
export type Chord = readonly number[];
/** Everything an instrument plays in one bar. */
export type Player = (bar: number) => Omit<Note, 'part'>[];

/** The time of an eighth in a bar. */
export const at = (bar: number, eighth: number): number => bar * BAR_MS + eighth * EIGHTH;

export function nearestIn(chord: Chord, pitch: number): number {
  const all = chord.flatMap(c => [36, 48, 60, 72, 84].map(o => o + c));
  return all.reduce((best, p) => Math.abs(p - pitch) < Math.abs(best - pitch) ? p : best);
}

export interface MelodyRules {
  readonly seed: number;
  readonly chordAt: (bar: number) => Chord;
  /** Notes in semitones above C that always fit, in rising order. */
  readonly scale: readonly number[];
  /** Pitch of the C from which the scale steps are counted. */
  readonly from: number;
  /** Parts of the bar on which notes begin; one of these is chosen for every bar. */
  readonly rhythms: readonly (readonly number[])[];
  /** Parts in a bar: 8 when left out, 6 for a bar that rocks. */
  readonly parts?: number;
  /** The rhythm that closes eight bars. */
  readonly cadence?: readonly number[];
}
export interface Sung { readonly eighth: number; readonly pitch: number; readonly length: number }

const ARC = [0, 2, 3, 1];                    // each four-bar phrase climbs and comes back

export function createMelody({ seed: first, chordAt, scale, from, rhythms, parts = 8, cadence = [0, 2, 4] }: MelodyRules): (bar: number) => Sung[] {
  const stepPitch = (step: number) => from + Math.floor(step / scale.length) * 12 + scale[((step % scale.length) + scale.length) % scale.length]!;
  return bar => {
    const chord = chordAt(bar), phrase = bar % 4, theme = Math.floor(bar / 16) * 2 + Math.floor(bar / 8) % 2;
    const seed = first + theme * 31 + phrase;                                 // bars 1 to 4 return in bars 5 to 8, with a new ending
    const rhythm = phrase === 3 && bar % 8 === 7 ? cadence : rhythms[Math.floor(randomAt(seed, 0) * rhythms.length)]!;
    return rhythm.map((eighth, k) => {
      const wander = Math.floor(randomAt(seed, k + 1) * 4) - 1;
      const free = stepPitch(ARC[phrase]! + wander);
      const pitch = eighth % (parts / 2) === 0 ? nearestIn(chord, free) : free;
      return { eighth, pitch, length: (rhythm[k + 1] ?? parts) - eighth };
    });
  };
}
