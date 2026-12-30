// What is in the air of the storm: glowing embers, lightning around the rift and
// the black sun, and the light that the giant turns into at the end.
import { Group } from 'three';
import { smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix as mixColor, type Rgb } from '../../render/color.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { goneAt } from '../finale.ts';
import type { Light } from '../light.ts';
import { long3, plus, sub3 } from '../../core/rig.ts';
import type { Fight } from '../story.ts';
import { drawLightning } from './lightning.ts';
import { RIFT } from './storm.ts';

const EMBERS = 150, MOTES = 420, STROKES = 3, SUN_STROKES = 6;
/** The embers fill a box that goes with the camera; an ember that leaves it on one side comes back on the other. */
const BOX: Vec3 = [22, 17, 24], AHEAD = 11, WIND: Vec3 = [0.55, 0.95, 0.30];
const GOLD: Rgb = hex('#ffd070'), PALE: Rgb = hex('#fff6d8'), EMBER: Rgb = hex('#ff9a3a'), RED: Rgb = hex('#ff5a40');
/** Every so often there is lightning at the rift, so long, and from this share of the fight on. */
const EVERY_MS = 1_500, LASTS_MS = 460, STORMS_FROM = 0.22;
const SUN_EVERY_MS = 420;

export interface AirNow {
  readonly fight: Fight; readonly light: Light; readonly seconds: number;
  /** The camera: its place and where it looks. */
  readonly eye: Vec3; readonly ahead: Vec3;
  readonly core: Vec3;
  /** The black sun: its middle, its radius and how much of it is there. */
  readonly sun: Vec3; readonly sunSize: number; readonly sunPower: number;
}
const wrapped = (v: number, middle: number, size: number): number => middle + ((v - middle) / size + 0.5 - Math.floor((v - middle) / size + 0.5) - 0.5) * size;

export function createAir() {
  const group = new Group(), sparks = createGlow(EMBERS + MOTES, 'spark'), strokes = createStreaks((STROKES + SUN_STROKES) * 36);
  group.add(sparks.mesh, strokes.mesh);

  function embers({ light, seconds, eye, ahead, fight }: AirNow): void {
    const c = plus(eye, ahead, AHEAD), tones = [mixColor(EMBER, light.edge, 0.25), mixColor(PALE, light.edge, 0.30)] as const;
    for (let i = 0; i < EMBERS; i++) {
      const r = (k: number): number => randomAt(71 + k, i), speed = 0.6 + 0.9 * r(3), turn = seconds * (0.7 + r(4)) + i, sway = 0.35;
      const at: Vec3 = [wrapped(r(0) * BOX[0] + WIND[0] * speed * seconds + sway * Math.sin(turn), c[0], BOX[0]), wrapped(r(1) * BOX[1] + WIND[1] * speed * seconds, c[1], BOX[1]), wrapped(r(2) * BOX[2] + WIND[2] * speed * seconds + sway * Math.cos(turn), c[2], BOX[2])];
      const far = long3(sub3(at, eye)), edge = Math.min(...[0, 1, 2].map(k => 0.5 - Math.abs(at[k]! - c[k]!) / BOX[k]!)), shown = smoothstep(0, 0.10, edge) * smoothstep(2, 4.5, far) * (0.72 + 0.28 * Math.sin(seconds * 2.2 * speed + i * 2.4));
      sparks.add(...at, far * (0.005 + 0.010 * r(5) ** 2), tones[r(6) > 0.75 ? 1 : 0], shown * (0.65 + 0.35 * fight.progress));
    }
  }
  /** Parts of the giant become points of light that rise and go with the wind. */
  function motes({ fight, core }: AirNow): void {
    const gone = goneAt(fight.finaleMs);
    if (gone <= 0) return;
    for (let i = 0; i < MOTES; i++) {
      const r = (k: number): number => randomAt(83 + k, i), born = 0.9 * r(0) ** 1.2, since = gone - born;
      if (since <= 0) continue;
      const up = since * (18 + 22 * r(4)), t = fight.finaleMs / 1_000, from: Vec3 = [core[0] + (r(1) + r(2) - 1) * 15, core[1] - 15 + 30 * r(3), core[2] + 6 * r(5) + 2];
      sparks.add(from[0] + up * 0.45 + Math.sin(t * 0.8 + i) * 0.8, from[1] + up * 0.9, from[2] + up * 0.3, 0.10 + 0.22 * r(6) ** 2, r(7) > 0.5 ? GOLD : PALE, smoothstep(0, 0.03, since) * (1 - smoothstep(0.25, 0.75, since)) * 0.95);
    }
  }
  function storm({ fight, light, seconds, eye }: AirNow): void {
    const power = smoothstep(STORMS_FROM, 0.85, fight.progress) * (fight.finaleMs > 0 ? 1 - smoothstep(0, 900, fight.finaleMs) : 1);
    if (power <= 0 || fight.calm) return;
    for (let k = 0; k < STROKES; k++) {
      const ms = seconds * 1_000 + k * EVERY_MS / STROKES * 1.31, turn = Math.floor(ms / EVERY_MS), r = (i: number): number => randomAt(97 + i, turn * STROKES + k), a = r(0) * 2 * Math.PI, from = plus(RIFT, [Math.cos(a), Math.sin(a), 0], 5 + 5 * r(1)), long = 16 + 22 * r(2), b = a + (r(3) - 0.5) * 0.9;
      drawLightning(strokes, { from, to: plus(from, [Math.cos(b), Math.sin(b) * 0.8, 0.1], long), hue: light.edge, age: (ms - turn * EVERY_MS) / LASTS_MS, seed: 400 + turn * STROKES + k, eye, power: 0.85 * power, wide: 0.8 });
    }
  }
  function sunFire({ sun, sunSize, sunPower, seconds, eye, fight }: AirNow): void {
    if (sunPower <= 0.01) return;
    for (let k = 0; k < SUN_STROKES; k++) {
      const ms = (fight.calm ? 0 : seconds * 1_000) + k * SUN_EVERY_MS / SUN_STROKES, turn = Math.floor(ms / SUN_EVERY_MS), r = (i: number): number => randomAt(113 + i, turn * SUN_STROKES + k), a = r(0) * 2 * Math.PI, way: Vec3 = [Math.cos(a), Math.sin(a), 0.3 * (r(1) - 0.3)];
      drawLightning(strokes, { from: plus(sun, way, sunSize * 1.02), to: plus(sun, way, sunSize * (2.1 + 1.9 * r(2))), hue: RED, age: fight.calm ? 0.2 : (ms - turn * SUN_EVERY_MS) / SUN_EVERY_MS, seed: 700 + turn * SUN_STROKES + k, eye, power: sunPower * 0.9, wide: 0.8 });
    }
  }
  return {
    group,
    update(now: AirNow): void {
      sparks.begin(); strokes.begin();
      embers(now); motes(now); storm(now); sunFire(now);
      sparks.end(); strokes.end();
    },
  };
}
