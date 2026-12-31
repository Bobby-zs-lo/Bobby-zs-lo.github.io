// Plays the score in step with the timer. It looks a little ahead and hands
// the notes to the sound card, which plays them exactly on time.
import type { Note, Score } from './score.ts';
import { AHEAD_HIDDEN_MS, AHEAD_MS, createSequencer, EVERY_MS, type Moment } from './sequence.ts';
import { createStudio, MASTER, playNote, type Studio } from './voices.ts';

const FADE_S = 0.12;
const TAP: Note = { at: 0, voice: 'block', part: 'block', pitch: 84, ms: 90, gain: 0.3 };

export interface SoundPlayer {
  /** Must be called from a tap or key press: browsers do not allow sound before that. */
  unlock(): void;
  /** Can anything be heard right now? */
  audible(): boolean;
  /** Sound stops during a phone call or a locked screen. Call when the page is shown again. */
  resume(): void;
  setScore(score: Score): void;
  setMuted(muted: boolean): void;
  /** The small sound of a button. */
  tap(): void;
  /** Single sounds that begin now, whatever else is playing. Their `at` counts from now. */
  cue(notes: readonly Note[]): void;
  dispose(): void;
}

/** iPhones mute web sound with the ring switch. A timer must be heard, so this counts as media, like a video. */
function playWhenSilenced(): void {
  const { audioSession } = navigator as Navigator & { audioSession?: { type: string } };
  if (audioSession) audioSession.type = 'playback';
}

interface Bus { readonly dry: GainNode; readonly echo: GainNode; close(): void }

/** Notes are handed over early. Closing their bus silences those that have not sounded yet. */
function openBus(context: AudioContext, studio: Studio): Bus {
  const dry = context.createGain(), echo = context.createGain();
  dry.connect(studio.input);
  echo.connect(studio.echo);
  return {
    dry, echo,
    close() {
      for (const node of [dry, echo]) {
        node.gain.setTargetAtTime(0, context.currentTime, FADE_S / 3);
        setTimeout(() => node.disconnect(), 1_000);
      }
    },
  };
}

function wakeUp(context: AudioContext): void {
  if (context.state !== 'running') context.resume().catch(() => { /* the next tap tries again */ });
}

/** `moment` tells where the timer is right now. */
export function createPlayer(moment: () => Moment, isHidden: () => boolean): SoundPlayer {
  let context: AudioContext | null = null, studio: (Studio & { master: GainNode }) | null = null;
  let bus: Bus | null = null;
  const sequencer = createSequencer();
  let muted = false;

  function silence(): void { bus?.close(); bus = null; }

  function step(): void {
    if (!context || !studio || context.state !== 'running') return;
    const { cut, due } = sequencer.next(moment(), context.currentTime * 1000, isHidden() ? AHEAD_HIDDEN_MS : AHEAD_MS);
    if (cut) silence();
    if (!due.length) return;
    bus ??= openBus(context, studio);
    for (const { note, inMs } of due) playNote(studio, bus, note, context.currentTime + Math.max(0, inMs) / 1000);
  }

  function cue(notes: readonly Note[]): void {
    if (!context || !studio) return;
    for (const note of notes) playNote(studio, { dry: studio.input, echo: studio.echo }, note, context.currentTime + note.at / 1000);
  }

  const wake = setInterval(step, EVERY_MS);
  return {
    unlock() {
      if (!context) {
        playWhenSilenced();
        context = new AudioContext({ latencyHint: 'interactive' });
        studio = createStudio(context);
        if (muted) studio.master.gain.value = 0;
      }
      wakeUp(context);
    },
    audible: () => context?.state === 'running' && !muted,
    resume() { if (context) wakeUp(context); },
    setScore(score) { sequencer.setScore(score); silence(); },
    setMuted(next) {
      muted = next;
      if (context && studio) studio.master.gain.setTargetAtTime(next ? 0 : MASTER, context.currentTime, 0.03);
    },
    tap() { cue([TAP]); },
    cue,
    dispose() { clearInterval(wake); void context?.close(); },
  };
}
