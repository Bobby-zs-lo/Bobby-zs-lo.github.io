// After zero: the last cage, the fight, and the pose that is held. All as a
// function of the time since zero.
import { smoothstep } from '../core/ease.ts';
import type { Life } from './life.ts';
import { LAST_CUT_MS, LEAPS_MS, mechAt, POSE_MS, RISES_MS } from './combo.ts';
import type { Body } from './mech.ts';
import { sleeperAt } from './waking.ts';

/** The picture that stands still after zero with reduced motion: the pose of the approved drawing. */
const STILL_MS = 12_000;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

const HOVER = 0.07;
/** The mech at any moment: in the crystal, in the fight, and floating over the lake. */
export function bodyAt(life: Life): Body {
  const { finaleMs, seconds } = life;
  if (finaleMs <= 0) return sleeperAt(life);
  const body = mechAt(finaleMs, sleeperAt(life)), held = smoothstep(POSE_MS, POSE_MS + 1_500, finaleMs), breath = Math.sin(seconds * 1.1);
  return { ...body, at: [body.at[0], body.at[1] + HOVER * held * breath, body.at[2]], pose: { ...body.pose, chest: [body.pose.chest[0] + 0.012 * held * breath, body.pose.chest[1], body.pose.chest[2]], open: [body.pose.open[0] - 0.05 * held * (1 + breath), body.pose.open[1] - 0.04 * held * (1 + breath), body.pose.open[2] - 0.03 * held * (1 + breath)] } };
}

/** The light goes for the fight. */
export const stormAt = (ms: number): number => smoothstep(100, 1_500, ms);
/** The last cut opens the sky for the morning: first along the cut itself, then everywhere. */
export const slashAt = (ms: number): number => smoothstep(LAST_CUT_MS, LAST_CUT_MS + 220, ms);
export const dawnAt = (ms: number): number => smoothstep(LAST_CUT_MS + 60, POSE_MS + 250, ms);
/** So wide the line of the last cut stands open in the night: behind it is the morning. */
export const nightOpensAt = (ms: number): number => smoothstep(LAST_CUT_MS + 180, RISES_MS + 350, ms);
/** The pieces of the great crystal come back and float around it. */
export const floatAt = (ms: number): number => smoothstep(RISES_MS - 200, POSE_MS + 1_300, ms);
/** The violinist lowers the violin and raises the bow. */
export const loweredAt = (ms: number): number => smoothstep(RISES_MS - 500, POSE_MS - 100, ms);
/** Feathers in the air once the wings have opened. */
export const FEATHERS_MS = POSE_MS - 120;
/** After the fight the song is heard again, and its ribbon winds around the mech. */
export const songBack = (ms: number): number => smoothstep(RISES_MS + 200, POSE_MS + 900, ms);
/** While it moves fastest the mech fights as a figure in moonlight, dark blue with bright edges, eyes and blades: white armour that whirls in front of a dark sky would flicker. The last cut brings its light back. */
export const nightAt = (ms: number): number => smoothstep(1_080, 1_480, ms) * (1 - smoothstep(LAST_CUT_MS - 40, LAST_CUT_MS + 110, ms));
/** How much everything behind the fight is dimmed: while the camera flies, bright edges that race through the picture would flicker (WCAG 2.3.1). */
export const dimAt = (ms: number): number => 0.82 * smoothstep(150, 900, ms) * (1 - smoothstep(LAST_CUT_MS + 50, RISES_MS + 300, ms)) + 0.18 * smoothstep(LEAPS_MS - 250, LEAPS_MS + 100, ms) * (1 - smoothstep(LAST_CUT_MS + 50, RISES_MS, ms));
