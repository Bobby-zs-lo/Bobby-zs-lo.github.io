// The end of the fight. In the last ten seconds one sword of light flies every
// second: as many as are left behind the fighter, so many seconds are left. At
// zero the fighter's own blade cuts the sky in two.
import { randomAt } from '../../core/rng.ts';
import type { Vec3 } from '../../core/place.ts';
import type { Mark, Shot } from '../film.ts';
import { LAST_LEAD_MS, LAST_MS } from '../story.ts';
import type { WardenPlace } from '../warden.ts';
import { go, looms, see, shot, strike } from './build.ts';

const FLIES_MS = 330, AIMS: readonly WardenPlace[] = ['shoulderLeft', 'shoulderRight', 'chestLeft', 'belly', 'chestRight', 'head', 'core', 'mouth', 'core'];
const HERE: Vec3 = [-0.35, 0, 15.2];
const lands = (k: number): number => LAST_LEAD_MS + k * 1_000;

export const LAST_BREATH: Shot = shot({
  name: 'last breath', ms: LAST_MS, still: 1_900,
  camera: [see(0, [0.7, 0.9, 25.0], [0.1, 22.5, -48], { roll: 3 }), see(1_500, [0.5, 0.85, 24.3], [0.1, 22, -48], { roll: 0 }), see(6_000, [-0.2, 0.75, 22.6], [0, 21.5, -48], { roll: -2 }), see(8_600, [-0.3, 0.70, 20.6], [-0.1, 21, -48], { roll: -4 }), see(9_250, [-0.3, 0.62, 20.0], [-0.1, 20.5, -48], { roll: -5, fov: 58 }), see(9_450, [-0.3, 0.62, 19.6], [-0.1, 20.5, -48], { roll: -5, fov: 70, pace: 'in' })],
  steps: [go(0, HERE), go(8_800, HERE), go(9_250, [HERE[0], 0, HERE[2] + 0.25]), go(9_450, [HERE[0], 0.4, HERE[2] - 3], 'in')],
  poses: [strike(0, 'charge'), ...Array.from({ length: 8 }, (_, k) => k).flatMap(k => [strike(lands(k) - 40, k % 2 ? 'charge' : 'charge'), strike(lands(k) + 500, 'charge')]), strike(8_500, 'charge'), strike(9_150, 'rightRaised'), strike(9_330, 'rightRaised'), strike(9_450, 'rightPassing', 'in')],
  giant: [looms(0, 'roar'), looms(1_800, 'fury'), looms(4_200, 'inhale'), looms(6_600, 'fury'), looms(8_600, 'inhale'), looms(9_300, 'roar'), looms(9_450, 'fury', 'in')],
  hits: AIMS.map((on, k) => ({ ms: lands(k), on, force: 1.1 + 0.08 * k, hurts: true })),
  marks: [
    ...AIMS.flatMap((to, k): readonly Mark[] => [
      { kind: 'spear', ms: lands(k) - FLIES_MS, sword: k, to, takes: FLIES_MS }, { kind: 'cut', ms: lands(k) - 10, at: to, size: 10, roll: k * 1.1 + 0.4, hue: k, lasts: 620 }, { kind: 'ring', ms: lands(k), at: to, size: 11, up: [0.2 * (k % 3 - 1), 0.3, 1], hue: k },
    ]),
    // its anger strikes the floor around the fighter
    ...Array.from({ length: 12 }, (_, k): Mark => { const r = (i: number): number => randomAt(60 + i, k), a = (r(0) - 0.5) * 4.2, far = 3.2 + 3 * r(1); return { kind: 'bolt', ms: 260 + k * 760, from: [HERE[0] + 0.3 * Math.sin(a), 0.4 + r(2), HERE[2]], to: [HERE[0] + Math.sin(a) * far, 0.1 + 1.6 * r(3), HERE[2] - Math.cos(a) * far * 0.6], lasts: 420 }; }),
  ],
  trails: [[9_330, 9_450]], ghosts: [], rush: [[8_700, 9_450]],
});

/** Time since zero. The cut itself is drawn by the storm and the giant (finale.ts). */
const KNEELS: Vec3 = [-0.62, 0, 17.0];
export const FINALE: Shot = shot({
  name: 'finale', ms: 12_000, still: 4_300,
  camera: [see(0, [-0.3, 0.62, 19.6], [-0.1, 21, -48], { roll: -5, fov: 68 }), see(260, [-0.2, 0.75, 21.5], [0, 22, -48], { roll: 0, fov: 64, pace: 'out' }), see(1_150, [-0.7, 0.85, 23.4], [0, 22, -48], { fov: 64 }), see(4_300, [-1.0, 0.90, 23.8], [0, 22, -48], { fov: 64 }), see(12_000, [-1.2, 1.0, 24.4], [0, 21, -48], { fov: 64 })],
  steps: [go(0, [-0.35, 0.4, 12.2]), go(90, [0, 24, -26], 'in'), go(91, KNEELS, 'cut', { yaw: 0.30 }), go(12_000, KNEELS, 'soft', { yaw: 0.30 })],
  poses: [strike(0, 'rightPassing'), strike(90, 'rightHit', 'even'), strike(91, 'landed', 'cut'), strike(7_000, 'landed'), strike(9_000, 'stand')],
  giant: [looms(0, 'fury'), looms(700, 'fury'), looms(2_600, 'rear'), looms(12_000, 'rear')],
  hits: [{ ms: 0, on: 'core', force: 1.2, hurts: true }, { ms: 1_200, on: 'core', force: 2.4, hurts: true }],
  marks: [{ kind: 'ring', ms: 1_200, at: 'core', size: 26, up: [0, 0.3, 1] }, { kind: 'ring', ms: 1_380, at: 'core', size: 36, up: [0.3, 0.5, 1] }],
  trails: [], ghosts: [[0, 90]], rush: [[0, 330]],
});
