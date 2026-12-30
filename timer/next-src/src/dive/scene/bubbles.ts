// Air on its way up: from the Halcyon, the divers and the sleeper, and the storm
// of the end. All of it follows from the time, nothing is remembered.
import { clamp01, lerp, smoothstep } from '../../core/ease.ts';
import { add3, pointOn, type Place, type Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, type Rgb } from '../../render/color.ts';
import { createGlow } from '../../render/glow.ts';
import { bellAt } from '../craft.ts';
import { diverAt, DIVERS } from '../company.ts';
import type { Tide } from '../tide.ts';
import { FLOOR, MID, SURFACE } from '../water.ts';
import type { Sleeper } from './leviathan.ts';

const AIR: Rgb = hex('#dff8ff');
const chance = (seed: number, i: number): number => randomAt(seed, i);
const off = (seed: number, i: number): number => chance(seed, i) * 2 - 1;

const STREAM_EVERY_S = 1, STREAM = 5, RISES = 2.3, BREATH_S = 3.2, BREATH = 5, SNORE_S = 6.4, SNORE = 9, STORM = 130;
const NOSE: Vec3 = [0, 0.10, 2.45];

export function createBubbles() {
  const bubbles = createGlow(420, 'bubble');
  bubbles.mesh.renderOrder = 18;

  /** One bubble on its way up; it is gone at the surface. */
  function rise([x, y, z]: Vec3, age: number, seed: number, i: number, size: number, wide: number): void {
    const high = y + age * RISES * (0.7 + 0.6 * chance(seed, i)), left = SURFACE - 0.2 - high;
    if (age < 0 || left <= 0) return;
    const grown = size * (0.55 + 0.75 * chance(seed + 1, i)) * (1 + 0.05 * age), sway = 0.10 * Math.sin(age * 4 + i * 2.1);
    bubbles.add(x + wide * off(seed + 2, i) * Math.min(1, age * 1.4) + sway, high, z + wide * off(seed + 3, i) * Math.min(1, age), grown, AIR, 0.75 * smoothstep(0, 0.25, age) * clamp01(left * 2));
  }
  /** A handful every `every` seconds, for as long as they need to the surface. */
  function puffs(from: Vec3, seconds: number, every: number, count: number, seed: number, size: number, wide: number, delay = 0): void {
    const longest = (SURFACE - from[1]) / (RISES * 0.7) + 1, now = Math.floor((seconds - delay) / every);
    for (let n = now; n >= 0 && (now - n) * every < longest; n--) for (let k = 0; k < count; k++) { const i = n * count + k; rise(from, seconds - delay - n * every - 0.7 * every * chance(seed + 4, i) * (count > 4 ? 0.5 : 1), seed, i, size, wide); }
  }
  function breathing(tide: Tide, bell: Place, sleeper: Sleeper): void {
    const s = tide.calm ? 60 : tide.seconds;
    if (tide.finaleMs <= 0) {
      puffs(add3(bell.at, [-0.95, 1.0, 0.5]), s, STREAM_EVERY_S, STREAM, 21, 0.11, 0.24);
      puffs(pointOn(sleeper.head.place, NOSE), s, SNORE_S, SNORE, 31, 0.10 + 0.06 * tide.progress, 0.30, SNORE_S * 0.5);
    }
    DIVERS.forEach((_, k) => puffs(add3(diverAt(k, tide).at, [0, 1.9, 0]), s, BREATH_S, BREATH, 41 + k * 10, 0.075, 0.12, k * 1.3));
  }
  /** The water boils while Barcarole swims up. */
  function storm({ finaleMs, seconds }: Tide): void {
    if (finaleMs <= 0) return;
    const power = smoothstep(250, 1_300, finaleMs) * (1 - 0.62 * smoothstep(8_000, 16_000, finaleMs));
    for (let i = 0; i < STORM; i++) {
      const t = (seconds * 0.20 * (0.7 + 0.8 * chance(61, i)) + chance(62, i)) % 1, a = chance(63, i) * 6.28 + seconds * 0.5, r = 2.8 + 2.6 * chance(64, i);
      bubbles.add(MID + Math.sin(a) * r, lerp(FLOOR + 1, SURFACE - 0.25, t), Math.cos(a) * r, 0.05 + 0.15 * chance(65, i) ** 2, AIR, 0.75 * power * Math.min(1, 6 * t, 12 * (1 - t)));
    }
  }
  return {
    group: bubbles.mesh,
    update(tide: Tide, sleeper: Sleeper): void { bubbles.begin(); breathing(tide, bellAt(tide), sleeper); storm(tide); bubbles.end(); },
  };
}
