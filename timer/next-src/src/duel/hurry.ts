// How fast the picture rushes past the eye. Bright cracks that race through a
// picture flicker, and flicker can harm. So the faster the camera goes, the more
// the bright parts of everything behind the fighter are dimmed (WCAG 2.3.1).
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { camAt, heroAt, wardenAt, type Shot } from './film.ts';
import { cross3, dot3, sub3, unit3 } from '../core/rig.ts';
import { wardenJoints } from './warden.ts';

const STEP_MS = 40, RAD = Math.PI / 180;
/** Radians per second: up to here all stays bright, and from here on it is as dim as it gets. */
const SLOW = 0.20, FAST = 0.55;
/** So long before and after a rush the picture is dim, so that it does not flicker by dimming. */
const AROUND_MS = 320, SOFT_MS = 240;
/** Height of the fighter's chest, and how far from it the swords of light hang. */
const CHEST = 1.5, FAN = 1.3;

type Spot = { readonly name: string; readonly at: Vec3 };
/** Turns a direction in the world into one as the camera sees it: right, up, ahead. */
function seenBy(shot: Shot, ms: number): { readonly eye: Vec3; readonly edge: number; readonly turned: (d: Vec3) => Vec3 } {
  const { eye, aim, roll, fov } = camAt(shot, ms), ahead = unit3(sub3(aim, eye)), side = unit3(cross3(ahead, [0, 1, 0])), up = cross3(side, ahead), c = Math.cos(roll * RAD), s = Math.sin(roll * RAD);
  return { eye, edge: Math.cos((fov / 2 + 8) * RAD), turned: d => { const x = dot3(d, side), y = dot3(d, up); return [x * c + y * s, y * c - x * s, dot3(d, ahead)]; } };
}
/** The places of the giant that are in the picture, and the sky behind. */
export function behind(shot: Shot, ms: number): readonly Spot[] {
  const { eye, edge, turned } = seenBy(shot, ms), places = Object.entries(wardenJoints(wardenAt(shot, ms)).places).map(([name, p]) => ({ name, at: turned(unit3(sub3(p, eye))) }));
  return [...places.filter(({ at }) => at[2] > edge), { name: 'sky', at: turned([0, 0, -1]) }];
}
/** The fighter, and a point that goes round with them when they turn, as their swords do. */
function fighter(shot: Shot, ms: number): readonly Spot[] {
  const { eye, turned } = seenBy(shot, ms), { at, yaw } = heroAt(shot, ms), round: Vec3 = [Math.cos(yaw) * FAN, 0, -Math.sin(yaw) * FAN];
  return [{ name: 'chest', at: turned(unit3(sub3([at[0], at[1] + CHEST, at[2]], eye))) }, { name: 'side', at: turned(unit3(sub3([at[0] + round[0], at[1] + CHEST, at[2] + round[2]], eye))) }];
}
/** The fastest of them, in radians per second. */
function speedOf(spots: (shot: Shot, ms: number) => readonly Spot[], shot: Shot, ms: number): number {
  const before = new Map(spots(shot, Math.max(0, ms - STEP_MS)).map(p => [p.name, p.at] as const));
  return spots(shot, Math.max(STEP_MS, ms)).reduce((most, { name, at }) => { const was = before.get(name); return was ? Math.max(most, Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]) / STEP_MS * 1_000) : most; }, 0);
}
/** Worked out once per shot, because it is always the same: 0 while all is calm, 1 when all rushes. */
export function createHurry(spots: (shot: Shot, ms: number) => readonly Spot[]): (shot: Shot, ms: number) => number {
  const known = new WeakMap<Shot, readonly number[]>(), around = Math.round(AROUND_MS / STEP_MS), soft = Math.round(SOFT_MS / STEP_MS);
  const work = (shot: Shot): readonly number[] => {
    const rush = Array.from({ length: Math.ceil(shot.ms / STEP_MS) + 1 }, (_, k) => smoothstep(SLOW, FAST, speedOf(spots, shot, k * STEP_MS))), widest = rush.map((_, k) => Math.max(...rush.slice(Math.max(0, k - around), k + around + 1)));
    return widest.map((_, k) => { const near = Array.from({ length: 2 * soft + 1 }, (_, i) => widest[Math.min(widest.length - 1, Math.max(0, k + i - soft))]!); return near.reduce((sum, v) => sum + v, 0) / near.length; });
  };
  return (shot, ms) => {
    const curve = known.get(shot) ?? work(shot), at = Math.min(curve.length - 1, Math.max(0, ms / STEP_MS)), k = Math.floor(at);
    known.set(shot, curve);
    return lerp(curve[k]!, curve[Math.min(curve.length - 1, k + 1)]!, at - k);
  };
}
const rushing = createHurry(behind);
/** How fast everything behind the fighter rushes past, and so how much it is dimmed. */
export const hurryAt = (shot: Shot, ms: number): number => Math.max(shot.dim ?? 0, rushing(shot, ms));
/** How fast the fighter crosses the picture or turns round. */
export const dashAt = createHurry(fighter);

const prepared = new WeakSet<Shot>();
/** Works out one more shot. Called while the time is still being chosen, so that no blow has to wait for it later. */
export function prepareOne(shots: readonly Shot[]): void {
  const next = shots.find(shot => !prepared.has(shot));
  if (!next) return;
  rushing(next, 0); dashAt(next, 0); prepared.add(next);
}
