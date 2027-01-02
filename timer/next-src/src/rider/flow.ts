// How one age flows into the next, and one mount into the other. A wave or a leap
// takes as long to look at whether the timer hurries or not, so how far it has
// come is kept from picture to picture. Nothing here ever goes back.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { AGES, FIRST_LIGHT, hasteOf, tenthOf, type Ride } from './story.ts';

export interface Flow {
  /** Ages that the land has gone through: 3.4 is the wave from the third to the fourth, when four tenths of it are over. */
  readonly land: number;
  /** The same for mounts. */
  readonly mount: number;
  /** How far the light has gone towards the next age, before its gate. */
  readonly drift: number;
}

const WAVE_MS = 5_200, WAVE_SHARE = 0.55, LAST_WAVE_MS = 4_200, LEAP_MS = 900, LEAP_SHARE = 0.45, FADE_MS = 1_200;
/** So much of a leap lies before the gate. */
const BEFORE = 0.39;
/** Light and sky begin to change before the gate. */
const FORETOLD = 0.22, DRIFT_MS = 4_000;
/** Longer than this nobody looked. */
const GAP_MS = 400;

const waveMs = (r: Ride): number => r.finaleMs > 0 && !r.calm ? LAST_WAVE_MS : Math.min(r.calm ? FADE_MS : WAVE_MS, WAVE_SHARE * tenthOf(r) / hasteOf(r));
const leapMs = (r: Ride): number => r.finaleMs > 0 && !r.calm ? LEAP_MS : Math.min(r.calm ? FADE_MS : LEAP_MS, LEAP_SHARE * tenthOf(r) / hasteOf(r));
const clockOf = (r: Ride): number => r.calm ? r.elapsedMs : r.rideMs;
const EPS = 1e-6;
/** The age whose gate has been passed, and the mount that is due. */
const ageDue = (r: Ride): number => r.finaleMs > 0 ? FIRST_LIGHT : Math.min(AGES - 1, Math.floor(clockOf(r) / tenthOf(r) + EPS));
const mountDue = (r: Ride): number => r.finaleMs > 0 ? FIRST_LIGHT : !r.started ? 0 : Math.min(AGES, Math.floor((clockOf(r) + (r.calm ? 0 : BEFORE * leapMs(r) * hasteOf(r))) / tenthOf(r) + EPS));
const driftDue = (r: Ride, age: number): number => r.finaleMs > 0 || r.calm ? 0 : FORETOLD * smoothstep(WAVE_SHARE, 1, clockOf(r) / tenthOf(r) - age);

/** Without a past: as it would be if the timer had always run like a clock. */
export function flowAt(r: Ride): Flow {
  const age = ageDue(r), mount = mountDue(r), tenth = tenthOf(r), pace = hasteOf(r), since = r.finaleMs > 0 ? r.finaleMs : (clockOf(r) - age * tenth) / pace;
  const lead = r.calm ? 0 : BEFORE * leapMs(r), leapt = r.finaleMs > 0 ? r.finaleMs + BEFORE * LEAP_MS : (clockOf(r) - mount * tenth) / pace + lead;
  const land = age < 1 ? 0 : age - 1 + clamp01(since / waveMs(r));
  return { land, mount: mount < 1 ? 0 : mount - 1 + clamp01(leapt / leapMs(r)), drift: land < age ? FORETOLD * (r.calm ? 0 : 1) : driftDue(r, age) };
}
/** One way on: even, but faster when more than one is waiting. */
const on = (now: number, due: number, takesMs: number, ms: number): number => now >= due ? now : Math.min(due, now + ms / takesMs * Math.max(1, due - now));

export function stepFlow(flow: Flow, r: Ride, ms: number): Flow {
  const age = ageDue(r), mount = mountDue(r);
  if (r.calm && r.finaleMs > 0) return flowAt(r);                // a picture that stands still
  if (ms < 0 || ms > GAP_MS || age < Math.floor(flow.land) || mount < Math.floor(flow.mount)) return flowAt(r);
  const land = on(flow.land, age, waveMs(r), ms * (r.finaleMs > 0 || r.calm ? 1 : Math.min(1, r.pace)));
  // behind a finished wave the light of its age is whole, and the next one begins to shine through
  const isNew = Math.floor(land) > Math.floor(flow.land), rest = land === age, had = isNew ? 0 : flow.drift;
  return { land, mount: on(flow.mount, mount, leapMs(r), ms), drift: rest ? Math.max(had, Math.min(driftDue(r, age), had + FORETOLD * hasteOf(r) * ms / DRIFT_MS)) : had };
}

/** Between two things: `part` or `front` from 0 to 1. At rest both are the same. */
const split = (x: number): readonly [from: number, to: number, part: number] => { const k = Math.floor(x); return x === k ? [k, k, 1] : [k, k + 1, x - k]; };

/** `front` runs from 0, when the gate is passed, to 1, when the whole land has changed. */
export interface Change { readonly from: number; readonly to: number; readonly front: number }
export const changeOf = ({ land }: Flow): Change => { const [from, to, front] = split(land); return { from, to, front }; };
/** The wave begins slowly at the rider; at the end it rushes over the horizon, so that it leaves nothing behind. */
const WIDE = 250, GATHERS = 1.7, BEYOND = 310, LATE = 8;
export const frontRadius = (front: number): number => WIDE * front ** GATHERS + BEYOND * front ** LATE;

/** Which two lights are mixed, how far everywhere, and how far the wave is. */
export interface Lights { readonly from: number; readonly to: number; readonly share: number; readonly front: number }
export function lightsOf({ land, drift }: Flow): Lights {
  const [from, to, front] = split(land);
  return from === to ? { from, to: Math.min(FIRST_LIGHT, from + 1), share: drift, front: 0 } : { from, to, share: drift, front };
}
/** The mean of it, for lamps and haze. */
export const mixOf = ({ share, front }: Pick<Lights, 'share' | 'front'>): number => lerp(share, 1, smoothstep(0, 1, front));

/** A leap through a great gate: `part` from 0 to 1, and its two mounts. */
export interface Leap { readonly from: number; readonly to: number; readonly part: number }
export const leapOf = ({ mount }: Flow): Leap => { const [from, to, part] = split(mount); return { from, to, part }; };
/** How high above the road, 0 to 1. */
export const highAt = ({ part }: Pick<Leap, 'part'>): number => Math.sin(part * Math.PI) ** 2;
/** How much of the next mount is there: nothing while it takes off, everything before it lands. */
export const formedAt = ({ part }: Pick<Leap, 'part'>): number => smoothstep(0.14, 0.86, part);
