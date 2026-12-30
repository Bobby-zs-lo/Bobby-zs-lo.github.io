// The violinist, one unit tall, front is +z; the violin lies on the left shoulder (+x).
// The bow changes its direction with every second of the timer.
import { clamp01, lerp, smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import { basis, cross3, limb, plus, pointOf, scale3, sub3, turned, unit3, within, type Joint, type Way } from '../core/rig.ts';
import { SECOND_MS } from '../core/pace.ts';
import { restAt } from '../core/standstill.ts';
import { loweredAt } from './finale.ts';
import type { Life } from './life.ts';
import { PLAYER_AT, PLAYER_TALL, PLAYER_YAW } from './place.ts';

/** Names of the models that hang on the joints (art/angel/violinist.py). */
export const PLAYER_BONES = ['coat', 'face', 'violin', 'bow', 'upper_left', 'upper_right', 'fore_left', 'fore_right'] as const;
export type PlayerBone = typeof PLAYER_BONES[number];
export type PlayerJoints = Readonly<Record<PlayerBone, Joint>>;

const SHOULDER: Vec3 = [0.112, 0.800, 0], UPPER = 0.215, FORE = 0.235, HEAD: Vec3 = [0.008, 0.940, 0.006];
interface Held { readonly rest: Vec3; readonly along: Vec3; readonly face: Vec3; readonly left: Vec3; readonly leftPole: Vec3; readonly right: Vec3; readonly rightPole: Vec3; readonly stick: Vec3; readonly hair: Vec3; readonly head: readonly [up: number, yaw: number, roll: number] }

/** How far the bow is drawn: from its frog (-1) to its tip (1), one stroke in every second. */
export function drawAt(life: Life): number {
  if (life.calm) return 0.4;
  return Math.cos((life.elapsedMs + life.settleMs) / SECOND_MS * Math.PI) * 0.86 * (1 - restAt(life));
}
const ALONG = unit3([0.66, 0.10, 0.75]), FACE = unit3([0.42, 1, -0.30]), REST: Vec3 = [0.075, 0.872, 0.050];
const ACROSS = ((): Vec3 => { const a = unit3(cross3(ALONG, FACE)); return a[0] > 0 ? scale3(a, -1) : a; })();
const STICK = unit3(plus([0, 0.62, 0], ACROSS, -1));
/** It plays; `lifted` holds the bow over the strings. */
function plays(draw: number, lifted: number, up: number): Held {
  const touch = plus(plus(REST, ALONG, 0.128), FACE, 0.040 + 0.045 * lifted);
  return { rest: REST, along: ALONG, face: FACE, left: plus(plus(REST, ALONG, 0.295), FACE, -0.012), leftPole: [0.35, -1, 0.1], right: plus(touch, STICK, -(0.215 - 0.15 * draw)), rightPole: [-0.8, -0.6, -0.15], stick: STICK, hair: FACE, head: [up, 0.30, -0.14] };
}
/** The last note throws the bow into the sky. */
const DONE: Held = { rest: [0.235, 0.47, 0.11], along: unit3([0.10, 1, 0.30]), face: unit3([0.75, 0, 0.7]), left: [0.225, 0.60, 0.150], leftPole: [0.3, -0.2, -1], right: [-0.150, 1.115, 0.13], rightPole: [-1, 0.1, -0.2], stick: unit3([-0.35, 1, 0.25]), hair: [0, -0.2, -1], head: [0.62, 0.30, 0] };
const mixHeld = (a: Held, b: Held, t: number): Held => t <= 0 ? a : t >= 1 ? b : {
  rest: mix3(a.rest, b.rest, t), along: unit3(mix3(a.along, b.along, t)), face: unit3(mix3(a.face, b.face, t)), left: mix3(a.left, b.left, t), leftPole: mix3(a.leftPole, b.leftPole, t), right: mix3(a.right, b.right, t), rightPole: mix3(a.rightPole, b.rightPole, t),
  stick: unit3(mix3(a.stick, b.stick, t)), hair: unit3(mix3(a.hair, b.hair, t)), head: [lerp(a.head[0], b.head[0], t), lerp(a.head[1], b.head[1], t), lerp(a.head[2], b.head[2], t)],
};

const SELF: Joint = { at: PLAYER_AT, way: turned(0, PLAYER_YAW), scale: PLAYER_TALL };
const SWAY_S = 7.3;
/** So far the body leans to the side; the model of the coat bends by the same rule in its shader. */
export const leanAt = (life: Life): number => 0.02 + 0.055 * Math.sin(life.seconds / SWAY_S * 2 * Math.PI) * (1 - 0.7 * restAt(life));
export const leansBy = (lean: number, high: number): number => lean * Math.max(0, high - 0.1) ** 1.4;

export function playerJoints(life: Life): PlayerJoints {
  const lean = leanAt(life), looks = 0.17 + 0.07 * Math.sin(life.seconds * 0.6), held = mixHeld(plays(drawAt(life), restAt(life) * (life.finaleMs > 0 ? 0 : 1) + smoothstep(0, 300, life.finaleMs), looks), DONE, loweredAt(life.finaleMs));
  const bent = (p: Vec3): Vec3 => plus(p, [1, 0, 0], leansBy(lean, p[1])), hang = (p: Vec3, way: Way, scale = 1): Joint => ({ at: pointOf(SELF, bent(p)), way: within(way, SELF.way), scale: SELF.scale * scale });
  const arm = (s: 1 | -1, hand: Vec3, pole: Vec3): readonly [Joint, Joint] => { const root: Vec3 = [SHOULDER[0] * s, SHOULDER[1], SHOULDER[2]], { middle, end } = limb(root, hand, UPPER, FORE, pole); return [hang(root, basis(sub3(root, middle), [s, 0, 0.4])), hang(middle, basis(sub3(middle, end), [s, 0, 0.4]))]; };
  const [upperLeft, foreLeft] = arm(1, held.left, held.leftPole), [upperRight, foreRight] = arm(-1, held.right, held.rightPole), [up, yaw, roll] = held.head;
  return {
    coat: SELF, face: hang(HEAD, turned(-up, yaw, roll)), violin: hang(held.rest, basis(held.along, held.face)), bow: hang(held.right, basis(held.stick, held.hair)),
    upper_left: upperLeft, fore_left: foreLeft, upper_right: upperRight, fore_right: foreRight,
  };
}
/** Where the bow meets the strings: there the song begins. */
export const VIOLIN_AT: Vec3 = pointOf(SELF, plus(REST, ALONG, 0.13));
/** How strongly the violin glows: a little brighter in the middle of every stroke. */
export const soundAt = (life: Life): number => life.finaleMs > 0 ? 1 - smoothstep(0, 600, life.finaleMs) + 0.8 * loweredAt(life.finaleMs) : (1 - 0.75 * restAt(life)) * (0.82 + 0.18 * (1 - clamp01(Math.abs(drawAt(life)))));
