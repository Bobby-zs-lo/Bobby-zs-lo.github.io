// How Barcarole holds its head, asleep and awake.
import { smoothstep } from '../core/ease.ts';
import type { Place } from '../core/place.ts';
import { fansAt, headAlive, mouthAt } from './finale.ts';
import { headAt, rocked, TRAVEL } from './road.ts';
import { eyeAt, heartAt } from './story.ts';
import type { Tide } from './tide.ts';

export interface Head {
  readonly place: Place;
  /** 0 stone, 1 alive. */
  readonly alive: number;
  /** 0 closed, 1 wide open. */
  readonly eye: number;
  /** Angle of the jaw. */
  readonly mouth: number;
  /** The fans behind the cheeks: 0 folded, 1 spread. */
  readonly fans: number;
}
const BREATH_S = 6.4;
/** Between 0 and 1: how full its lungs are. */
export const breathAt = (seconds: number): number => 0.5 - 0.5 * Math.cos(seconds / BREATH_S * 2 * Math.PI);

/** How much of it moves by itself: nothing asleep, all of it at the end of its way. */
export const freeAt = (tide: Tide): number => smoothstep(TRAVEL * 0.75, TRAVEL, tide.swam);

export function headOf(tide: Tide): Head {
  const { seconds: s, finaleMs } = tide, at = headAt(tide.swam), free = freeAt(tide), sleeps = 1 - smoothstep(0, 4, tide.swam), breath = breathAt(s);
  const [x, y, z] = rocked(at.at, s, free), shiver = 0.02 * heartAt(tide) * sleeps * Math.sin(s * 34);
  return {
    place: { ...at, at: [x + shiver, y + 0.05 * breath * sleeps, z], yaw: at.yaw + free * 0.10 * Math.sin(s * 0.55), pitch: at.pitch - 0.012 * breath * sleeps + free * 0.05 * Math.sin(s * 0.8 + 1) - 0.35 * Math.max(0, mouthAt(finaleMs) - 0.25) },
    alive: headAlive(finaleMs), eye: eyeAt(tide), mouth: mouthAt(finaleMs), fans: fansAt(finaleMs) + 0.10 * free * Math.sin(s * 1.1),
  };
}
