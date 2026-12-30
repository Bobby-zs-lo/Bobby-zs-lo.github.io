// The studio: hall, limiter and the tools the instruments are made with. The
// same code plays live and, in the checks, into a recording that can be measured.
import { INSTRUMENTS, type Tools } from './instruments.ts';
import type { Note } from './score.ts';

export interface Studio {
  readonly context: BaseAudioContext;
  /** Everything goes in here. */
  readonly input: AudioNode;
  readonly echo: AudioNode;
  readonly noise: AudioBuffer;
}

export const MASTER = 0.72;
const hertz = (pitch: number) => 440 * 2 ** ((pitch - 69) / 12);

function noiseBuffer(context: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * seconds), context.sampleRate), data = buffer.getChannelData(0);
  let state = 12345;
  for (let i = 0; i < data.length; i++) { state = (state * 1_103_515_245 + 12_345) % 2_147_483_648; data[i] = state / 1_073_741_824 - 1; }
  return buffer;
}

/** The ring of a small stone hall. */
function hall(context: BaseAudioContext, noise: AudioBuffer): AudioBuffer {
  const length = Math.floor(context.sampleRate * 1.3), buffer = context.createBuffer(2, length, context.sampleRate), from = noise.getChannelData(0);
  for (const side of [0, 1]) {
    const data = buffer.getChannelData(side);
    let soft = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      soft += ((from[(i * 7 + side * 3_331) % from.length] ?? 0) - soft) * (0.5 - 0.4 * t);     // darker as it fades
      data[i] = soft * (1 - t) ** 3;
    }
  }
  return buffer;
}

export function createStudio(context: BaseAudioContext, output: AudioNode = context.destination): Studio & { readonly master: GainNode } {
  const master = context.createGain(), limiter = context.createDynamicsCompressor(), input = context.createGain();
  const echo = context.createConvolver(), wet = context.createGain(), noise = noiseBuffer(context, 1);
  master.gain.value = MASTER;
  limiter.threshold.value = -8; limiter.knee.value = 6; limiter.ratio.value = 12; limiter.attack.value = 0.003; limiter.release.value = 0.18;
  echo.buffer = hall(context, noise);
  wet.gain.value = 0.5;
  input.connect(limiter);
  echo.connect(wet).connect(limiter);
  limiter.connect(master).connect(output);
  return { context, input, echo, noise, master };
}

interface Bus { readonly dry: AudioNode; readonly echo: AudioNode }

function toolsFor({ context, noise }: Studio, bus: Bus, when: number, seconds: number): Tools {
  return {
    when,
    envelope(gain, { attack, hold = 0, fade }, echo) {
      const g = context.createGain();
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(gain, when + attack);
      if (hold) g.gain.setValueAtTime(gain, when + attack + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, when + attack + hold + fade);
      g.connect(bus.dry);
      if (echo > 0) { const send = context.createGain(); send.gain.value = echo; g.connect(send).connect(bus.echo); }
      return g;
    },
    tone(type, frequency, to, length, detune = 0) {
      const o = context.createOscillator();
      // Set for the moment the note begins: otherwise a glide would start now, up to a third of a second too early.
      o.type = type; o.frequency.value = frequency; o.frequency.setValueAtTime(frequency, when); o.detune.value = detune;
      o.connect(to); o.start(when); o.stop(when + length + 0.05);
      return o;
    },
    filter(type, frequency, to, q = 0.7) {
      const b = context.createBiquadFilter();
      b.type = type; b.frequency.value = frequency; b.frequency.setValueAtTime(frequency, when); b.Q.value = q; b.connect(to);
      return b;
    },
    hiss(to, length) {
      const s = context.createBufferSource();
      s.buffer = noise; s.loop = length > noise.duration / 5; s.connect(to);
      s.start(when, when * 7 % 0.8); s.stop(when + length + 0.05);
    },
    shake(tone, speed, share) {
      const shaker = context.createOscillator(), depth = context.createGain();
      shaker.frequency.value = speed; depth.gain.setValueAtTime(0, when + 0.18); depth.gain.linearRampToValueAtTime(tone.frequency.value * share, when + 0.4);
      shaker.connect(depth).connect(tone.frequency); shaker.start(when); shaker.stop(when + seconds + 0.1);
    },
  };
}

export function playNote(studio: Studio, bus: Bus, note: Note, when: number): void {
  const seconds = note.ms / 1000;
  INSTRUMENTS[note.voice](toolsFor(studio, bus, when, seconds), { gain: note.gain, f: hertz(note.pitch), seconds });
}
