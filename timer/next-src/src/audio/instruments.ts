// The instruments, made from simple waves and noise. Each one gets a small set
// of tools (see voices.ts) and the note it has to play.
import type { Voice } from './score.ts';

export interface Shape { readonly attack: number; readonly hold?: number; readonly fade: number }
export interface Tools {
  /** When the note begins, on the clock of the sound card. */
  readonly when: number;
  /** Loudness over time. `echo` is the share that is sent into the hall. */
  envelope(gain: number, shape: Shape, echo: number): GainNode;
  tone(type: OscillatorType, frequency: number, to: AudioNode, length: number, detune?: number): OscillatorNode;
  filter(type: BiquadFilterType, frequency: number, to: AudioNode, q?: number): BiquadFilterNode;
  hiss(to: AudioNode, length: number): void;
  /** Vibrato: speed in hertz, depth as a part of the pitch. */
  shake(tone: OscillatorNode, speed: number, depth: number): void;
}
export interface Sound { readonly gain: number; readonly f: number; readonly seconds: number }

export const INSTRUMENTS: Readonly<Record<Voice, (tools: Tools, sound: Sound) => void>> = {
  bell({ envelope, tone }, { gain, f, seconds }) {
    tone('sine', f, envelope(gain * 0.5, { attack: 0.003, fade: seconds }, 0.5), seconds);
    tone('sine', f * 3, envelope(gain * 0.11, { attack: 0.002, fade: seconds * 0.3 }, 0.3), seconds * 0.35);
    tone('sine', f * 5.4, envelope(gain * 0.045, { attack: 0.001, fade: 0.07 }, 0), 0.09);
  },
  bass({ envelope, tone, filter }, { gain, f, seconds }) {
    const g = envelope(gain * 0.62, { attack: 0.008, fade: seconds }, 0);
    tone('triangle', f, filter('lowpass', 480, g), seconds);
    tone('sine', f * 2, envelope(gain * 0.16, { attack: 0.005, fade: seconds * 0.5 }, 0), seconds * 0.6);       // so that small phone speakers can play it
  },
  shaker({ envelope, filter, hiss }, { gain, seconds }) {
    hiss(filter('highpass', 6_500, envelope(gain, { attack: 0.012, fade: seconds }, 0.05)), seconds);
  },
  pluck({ envelope, tone }, { gain, f, seconds }) {
    tone('sine', f, envelope(gain * 0.75, { attack: 0.003, fade: seconds + 0.12 }, 0.3), seconds + 0.12);
    tone('sine', f * 4, envelope(gain * 0.2, { attack: 0.002, fade: 0.06 }, 0.1), 0.08);
  },
  flute({ envelope, tone, filter, hiss, shake }, { gain, f, seconds }) {
    const hold = Math.max(0, seconds - 0.14), g = envelope(gain * 0.52, { attack: 0.045, hold, fade: 0.11 }, 0.45);
    const o = tone('sine', f, g, seconds + 0.05);
    tone('triangle', f, filter('lowpass', f * 2.2, envelope(gain * 0.16, { attack: 0.06, hold, fade: 0.09 }, 0.2)), seconds + 0.05);
    hiss(filter('bandpass', f * 2, envelope(gain * 0.05, { attack: 0.02, fade: 0.1 }, 0), 3), 0.12);
    if (seconds > 0.4) shake(o, 5.2, 0.006);
  },
  block({ envelope, tone }, { gain, f, seconds }) {
    tone('sine', f, envelope(gain, { attack: 0.001, fade: seconds }, 0.2), seconds); tone('triangle', f * 2.4, envelope(gain * 0.3, { attack: 0.001, fade: 0.025 }, 0), 0.04);
  },
  pad({ envelope, tone, filter }, { gain, f, seconds }) {
    const g = filter('lowpass', 1_100, envelope(gain * 0.4, { attack: 0.45, hold: Math.max(0, seconds - 0.9), fade: 0.5 }, 0.4));
    tone('sawtooth', f, g, seconds + 0.1, -6); tone('sawtooth', f, g, seconds + 0.1, 6);
  },
  drum({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    const o = tone('sine', 118, envelope(gain * 0.8, { attack: 0.002, fade: seconds }, 0.05), seconds);
    o.frequency.exponentialRampToValueAtTime(52, when + 0.11);
    hiss(filter('lowpass', 1_600, envelope(gain * 0.12, { attack: 0.001, fade: 0.03 }, 0)), 0.04);
  },
  brass({ envelope, tone, filter, when }, { gain, f, seconds }) {
    const hold = Math.max(0, seconds - 0.16), g = envelope(gain * 0.3, { attack: 0.03, hold, fade: 0.14 }, 0.45);
    const soft = filter('lowpass', f * 1.6, g);
    soft.frequency.linearRampToValueAtTime(f * 4.5, when + 0.07);
    soft.frequency.linearRampToValueAtTime(f * 2.6, when + seconds);
    tone('sawtooth', f, soft, seconds + 0.05, -5); tone('sawtooth', f, soft, seconds + 0.05, 5);
  },
  clink({ envelope, tone, filter, hiss }, { gain, seconds }) {
    for (const [partial, share] of [[2_310, 0.5], [3_720, 0.3], [5_480, 0.16]] as const) tone('sine', partial, envelope(gain * share, { attack: 0.001, fade: seconds }, 0.25), seconds);
    hiss(filter('bandpass', 2_600, envelope(gain * 0.5, { attack: 0.001, fade: 0.018 }, 0.1), 1.2), 0.03);
  },
  thud({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    const o = tone('sine', 190, envelope(gain * 0.8, { attack: 0.002, fade: seconds }, 0.1), seconds);
    o.frequency.exponentialRampToValueAtTime(95, when + 0.07);
    hiss(filter('lowpass', 900, envelope(gain * 0.5, { attack: 0.001, fade: 0.05 }, 0.1)), 0.06);
  },
  harp({ envelope, tone, filter }, { gain, f, seconds }) {
    tone('triangle', f, filter('lowpass', f * 5, envelope(gain * 0.62, { attack: 0.003, fade: seconds }, 0.55)), seconds);
    tone('sine', f * 2, envelope(gain * 0.16, { attack: 0.002, fade: seconds * 0.4 }, 0.3), seconds * 0.45);
  },
  strings({ envelope, tone, filter }, { gain, f, seconds }) {
    const attack = Math.min(0.16, seconds * 0.22), g = filter('lowpass', Math.min(2_600, f * 5), envelope(gain * 0.36, { attack, hold: Math.max(0, seconds - attack - 0.14), fade: 0.18 }, 0.5));
    tone('sawtooth', f, g, seconds + 0.1, -7); tone('sawtooth', f, g, seconds + 0.1, 8);
  },
  /** Many voices singing "ah": the peaks of that vowel, cut out of a buzz. */
  choir({ envelope, tone, filter }, { gain, f, seconds }) {
    const g = envelope(gain, { attack: 0.42, hold: Math.max(0, seconds - 0.9), fade: 0.55 }, 0.75);
    for (const [peak, share] of [[700, 0.9], [1_150, 0.5], [2_700, 0.18]] as const) {
      const throat = filter('bandpass', peak, g, 5 * share + 2);
      tone('sawtooth', f, throat, seconds + 0.1, -9); tone('sawtooth', f, throat, seconds + 0.1, 7);
    }
  },
  cello({ envelope, tone, filter, shake }, { gain, f, seconds }) {
    const hold = Math.max(0, seconds - 0.24), g = envelope(gain * 0.42, { attack: 0.07, hold, fade: 0.17 }, 0.55);
    const o = tone('sawtooth', f, filter('lowpass', Math.min(1_900, f * 5), g), seconds + 0.1);
    tone('triangle', f, g, seconds + 0.1);
    if (seconds > 0.4) shake(o, 5.6, 0.007);
  },
  timpani({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    tone('sine', f * 1.22, envelope(gain * 0.85, { attack: 0.003, fade: seconds }, 0.35), seconds).frequency.exponentialRampToValueAtTime(f, when + 0.09);
    tone('sine', f * 2.98, envelope(gain * 0.22, { attack: 0.002, fade: seconds * 0.4 }, 0.3), seconds * 0.45);       // for small speakers
    hiss(filter('lowpass', 1_100, envelope(gain * 0.3, { attack: 0.001, fade: 0.05 }, 0.2)), 0.06);
  },
  coin({ envelope, tone }, { gain, seconds }) {
    for (const [partial, share] of [[3_140, 0.42], [5_030, 0.34], [7_410, 0.16]] as const) tone('sine', partial, envelope(gain * share, { attack: 0.001, fade: seconds }, 0.3), seconds);
  },
  /** A very large animal: a rough low tone, and breath. */
  growl({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    const shape = { attack: seconds * 0.16, hold: seconds * 0.42, fade: seconds * 0.42 }, throat = filter('lowpass', 420, envelope(gain * 0.6, shape, 0.6), 2);
    throat.frequency.linearRampToValueAtTime(980, when + seconds * 0.35); throat.frequency.linearRampToValueAtTime(260, when + seconds);
    for (const [low, high, cents] of [[62, 96, 0], [63, 97, 28], [31, 48, -14]] as const) {
      const o = tone('sawtooth', low, throat, seconds, cents);
      o.frequency.linearRampToValueAtTime(high, when + seconds * 0.3); o.frequency.linearRampToValueAtTime(low * 0.72, when + seconds);
    }
    hiss(filter('bandpass', 620, envelope(gain * 0.55, shape, 0.5), 0.8), seconds);
  },
  fire({ envelope, filter, hiss, when }, { gain, seconds }) {
    const flame = filter('lowpass', 500, envelope(gain, { attack: 0.18, hold: seconds * 0.5, fade: seconds * 0.45 }, 0.35));
    flame.frequency.linearRampToValueAtTime(2_400, when + 0.4); flame.frequency.linearRampToValueAtTime(400, when + seconds);
    hiss(flame, seconds);
  },
  gust({ envelope, filter, hiss, when }, { gain, seconds }) {
    const air = filter('bandpass', 240, envelope(gain, { attack: seconds * 0.4, fade: seconds * 0.6 }, 0.4), 1.1);
    air.frequency.linearRampToValueAtTime(900, when + seconds * 0.45); air.frequency.linearRampToValueAtTime(200, when + seconds);
    hiss(air, seconds);
  },
  /** A bite into something crisp: two short crunches. */
  munch({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    hiss(filter('bandpass', 1_500, envelope(gain * 0.9, { attack: 0.002, fade: seconds * 0.45 }, 0.04), 1.1), seconds * 0.5);
    hiss(filter('bandpass', 2_700, envelope(gain * 0.45, { attack: seconds * 0.55, fade: seconds * 0.35 }, 0.04), 1.4), seconds);
    tone('sine', 230, envelope(gain * 0.5, { attack: 0.002, fade: 0.05 }, 0), 0.07).frequency.exponentialRampToValueAtTime(120, when + 0.05);
  },
  /** Something round hops: a short tone that slides up. */
  pop({ envelope, tone, when }, { gain, f, seconds }) {
    tone('sine', f, envelope(gain * 0.8, { attack: 0.004, fade: seconds }, 0.2), seconds).frequency.exponentialRampToValueAtTime(f * 2, when + seconds * 0.6);
  },
  /** A very small, very happy animal. */
  squeak({ envelope, tone, filter, when }, { gain, f, seconds }) {
    const o = tone('triangle', f, filter('lowpass', f * 3, envelope(gain * 0.5, { attack: 0.02, hold: seconds * 0.3, fade: seconds * 0.6 }, 0.35)), seconds);
    o.frequency.linearRampToValueAtTime(f * 1.35, when + seconds * 0.35); o.frequency.linearRampToValueAtTime(f * 0.92, when + seconds);
  },
  snore({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    const shape = { attack: seconds * 0.45, fade: seconds * 0.5 }, nose = filter('bandpass', 420, envelope(gain * 0.8, shape, 0.2), 1.6);
    nose.frequency.linearRampToValueAtTime(760, when + seconds * 0.45); nose.frequency.linearRampToValueAtTime(300, when + seconds);
    tone('sawtooth', f, nose, seconds); hiss(filter('bandpass', 900, envelope(gain * 0.35, shape, 0.2), 0.9), seconds);
  },
  /** Air on its way up: a small round tone that slides higher and is gone. */
  bubble({ envelope, tone, when }, { gain, f, seconds }) {
    tone('sine', f * 0.55, envelope(gain * 0.8, { attack: 0.012, fade: seconds }, 0.35), seconds).frequency.exponentialRampToValueAtTime(f * 1.3, when + seconds);
  },
  /** A giant of the deep sings: one long note that climbs, wavers and sinks. */
  song({ envelope, tone, filter, shake, when }, { gain, f, seconds }) {
    const shape = { attack: seconds * 0.22, hold: seconds * 0.33, fade: seconds * 0.45 }, chest = filter('lowpass', f * 5, envelope(gain * 0.55, shape, 0.9));
    for (const [type, partial, share] of [['sine', 1, 1], ['triangle', 2, 0.35], ['sawtooth', 0.5, 0.22]] as const) {
      const o = tone(type, f * partial * 0.75, share === 1 ? chest : filter('lowpass', f * 4, envelope(gain * share * 0.5, shape, 0.9)), seconds);
      o.frequency.exponentialRampToValueAtTime(f * partial * 1.34, when + seconds * 0.38); o.frequency.exponentialRampToValueAtTime(f * partial * 0.89, when + seconds);
      shake(o, 4.4, 0.012);
    }
  },
  splash({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    const water = filter('lowpass', 5_200, envelope(gain * 0.8, { attack: 0.015, hold: seconds * 0.12, fade: seconds * 0.85 }, 0.4));
    water.frequency.exponentialRampToValueAtTime(700, when + seconds);
    hiss(water, seconds);
    tone('sine', 120, envelope(gain * 0.7, { attack: 0.004, fade: 0.28 }, 0.2), 0.3).frequency.exponentialRampToValueAtTime(48, when + 0.25);
  },
  /** A long board with silk strings: bright when it is plucked, soon mellow, and pressed a little sharp at first. */
  zither({ envelope, tone, filter, shake, when }, { gain, f, seconds }) {
    const wood = filter('lowpass', Math.min(9_000, f * 9), envelope(gain * 0.46, { attack: 0.002, fade: seconds }, 0.4));
    wood.frequency.exponentialRampToValueAtTime(f * 2, when + seconds * 0.5);
    for (const [type, cents] of [['sawtooth', -3], ['triangle', 4]] as const) {
      const string = tone(type, f * 1.018, wood, seconds, cents);
      string.frequency.exponentialRampToValueAtTime(f, when + 0.07);
      if (seconds > 0.8) shake(string, 5.4, 0.005);
    }
    tone('sine', f * 4, envelope(gain * 0.12, { attack: 0.001, fade: 0.05 }, 0.1), 0.06);
  },
  /** A bamboo flute: it slides into its notes, and a thin skin over one hole makes it buzz. */
  bamboo({ envelope, tone, filter, hiss, shake, when }, { gain, f, seconds }) {
    const hold = Math.max(0, seconds - 0.10), shape = { attack: 0.028, hold, fade: 0.08 }, air = envelope(gain * 0.50, shape, 0.5);
    const slides = (o: OscillatorNode, to: number): void => { o.frequency.exponentialRampToValueAtTime(to, when + 0.05); if (seconds > 0.35) shake(o, 5.8, 0.010); };
    slides(tone('sine', f * 0.945, air, seconds + 0.05), f);
    slides(tone('sine', f * 2 * 0.945, envelope(gain * 0.15, shape, 0.4), seconds + 0.05), f * 2);
    slides(tone('sawtooth', f * 0.945, filter('bandpass', Math.min(7_000, f * 5), envelope(gain * 0.20, shape, 0.3), 1.3), seconds + 0.05), f);
    hiss(filter('bandpass', Math.min(8_000, f * 3), envelope(gain * 0.09, { attack: 0.01, fade: 0.08 }, 0.1), 2), 0.1);
  },
  /** Two strings and a small box of wood: a fiddle that sounds like a voice. */
  erhu({ envelope, tone, filter, shake, when }, { gain, f, seconds }) {
    const shape = { attack: 0.09, hold: Math.max(0, seconds - 0.24), fade: 0.15 }, box = envelope(gain * 0.95, shape, 0.55);
    for (const [peak, share] of [[820, 0.8], [1_450, 0.55], [2_900, 0.25]] as const) {
      const string = tone('sawtooth', f * 0.89, filter('bandpass', peak, box, 2.2 - share), seconds + 0.1);
      string.frequency.exponentialRampToValueAtTime(f, when + 0.11);
      if (seconds > 0.35) shake(string, 6.1, 0.013);
    }
  },
  /** A violin: rosin on a string, a wooden body that answers at three places, and a vibrato that comes in late. */
  violin({ envelope, tone, filter, hiss, shake, when }, { gain, f, seconds }) {
    const attack = Math.min(0.07, seconds * 0.25), shape = { attack, hold: Math.max(0, seconds - attack - 0.10), fade: 0.10 }, body = envelope(gain * 0.62, shape, 0.55);
    const string = (to: AudioNode, cents: number): void => { const o = tone('sawtooth', f * 0.985, to, seconds + 0.05, cents); o.frequency.exponentialRampToValueAtTime(f, when + 0.04); if (seconds > 0.3) shake(o, 5.9, 0.0085); };
    string(filter('lowpass', Math.min(5_200, f * 4.2), envelope(gain * 0.20, shape, 0.5)), 0);
    for (const [peak, share] of [[480, 0.9], [1_050, 1.2], [2_600, 1.6]] as const) string(filter('bandpass', peak, body, share), peak % 7 - 3);
    hiss(filter('bandpass', 3_400, envelope(gain * 0.05, { attack: 0.004, fade: 0.05 }, 0.1), 1), 0.06);
  },
  /** A piece of ice breaks out of the crystal: a small crack, and a note of glass. */
  crystal({ envelope, tone, filter, hiss }, { gain, f, seconds }) {
    hiss(filter('highpass', 4_200, envelope(gain * 0.55, { attack: 0.001, fade: 0.03 }, 0.3)), 0.04);
    for (const [partial, share, long] of [[1, 0.46, 1], [2.32, 0.20, 0.6], [4.25, 0.10, 0.35], [6.63, 0.05, 0.2]] as const) tone('sine', f * partial, envelope(gain * share, { attack: 0.002, fade: seconds * long }, 0.7), seconds * long);
  },
  /** The red drum of the festival. */
  tanggu({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    tone('sine', f * 1.7, envelope(gain * 0.95, { attack: 0.002, fade: seconds }, 0.22), seconds).frequency.exponentialRampToValueAtTime(f, when + 0.07);
    tone('triangle', f * 3.1, envelope(gain * 0.30, { attack: 0.001, fade: seconds * 0.35 }, 0.15), seconds * 0.4).frequency.exponentialRampToValueAtTime(f * 2.2, when + 0.06);
    hiss(filter('lowpass', 2_300, envelope(gain * 0.36, { attack: 0.001, fade: 0.035 }, 0.1)), 0.05);
  },
  /** Bronze. The small one rises after it is struck, the large one sinks. */
  gong({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    const bend = f > 300 ? 1.13 : 0.93;
    for (const [partial, share, long] of [[1, 0.42, 1], [1.52, 0.26, 0.7], [2.41, 0.22, 0.5], [3.34, 0.12, 0.32], [4.87, 0.07, 0.2]] as const) {
      tone('sine', f * partial, envelope(gain * share, { attack: 0.004, fade: seconds * long }, 0.45), seconds * long).frequency.exponentialRampToValueAtTime(f * partial * bend, when + Math.min(0.45, seconds * 0.5));
    }
    hiss(filter('bandpass', 3_400, envelope(gain * 0.16, { attack: 0.002, fade: 0.09 }, 0.3), 0.9), 0.1);
  },
  cymbal({ envelope, tone, filter, hiss }, { gain, seconds }) {
    hiss(filter('highpass', 4_800, envelope(gain * 0.75, { attack: 0.002, fade: seconds }, 0.2)), seconds);
    for (const [partial, share] of [[2_890, 0.10], [4_170, 0.09], [6_230, 0.06]] as const) tone('square', partial, envelope(gain * share, { attack: 0.001, fade: seconds * 0.5 }, 0.2), seconds * 0.5);
  },
  /** One of a string of firecrackers, far enough away to be fun. */
  cracker({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    hiss(filter('bandpass', 2_400, envelope(gain, { attack: 0.001, fade: seconds }, 0.4), 0.6), seconds);
    tone('triangle', 420, envelope(gain * 0.5, { attack: 0.001, fade: 0.03 }, 0.2), 0.04).frequency.exponentialRampToValueAtTime(140, when + 0.03);
  },
  /** A soft piano: felt on strings, bright for a moment, then round. */
  piano({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    const felt = filter('lowpass', Math.min(5_200, f * 8), envelope(gain * 0.58, { attack: 0.005, fade: seconds }, 0.5));
    felt.frequency.exponentialRampToValueAtTime(f * 2.4, when + seconds * 0.45);
    tone('triangle', f, felt, seconds, -2); tone('triangle', f, felt, seconds, 3);
    tone('sine', f * 2.003, envelope(gain * 0.20, { attack: 0.003, fade: seconds * 0.55 }, 0.4), seconds * 0.6);
    tone('sine', f * 3.01, envelope(gain * 0.07, { attack: 0.002, fade: seconds * 0.25 }, 0.3), seconds * 0.3);
    hiss(filter('lowpass', 1_400, envelope(gain * 0.09, { attack: 0.001, fade: 0.018 }, 0)), 0.025);
  },
  /** A spark leaves the star: a breath of glass that falls a little and is gone. */
  spark({ envelope, tone, when }, { gain, f, seconds }) {
    for (const [partial, share, long] of [[1, 0.5, 1], [2.76, 0.17, 0.45], [4.1, 0.07, 0.25]] as const) {
      tone('sine', f * partial * 1.05, envelope(gain * share, { attack: 0.006, fade: seconds * long }, 0.85), seconds * long).frequency.exponentialRampToValueAtTime(f * partial, when + 0.09);
    }
  },
  /** An electric guitar that sings: two strings against each other, one an octave below, bent up into the note. */
  lead({ envelope, tone, filter, hiss, shake, when }, { gain, f, seconds }) {
    const shape = { attack: 0.012, hold: Math.max(0, seconds - 0.09), fade: 0.08 }, box = filter('lowpass', Math.min(4_600, f * 5.5), envelope(gain * 0.30, shape, 0.38), 1.5);
    box.frequency.linearRampToValueAtTime(Math.min(3_000, f * 3.2), when + seconds);
    for (const [type, partial, cents, share] of [['sawtooth', 1, -7, 1], ['sawtooth', 1, 8, 1], ['square', 0.5, 0, 0]] as const) {
      const string = tone(type, f * partial * 0.955, share ? box : filter('lowpass', 1_500, envelope(gain * 0.10, shape, 0.2)), seconds + 0.05, cents);
      string.frequency.exponentialRampToValueAtTime(f * partial, when + 0.045);
      if (seconds > 0.4) shake(string, 6.2, 0.011);
    }
    hiss(filter('bandpass', 2_800, envelope(gain * 0.10, { attack: 0.001, fade: 0.02 }, 0), 1), 0.03);
  },
  snare({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    hiss(filter('highpass', 1_500, envelope(gain * 0.85, { attack: 0.001, fade: seconds }, 0.16)), seconds);
    tone('triangle', 230, envelope(gain * 0.65, { attack: 0.001, fade: seconds * 0.55 }, 0.05), seconds * 0.6).frequency.exponentialRampToValueAtTime(165, when + 0.05);
  },
  /** A sword goes through the air and rings on armour. */
  blade({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    const air = filter('bandpass', 1_100, envelope(gain * 0.95, { attack: 0.035, fade: Math.min(0.2, seconds * 0.5) }, 0.2), 1.6);
    air.frequency.exponentialRampToValueAtTime(5_600, when + 0.10);
    hiss(air, 0.25);
    for (const [partial, share, long] of [[1, 0.30, 1], [2.76, 0.26, 0.7], [5.4, 0.13, 0.35]] as const) tone('sine', f * partial, envelope(gain * share, { attack: 0.004, fade: seconds * long }, 0.45), seconds * long);
  },
  /** Something enormous is hit: a boom that sinks, breaking stone, and dust. */
  slam({ envelope, tone, filter, hiss, when }, { gain, seconds }) {
    tone('sine', 128, envelope(gain * 0.95, { attack: 0.003, fade: seconds * 0.8 }, 0.25), seconds).frequency.exponentialRampToValueAtTime(36, when + 0.38);
    tone('triangle', 236, envelope(gain * 0.36, { attack: 0.002, fade: 0.2 }, 0.2), 0.24).frequency.exponentialRampToValueAtTime(82, when + 0.17);        // for small speakers
    hiss(filter('bandpass', 1_900, envelope(gain * 0.50, { attack: 0.001, fade: 0.07 }, 0.25), 0.7), 0.1);
    const dust = filter('lowpass', 2_000, envelope(gain * 0.42, { attack: 0.02, fade: seconds }, 0.45));
    dust.frequency.exponentialRampToValueAtTime(190, when + seconds);
    hiss(dust, seconds);
  },
  /** A sword of light: glass and steel, bent upwards, and a long echo. */
  shing({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    for (const [partial, share, long] of [[1, 0.42, 1], [2.32, 0.26, 0.75], [3.93, 0.15, 0.5]] as const) tone('sine', f * partial * 0.92, envelope(gain * share, { attack: 0.012, fade: seconds * long }, 0.9), seconds * long).frequency.exponentialRampToValueAtTime(f * partial, when + 0.10);
    const air = filter('bandpass', 2_600, envelope(gain * 0.40, { attack: 0.02, fade: 0.16 }, 0.5), 2);
    air.frequency.exponentialRampToValueAtTime(8_000, when + 0.14); hiss(air, 0.2);
  },
  /** A door as heavy as a house turns on old hinges: iron that sticks, slips and sticks again. */
  creak({ envelope, tone, filter, hiss, shake, when }, { gain, f, seconds }) {
    const shape = { attack: seconds * 0.3, hold: seconds * 0.25, fade: seconds * 0.45 };
    for (const [peak, share, narrow] of [[310, 1, 5], [820, 0.8, 9], [1_720, 0.35, 12]] as const) {
      const iron = tone('sawtooth', f, filter('bandpass', peak, envelope(gain * share, shape, 0.6), narrow), seconds);
      iron.frequency.linearRampToValueAtTime(f * 1.55, when + seconds * 0.55); iron.frequency.linearRampToValueAtTime(f * 1.1, when + seconds);
      shake(iron, 6.5, 0.16);
    }
    hiss(filter('lowpass', 260, envelope(gain * 0.9, shape, 0.4)), seconds);
  },
  /** A magpie: two beats of its wings and a small call. */
  chirp({ envelope, tone, filter, hiss, when }, { gain, f, seconds }) {
    hiss(filter('bandpass', 900, envelope(gain * 0.55, { attack: seconds * 0.3, fade: seconds * 0.6 }, 0.1), 0.9), seconds);
    const call = tone('triangle', f, envelope(gain * 0.42, { attack: 0.012, hold: seconds * 0.25, fade: seconds * 0.5 }, 0.45), seconds);
    call.frequency.exponentialRampToValueAtTime(f * 1.3, when + seconds * 0.22); call.frequency.exponentialRampToValueAtTime(f * 0.94, when + seconds * 0.8);
  },
};
