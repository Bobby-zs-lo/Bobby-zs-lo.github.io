// How the mech wakes while the song goes on. With every chapter one more part of
// it is free: the head, the eyes, the chest, the wings.
import { come, heartAt, sincePart } from '../core/pace.ts';
import { lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import type { Life } from './life.ts';
import type { Body } from './mech.ts';
import { MECH, SLEEPS_AT, STANDS } from './place.ts';
import { SLEEP, type Pose } from './poses.ts';
import { CHAPTERS } from './story.ts';

/** What is new in each chapter: nod of the head, light in the eyes, wings, guards at the hips. */
interface Awake { readonly nod: number; readonly eyes: number; readonly open: Vec3; readonly flare: number }
const AWAKE: readonly Awake[] = [
  { nod: 0.44, eyes: 0, open: [0, 0, 0], flare: 0 }, { nod: 0.42, eyes: 0, open: [0, 0, 0.04], flare: 0 }, { nod: 0.34, eyes: 0, open: [0, 0.03, 0.08], flare: 0 },
  { nod: 0.12, eyes: 1, open: [0, 0.10, 0.14], flare: 0 }, { nod: 0.09, eyes: 1, open: [0, 0.14, 0.17], flare: 0.04 }, { nod: 0.05, eyes: 1, open: [0.04, 0.20, 0.20], flare: 0.08 },
  { nod: 0.02, eyes: 1, open: [0.10, 0.30, 0.24], flare: 0.12 }, { nod: 0, eyes: 1, open: [0.20, 0.38, 0.27], flare: 0.16 }, { nod: -0.03, eyes: 1, open: [0.32, 0.45, 0.29], flare: 0.20 }, { nod: -0.06, eyes: 1, open: [0.40, 0.50, 0.31], flare: 0.25 },
];
if (AWAKE.length !== CHAPTERS.length) throw new Error('Every chapter needs its part of the mech');
const TAKES_MS = 2_800;
/** How far each chapter has come: counts on from one to the next. */
function awakeAt(life: Life): Awake {
  return AWAKE.reduce((was, now, k) => { const t = k === 0 ? 1 : life.finaleMs > 0 ? 1 : come(life, sincePart(life, CHAPTERS[k]!.start), TAKES_MS); return t <= 0 ? was : { nod: lerp(was.nod, now.nod, t), eyes: lerp(was.eyes, now.eyes, t), open: mix3(was.open, now.open, t), flare: lerp(was.flare, now.flare, t) }; }, AWAKE[0]!);
}
const BREATH = 0.012, BEAT = 0.10;
/** The mech in the crystal: it breathes, and in the last seconds its wings beat against the ice. */
export function sleeperAt(life: Life): Body {
  const { nod, eyes, open, flare } = awakeAt(life), breath = Math.sin(life.seconds * 0.9) * BREATH * (0.3 + 0.7 * life.progress), beat = heartAt(life) * BEAT;
  const pose: Pose = { ...SLEEP, chest: [breath, 0, 0], head: [nod - breath, 0, 0], eyes, flare, open: [open[0] + beat * 0.6, open[1] + beat, open[2] + beat * 0.7] };
  return { at: [STANDS[0], STANDS[1] + SLEEPS_AT, STANDS[2]], yaw: 0, pitch: 0, roll: 0, scale: MECH, pose };
}
