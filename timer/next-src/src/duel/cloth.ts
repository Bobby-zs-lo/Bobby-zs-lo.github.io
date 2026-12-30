// Coat tails and scarf: strips of cloth that trail behind the way the fighter
// has just come. They hold no memory: where they hang follows from where the
// fighter was a moment ago, so the same moment always gives the same folds.
import { smoothstep } from '../core/ease.ts';
import { add3, type Vec3 } from '../core/place.ts';
import type { FighterJoints } from './fighter.ts';
import { along, cross3, long3, plus, pointOf, scale3, sub3, unit3, type Joint } from '../core/rig.ts';

/** Points along the middle of a strip, and from there to its left edge. */
export interface Strip { readonly at: readonly Vec3[]; readonly side: readonly Vec3[] }

export const TAILS = [[2.62, 0.50], [-2.62, 0.50], [1.62, 0.44], [-1.62, 0.44], [0.82, 0.30], [-0.82, 0.30]] as const;
export const TAIL_POINTS = 6, RIBBON_POINTS = 8;
const RIBBONS = [{ long: 1.10, seed: 0, lift: 0.42 }, { long: 0.88, seed: 2.1, lift: 0.12 }] as const;
export const RIBBON_COUNT = RIBBONS.length;

export interface Air {
  /** Where the fighter was so many milliseconds ago. */
  readonly past: (agoMs: number) => Vec3;
  /** Wind of the storm, in heights of the fighter. */
  readonly wind: Vec3;
  /** Seconds for everything that moves by itself. */
  readonly seconds: number;
}
const STEP_MS = 24, MOST_FLOW = 2.4, DRAG = 0.17;
/** What the cloth feels: the wind, and the air the fighter has just run through. In heights of the fighter. */
function flowAt({ past, wind }: Air, agoMs: number, scale: number): Vec3 {
  const speed = scale3(sub3(past(agoMs), past(agoMs + STEP_MS)), 1_000 / STEP_MS / scale), flow = plus(wind, speed, -DRAG), l = long3(flow);
  return l > MOST_FLOW ? scale3(flow, MOST_FLOW / l) : flow;
}

export function tailsOf(skirt: Joint, air: Air): readonly Strip[] {
  const { way, scale } = skirt;
  return TAILS.map(([a, long], i) => {
    const out = along(way, [Math.sin(a), 0, Math.cos(a)]), across = along(way, [Math.cos(a), 0, -Math.sin(a)]), step = long / (TAIL_POINTS - 1) * scale;
    const at: Vec3[] = [pointOf(skirt, [Math.sin(a) * 0.092, 0.045, Math.cos(a) * 0.068])], side: Vec3[] = [];
    for (let j = 1; j < TAIL_POINTS; j++) {
      const q = j / (TAIL_POINTS - 1), flow = flowAt(air, q * 150, scale), wave = 0.42 * q * Math.sin(q * 6.5 + a * 3 - air.seconds * 7 + i);
      const down = Math.max(0.12, 1 - q * long3(flow)), dir = add3(plus(scale3(out, 0.30 + wave), [0, -1, 0], down), scale3(flow, 0.35 + 1.3 * q));
      at.push(plus(at[j - 1]!, unit3(dir), step));
    }
    for (let j = 0; j < TAIL_POINTS; j++) { const q = j / (TAIL_POINTS - 1); side.push(scale3(across, (0.040 + (i < 4 ? 0.055 : 0.030) * q) * scale)); }
    return { at, side };
  });
}

export function scarfOf({ neck, torso }: FighterJoints, air: Air): readonly Strip[] {
  const { way, scale } = torso;
  return RIBBONS.map(({ long, seed, lift }) => {
    const step = long / (RIBBON_POINTS - 1) * scale, at: Vec3[] = [plus(plus(neck, way[2], -0.05 * scale), way[1], 0.01 * scale)], side: Vec3[] = [];
    for (let j = 1; j < RIBBON_POINTS; j++) {
      const q = j / (RIBBON_POINTS - 1), flow = flowAt(air, 30 + q * 260, scale), phase = q * 6.2 + seed - air.seconds * 5.2;
      const dir = add3(plus(scale3(way[2], -0.55 * (1 - q)), [0, lift * (1 - q) - 0.22 * q + 0.50 * q ** 0.5 * Math.sin(phase), 0], 1), plus(scale3(flow, 1.15), [0.6, 0, -0.5], 0.30 * Math.sin(phase * 0.8 + 1)));
      at.push(plus(at[j - 1]!, unit3(dir), step));
    }
    for (let j = 0; j < RIBBON_POINTS; j++) {
      const q = j / (RIBBON_POINTS - 1), dir = unit3(sub3(at[Math.min(RIBBON_POINTS - 1, j + 1)]!, at[Math.max(0, j - 1)]!)), flat = unit3(cross3(dir, [0.2, 0.3, 1]), way[0]), up = cross3(flat, dir), twist = 0.9 * Math.sin(q * 6 + seed) * q;
      side.push(scale3(plus(scale3(flat, Math.cos(twist)), up, Math.sin(twist)), 0.034 * (0.55 + 0.9 * Math.sin(Math.min(1, q * 1.15) * Math.PI) ** 0.6 * smoothstep(0, 0.1, q)) * scale));
    }
    return { at, side };
  });
}
