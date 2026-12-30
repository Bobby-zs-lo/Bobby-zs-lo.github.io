// How the Badger Masons move. Every pose is calculated from the time, or from
// the distance walked, so any moment can be drawn on its own. Sizes are in the
// badger's own units: front is +z, the ground is y = 0, height about 1.5.
import type { Vec3 } from './plan.ts';

export const ROLES = ['carry', 'walk', 'hammer', 'lay', 'plan', 'wave', 'cheer', 'rest', 'operate'] as const;
export type Role = typeof ROLES[number];
export type Prop = 'stone' | 'hammer' | 'plan' | 'trowel';

export interface Foot { readonly z: number; readonly lift: number }
export interface Pose {
  readonly hands: readonly [Vec3, Vec3];
  readonly feet: readonly [Foot, Foot];
  /** Forward tilt of the body, head turn and head tilt (negative looks up), in radians. */
  readonly lean: number;
  readonly look: number;
  readonly nod: number;
  readonly hop: number;
  readonly blink: boolean;
  readonly prop: Prop | null;
  /** Forward swing of the tool in the right paw, in radians. */
  readonly swing: number;
}

const STEP = 0.24;                   // how far a foot reaches in front of the hips
/** Distance walked in one full cycle of two steps. */
export const STRIDE = STEP * 4;
const LIFT = 0.1;
const NOD = -0.3;

const wave = (ms: number, periodMs: number) => Math.sin(ms / periodMs * Math.PI * 2);
const part = (ms: number, periodMs: number) => ((ms % periodMs) + periodMs) % periodMs / periodMs;
const ease = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };
const STANDING: readonly [Foot, Foot] = [{ z: 0, lift: 0 }, { z: 0, lift: 0 }];

/** One foot: half of the cycle it stands while the body passes over it, the other half it swings forward. */
function footAt(cycle: number): Foot {
  const t = part(cycle, 1);
  if (t < 0.5) return { z: STEP - t * 4 * STEP, lift: 0 };
  const s = (t - 0.5) * 2;
  return { z: -STEP + 2 * STEP * ease(s), lift: Math.sin(s * Math.PI) * LIFT };
}

function blinks(ambientMs: number): boolean {
  const round = Math.floor(ambientMs / 3_700);
  const start = 900 + (round * 1_931 % 2_300);
  const t = ambientMs - round * 3_700;
  return t > start && t < start + 130;
}

/** The hammer lands exactly on every second: rest a moment, lift slowly, strike fast. Returns 0 (raised) to 1 (struck). */
function blow(workMs: number): number {
  const t = part(workMs, 1_000);
  if (t < 0.2) return 1;
  if (t < 0.65) return 1 - ease((t - 0.2) / 0.45);
  return t < 0.84 ? 0 : ((t - 0.84) / 0.16) ** 2;
}

const mixed = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * @param ambientMs time that always runs: breathing, blinking, waving
 * @param workMs time that stops with the timer: hammering, laying
 * @param walked distance walked in the badger's own units
 */
export function poseAt(role: Role, ambientMs: number, workMs: number, walked: number): Pose {
  const breath = wave(ambientMs, 2_600) * 0.012;
  const base = { feet: STANDING, lean: 0, look: 0, nod: NOD, hop: 0, blink: blinks(ambientMs), prop: null, swing: 0 };
  const down = (s: number): Vec3 => [s * 0.42, 0.5 + breath, 0.16];

  switch (role) {
    case 'carry':
    case 'walk': {
      const cycle = walked / STRIDE;
      const swing = Math.sin(cycle * Math.PI * 2) * 0.17;
      const feet = [footAt(cycle), footAt(cycle + 0.5)] as const;
      const bob = Math.abs(Math.sin(cycle * Math.PI * 2)) * 0.025;
      return role === 'carry'
        ? { ...base, feet, hop: bob, lean: -0.08, hands: [[-0.24, 0.74, 0.42], [0.24, 0.74, 0.42]], prop: 'stone' }
        : { ...base, feet, hop: bob, lean: 0.03, hands: [[-0.4, 0.52, 0.04 - swing], [0.4, 0.52, 0.04 + swing]] };
    }
    case 'hammer': {
      const hit = blow(workMs);
      return {
        ...base, lean: 0.06 + hit * 0.1, look: 0.25, nod: NOD + hit * 0.12, prop: 'hammer', swing: hit * 1.35,
        hands: [[-0.3, 0.56 + breath, 0.36], mixed([0.44, 1, 0.22], [0.36, 0.62, 0.46], hit)],
      };
    }
    case 'lay': {
      const spread = wave(workMs, 1_500) * 0.1;
      return { ...base, lean: 0.28, look: spread * 1.2, nod: -0.42, prop: 'trowel', hands: [[-0.22, 0.5 + breath, 0.46], [0.2 + spread, 0.52 + Math.abs(spread) * 0.2, 0.44]] };
    }
    case 'plan': {
      const up = ease((wave(ambientMs, 7_000) + 0.35) * 1.6);      // looks from the drawing to the castle and back
      return { ...base, look: 0.35 - up * 0.75, nod: 0.02 - up * 0.42, prop: 'plan', hands: [[-0.29, 0.62 + breath, 0.42], [0.29, 0.62 + breath, 0.42]] };
    }
    case 'wave':
      return { ...base, look: 0.2, hands: [[-0.4, 0.5 + breath, 0.14], [0.5 + wave(ambientMs, 760) * 0.09, 1.2, 0.1]] };
    case 'cheer': {
      const jump = Math.max(0, wave(ambientMs, 820));
      return {
        ...base, hop: jump * 0.24, look: wave(ambientMs, 3_300) * 0.2, nod: -0.36,
        hands: [[-0.44 - jump * 0.04, 1.16 + jump * 0.1, 0.08], [0.44 + jump * 0.04, 1.16 + jump * 0.1, 0.08]],
        feet: [{ z: -0.05 * jump, lift: 0 }, { z: 0.05 * jump, lift: 0 }],
      };
    }
    case 'operate':
      return { ...base, look: wave(ambientMs, 5_200) * 0.25, hands: [[-0.26, 0.66, 0.38 + wave(workMs, 4_000) * 0.05], [0.26, 0.66, 0.38 - wave(workMs, 4_000) * 0.05]] };
    case 'rest':
      return { ...base, look: wave(ambientMs, 6_100) * 0.3, hands: [down(-1), down(1)] };
  }
}
