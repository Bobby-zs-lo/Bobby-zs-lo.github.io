// Plays the score in step with the timer. It looks a little ahead and hands
// the notes to the sound card, which plays them exactly on time.
import type { Note, Score } from './score.ts';
import { createStudio, MASTER, playNote, type Studio } from './voices.ts';

const AHEAD_MS = 350, AHEAD_HIDDEN_MS = 1_600;      // a hidden page is only woken once per second
const EVERY_MS = 90;
const JUMP_MS = 500;                                // further away than this: the timer was moved, start afresh
const FADE_S = 0.12;
const TAP: Note = { at: 0, voice: 'block', part: 'block', pitch: 84, ms: 90, gain: 0.3 };

/** `ms` counts from the start of the timer and goes on after zero. */
export interface Moment { readonly playing: boolean; readonly ms: number }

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
  let score: Score | null = null, muted = false, playing = false, done = 0;

  function silence(): void { bus?.close(); bus = null; }

  function step(): void {
    if (!context || !studio || context.state !== 'running') return;
    const now = moment();
    const jumped = now.ms > done + JUMP_MS || now.ms < done - AHEAD_HIDDEN_MS - JUMP_MS;
    if (now.playing !== playing || (playing && jumped)) {
      silence();
      playing = now.playing;
      done = now.ms;
    }
    if (!playing || !score) return;
    bus ??= openBus(context, studio);
    const until = now.ms + (isHidden() ? AHEAD_HIDDEN_MS : AHEAD_MS);
    if (until <= done) return;
    for (const note of score.between(done, until)) playNote(studio, bus, note, context.currentTime + Math.max(0, note.at - now.ms) / 1000);
    done = until;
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
    setScore(next) { score = next; silence(); playing = false; },
    setMuted(next) {
      muted = next;
      if (context && studio) studio.master.gain.setTargetAtTime(next ? 0 : MASTER, context.currentTime, 0.03);
    },
    tap() { cue([TAP]); },
    cue,
    dispose() { clearInterval(wake); void context?.close(); },
  };
}
