// The exchanges: three seconds, three blows.
import type { Vec3 } from '../../core/place.ts';
import type { Shot } from '../film.ts';
import { standFor } from '../warden.ts';
import { STANCES } from '../stances.ts';
import { before, blow, by, EXCHANGE_MS, follow, go, looms, running, see, shot, spot, strike, swish } from './build.ts';

/** The first moment of the timer: the fighter stands before the giant, then the first blows. */
export const OPENING: Shot = shot({
  name: 'opening', ms: 3_550, still: 1_250,
  camera: [follow(0, [0.9, -0.85, 6.6], [-0.30, -0.28], { roll: -2, near: 0.3 }), follow(650, [0.9, -0.90, 6.2], [-0.28, -0.26], { roll: -4 }), follow(1_700, [0.4, -0.80, 7.2], [-0.10, -0.32], { roll: 5 }), follow(3_000, [-1.1, -2.6, 7.6], [0.05, 0.12], { roll: -3 }), follow(3_550, [-1.3, -1.4, 7.8], [0.05, 0.02], { roll: -4 })],
  steps: [go(0, [-0.25, 0, 15.4]), go(330, [-0.25, 0, 15.3]), go(700, [-0.2, 0, 14.6], 'out'), go(980, [-0.2, 0, 14.4]), go(1_500, [0.3, 0, 8.8], 'even'), go(1_760, [0.3, 0, 7.8], 'out'), go(2_150, [0.3, 0, 7.2]), go(2_720, [0.2, 4.6, 3.4], 'out'), go(3_550, [0.2, 3.4, 1.6], 'in')],
  poses: [strike(0, 'stand'), strike(180, 'stand'), ...blow('right', 700), strike(1_000, 'dash'), ...running(1_100, 1_350), ...blow('left', 1_740), strike(2_120, 'skid'), ...blow('down', 2_740)],
  giant: [looms(0, 'loom'), looms(900, 'roar'), looms(2_200, 'fury'), looms(3_550, 'roar')],
  hits: [{ ms: 1_000, on: 'chestLeft', force: 1, hurts: true }, { ms: 2_000, on: 'chestRight', force: 1, hurts: true }, { ms: 3_000, on: 'head', force: 1.3, hurts: true }],
  marks: [
    { kind: 'wave', ms: 700, from: [-0.2, 1.7, 12.6], to: 'chestLeft', size: 2.6, roll: 0.35, takes: 300 }, { kind: 'wave', ms: 1_740, from: [0.3, 1.7, 5.8], to: 'chestRight', size: 2.8, roll: -0.5, takes: 260 }, { kind: 'wave', ms: 2_740, from: [0.2, 6.2, 1.5], to: 'head', size: 3.6, roll: 1.35, takes: 260 },
    { kind: 'cut', ms: 1_000, at: 'chestLeft', size: 8, roll: 0.35 }, { kind: 'cut', ms: 2_000, at: 'chestRight', size: 9, roll: -0.5 }, { kind: 'cut', ms: 3_000, at: 'head', size: 10, roll: 1.3 },
  ],
  trails: [swish(700), swish(1_740), swish(2_740)], ghosts: [[960, 1_640]], rush: [[980, 1_600]],
});

/** On the ground: three flying crescents, ever nearer. */
const CRESCENTS: Shot = shot({
  name: 'crescents', ms: EXCHANGE_MS, still: 260, dim: 0.85,
  camera: [follow(0, [1.5, -0.85, 5.6], [-0.42, -0.25], { roll: -7 }), follow(1_000, [-1.2, -0.80, 6.2], [0.15, -0.25], { roll: 5 }), follow(1_500, [-1.4, -0.80, 6.4], [0.42, -0.25], { roll: 6 }), follow(2_450, [0.3, -1.6, 7.4], [-0.05, -0.05], { roll: -4 }), follow(3_000, [0.4, -0.9, 7.4], [-0.05, -0.15], { roll: -5 })],
  steps: [go(0, [-0.9, 0, 13.6]), go(200, [-0.6, 0, 12.6], 'out'), go(700, [-0.5, 0, 12.2]), go(1_160, [0.8, 0, 10.4], 'out'), go(1_700, [0.7, 0, 10.0]), go(2_160, [0, 0.2, 8.0], 'out'), go(2_500, [0, 1.9, 7.4], 'out'), go(3_000, [0, 0.6, 7.2], 'in')],
  poses: [...blow('right', 190, { back: 280 }), strike(720, 'skid'), ...blow('left', 1_190), strike(1_720, 'dash'), ...blow('rise', 2_190)],
  giant: [looms(0, 'roar'), looms(1_500, 'fury'), looms(3_000, 'loom')],
  hits: [{ ms: 450, on: 'chestRight', force: 1, hurts: true }, { ms: 1_450, on: 'chestLeft', force: 1, hurts: true }, { ms: 2_450, on: 'head', force: 1.4, hurts: true }],
  marks: [
    { kind: 'wave', ms: 190, from: [-0.6, 1.7, 10.6], to: 'chestRight', size: 2.8, roll: -0.35, takes: 260 }, { kind: 'wave', ms: 1_190, from: [0.8, 1.7, 8.4], to: 'chestLeft', size: 2.8, roll: 0.45, takes: 260 }, { kind: 'wave', ms: 2_190, from: [0, 2.4, 6], to: 'head', size: 4, roll: 1.5, takes: 260 },
    { kind: 'cut', ms: 450, at: 'chestRight', size: 8, roll: -0.35 }, { kind: 'cut', ms: 1_450, at: 'chestLeft', size: 8, roll: 0.45 }, { kind: 'cut', ms: 2_450, at: 'core', size: 13, roll: 1.5 }, { kind: 'slam', ms: 2_190, at: [0, 0, 7.6], size: 2.2 },
  ],
  trails: [swish(190), swish(1_190), swish(2_190)], ghosts: [[860, 1_160], [1_860, 2_160]], rush: [[1_990, 2_450]],
});

const CHEST = { right: spot('fury', 'chestRight', [0, 0.4, 1.4]), core: spot('fury', 'core', [0.4, 0.2, 3.4]), left: spot('fury', 'chestLeft', [0, 0.4, 1.4]) } as const;
const AT = { right: before(CHEST.right), core: before(CHEST.core), left: before(CHEST.left) } as const;
/** In the air, close to its chest: right, left, down. */
const COMBO: Shot = shot({
  name: 'combo', ms: EXCHANGE_MS, still: 1_460,
  camera: [follow(0, [3.2, -1.2, 5.6], [-0.25, -0.15], { near: 1, roll: 9 }), follow(1_300, [-3.2, -0.6, 6.2], [0.30, -0.18], { near: 1, roll: -8 }), follow(1_700, [-3.0, -0.8, 6.3], [0.25, -0.15], { near: 1, roll: -7 }), follow(2_450, [1.4, -1.6, 6.2], [-0.10, 0.05], { near: 1, roll: 5 }), follow(3_000, [1.8, -1.2, 6.6], [-0.15, -0.05], { near: 1, roll: 6 })],
  steps: [
    go(0, by(AT.right, -5, -6, 9)), go(380, AT.right, 'out', { roll: 0.15 }), go(800, AT.right, 'even', { roll: 0.2 }), go(1_330, AT.core, 'soft', { arch: 1.6, roll: -0.15 }), go(1_800, AT.core, 'even', { roll: -0.2 }),
    go(2_120, by(AT.left, 0, 4.4, 1), 'out', { pitch: -0.3 }), go(2_440, AT.left, 'in', { pitch: 0.15 }), go(3_000, by(AT.left, 0, -1.6, 1.2)),
  ],
  poses: [strike(0, 'leap'), ...blow('right', 450), strike(900, 'tuck'), ...blow('left', 1_450), strike(1_880, 'leap'), ...blow('down', 2_450)],
  giant: [looms(0, 'fury'), looms(3_000, 'fury')],
  hits: [{ ms: 450, on: CHEST.right, force: 1.2, hurts: true, size: 2.6 }, { ms: 1_450, on: CHEST.core, force: 1.2, hurts: true, size: 2.8 }, { ms: 2_450, on: CHEST.left, force: 1.5, hurts: true, size: 3.6 }],
  marks: [
    { kind: 'cut', ms: 430, at: by(CHEST.right, 0, 0, 0.6), size: 4.2, roll: -0.5 }, { kind: 'cut', ms: 1_430, at: by(CHEST.core, 0, 0, 0.6), size: 3.8, roll: 0.5, lasts: 420 }, { kind: 'cut', ms: 2_430, at: by(CHEST.left, 0, 0, 0.6), size: 5.4, roll: 1.5 },
    { kind: 'ring', ms: 2_450, at: CHEST.left, size: 6, up: [0.1, 0.35, 1] },
  ],
  trails: [swish(450), swish(1_450), swish(2_450)], ghosts: [[0, 420], [1_000, 1_330], [2_060, 2_440]], rush: [[60, 420], [2_160, 2_520]],
});

const FLOOR_HIT: Vec3 = [2.6, 1.0, 4.5], FIST_STANDS = standFor('fistLeft', by(FLOOR_HIT, 0, 1.8, 0), STANCES.fistDown, 0), FIST = by(FLOOR_HIT, -1.6, 2.2, 3.2), ARM = spot('fistDown', 'shoulderLeft', [0, 0, 3], FIST_STANDS), JAW = spot('fistDown', 'head', [0, -2, 2.5], FIST_STANDS);
/** Its fist comes down on the arena. One leap aside, one cut, and up along the arm to its face. */
const HAMMER: Shot = shot({
  name: 'hammer', ms: EXCHANGE_MS, still: 1_470,
  camera: [follow(0, [-1.6, -0.8, 7.0], [0.35, -0.35], { roll: 6 }), follow(850, [-0.8, -0.6, 8.4], [0.10, -0.38], { roll: -6 }), follow(1_500, [-3.2, -0.4, 6.0], [-0.20, -0.30], { roll: 4 }), follow(2_100, [-3.0, -2.6, 7.6], [0.10, 0.05], { near: 1, roll: -9, pace: 'in' }), follow(3_000, [-2.2, -1.2, 7.4], [0.05, 0.02], { near: 1, roll: -6 })],
  steps: [go(0, [1.6, 0, 11.2]), go(200, [1.6, 0, 10.8], 'out'), go(620, [1.6, 0, 10.6]), go(1_020, [-1.7, 0, 9.4], 'out', { arch: 1.5, roll: 6.28 }), go(1_021, [-1.7, 0, 9.4], 'cut'), go(1_400, [-0.4, 0.3, 8.6], 'out', { yaw: 2.6 }), go(1_720, [-0.4, 0.2, 8.6], 'even', { yaw: 2.6 }), go(2_080, by(ARM, 0, 4, 3), 'in', { arch: 5 }), go(2_440, before(JAW), 'out', { arch: 2, roll: -0.3 }), go(3_000, by(before(JAW), -0.5, 1.4, 1.5), 'out')],
  poses: [...blow('rise', 190, { back: 260 }), strike(560, 'skid'), strike(700, 'tuck'), strike(980, 'tuck'), ...blow('left', 1_450), strike(1_780, 'dash'), strike(1_950, 'leap'), ...blow('right', 2_450, { back: 260 })],
  giant: [looms(0, 'fistUp'), looms(560, 'fistUp', 'soft', by(FIST_STANDS, 0, 0, -6)), looms(880, 'fistDown', 'in', FIST_STANDS), looms(1_900, 'fistDown', 'even', FIST_STANDS), looms(3_000, 'fistDown', 'soft', by(FIST_STANDS, 0, 0, -1))],
  hits: [{ ms: 450, on: 'head', force: 1, hurts: true }, { ms: 1_450, on: by(FIST, 0, -1.4, 0.4), force: 1.2, hurts: true, size: 2.8 }, { ms: 2_450, on: JAW, force: 1.5, hurts: true, size: 4 }],
  marks: [
    { kind: 'wave', ms: 190, from: [1.6, 2.2, 8.8], to: 'head', size: 3, roll: 1.4, takes: 260 }, { kind: 'cut', ms: 450, at: 'head', size: 8, roll: 1.4 }, { kind: 'slam', ms: 880, at: FLOOR_HIT, size: 6 }, { kind: 'cut', ms: 1_430, at: by(FIST, 0, -1.4, 0.8), size: 4, roll: 0.3 },
    { kind: 'cut', ms: 2_430, at: by(JAW, 0, 0, 0.8), size: 5.5, roll: -0.5 }, { kind: 'ring', ms: 2_450, at: JAW, size: 6, up: [0.2, 0.2, 1] },
  ],
  trails: [swish(190), swish(1_450), swish(2_450)], ghosts: [[600, 1_050], [1_760, 2_420]], rush: [[1_800, 2_300]],
});

const LEFT_AIR: Vec3 = [-9, 20, -20], RIGHT_AIR: Vec3 = [9, 24, -20], TOP_AIR: Vec3 = [-3, 32, -20], LOW_AIR: Vec3 = [2.5, 8, -8];
/** Faster than the eye: a line of light crosses the whole giant, again and again. */
const BLITZ: Shot = shot({
  name: 'blitz', ms: EXCHANGE_MS, still: 1_500,
  camera: [see(0, [1.4, 5.5, 21], [0, 23, -48], { roll: 4, fov: 70 }), see(1_600, [0, 6.5, 20], [0, 26, -48], { roll: -2, fov: 72 }), see(2_350, [-1.0, 7.0, 19], [0, 28, -48], { roll: -5, fov: 72 }), see(3_000, [-1.4, 7.0, 17], [0, 19, -48], { roll: -5, fov: 68 })],
  steps: [
    go(0, [-3.4, 2, 4], 'soft', { yaw: 2.4 }), go(360, LEFT_AIR, 'in', { yaw: 2.4 }), go(470, RIGHT_AIR, 'even', { yaw: 2.4 }), go(1_300, by(RIGHT_AIR, 1, 0.8, 0), 'soft', { yaw: 4.2 }), go(1_360, by(RIGHT_AIR, 1, 0.8, 0), 'soft', { yaw: 4.6 }), go(1_470, by(LEFT_AIR, 0, 6, 0), 'even', { yaw: 4.6 }), go(2_050, TOP_AIR, 'soft', { arch: 2 }), go(2_340, by(TOP_AIR, 0, 1, 0), 'soft'), go(2_470, LOW_AIR, 'even', { pitch: 0.5 }), go(3_000, by(LOW_AIR, 0, -4, 7), 'out'),
  ],
  poses: [strike(0, 'dash'), strike(360, 'rightRaised'), strike(470, 'rightThrough'), strike(900, 'skid'), strike(1_360, 'leftRaised'), strike(1_470, 'leftThrough'), strike(1_900, 'leap'), strike(2_340, 'downRaised'), strike(2_470, 'downThrough'), strike(3_000, 'skid')],
  giant: [looms(0, 'roar'), looms(1_200, 'rear'), looms(2_200, 'fury'), looms(3_000, 'rear')],
  hits: [{ ms: 450, on: 'core', force: 1.3, hurts: true }, { ms: 1_450, on: 'chestLeft', force: 1.3, hurts: true }, { ms: 2_450, on: 'head', force: 1.6, hurts: true }],
  marks: [
    { kind: 'cut', ms: 380, at: [0, 23, -22], size: 19, roll: 0.15, line: true, lasts: 700 }, { kind: 'cut', ms: 1_380, at: [0, 28, -22], size: 19, roll: 2.94, line: true, lasts: 700 }, { kind: 'cut', ms: 2_360, at: [0, 25, -17], size: 23, roll: -1.36, line: true, lasts: 700 },
    { kind: 'cut', ms: 450, at: 'core', size: 11, roll: 0.15 }, { kind: 'cut', ms: 1_450, at: 'chestLeft', size: 11, roll: 2.9 }, { kind: 'cut', ms: 2_450, at: 'head', size: 12, roll: -1.4 }, { kind: 'ring', ms: 2_450, at: 'head', size: 15, up: [0.1, 0.3, 1] },
  ],
  trails: [], ghosts: [[0, 700], [1_250, 1_800], [2_240, 2_900]], rush: [[0, 420]],
});

const throws = (ms: number, cutAt: number, to: Vec3, size: number) => ({ kind: 'stone', ms, from: spot('throwOut', 'fistLeft'), to: by(to, 0, -1.2, 4.0), size, lands: cutAt + 260, cutAt }) as const;
/** Burning rocks fly at the fighter, who runs on and cuts them in half. */
const HAIL: Shot = shot({
  name: 'hail', ms: EXCHANGE_MS, still: 1_420,
  camera: [follow(0, [2.6, -0.7, 5.8], [-0.45, -0.30], { roll: 7 }), follow(1_450, [1.8, -0.7, 6.8], [-0.35, -0.30], { roll: 3 }), follow(2_300, [-0.8, -2.0, 7.2], [0.10, 0.02], { roll: -6 }), follow(3_000, [-1.0, -1.6, 7.6], [0.08, -0.02], { roll: -6 })],
  steps: [go(0, [0.8, 0, 15.4]), go(330, [0.9, 0, 13.0], 'even'), go(560, [0.9, 0, 12.2], 'out'), go(1_320, [1.0, 0, 9.0], 'even'), go(1_560, [1.0, 0, 8.4], 'out'), go(2_050, [0.4, 0, 6.6], 'even'), go(2_420, [0.2, 3.4, 4.0], 'out'), go(3_000, [0.2, 2.2, 3.0], 'in')],
  poses: [...running(0, 110), ...blow('left', 450, { back: 260 }), ...running(760, 1_060), ...blow('right', 1_450), ...running(1_780, 1_930), ...blow('rise', 2_300)],
  giant: [looms(0, 'throwOut'), looms(420, 'throwUp'), looms(900, 'throwOut', 'in'), looms(1_400, 'throwUp'), looms(1_900, 'throwOut', 'in'), looms(3_000, 'fury')],
  hits: [{ ms: 450, on: [0.9, 1.9, 9.6], force: 1, hurts: false, size: 2.4 }, { ms: 1_450, on: [1.0, 1.9, 5.8], force: 1.1, hurts: false, size: 2.8 }, { ms: 2_450, on: 'head', force: 1.4, hurts: true }],
  marks: [
    throws(-350, 450, [0.9, 2.2, 9.6], 1.2), throws(750, 1_450, [1.0, 2.2, 5.8], 1.5), { kind: 'cut', ms: 430, at: [0.9, 1.9, 9.9], size: 3, roll: 0.3 }, { kind: 'cut', ms: 1_430, at: [1.0, 1.9, 6.1], size: 3.2, roll: -0.3 },
    { kind: 'stone', ms: 500, from: spot('throwUp', 'fistLeft'), to: [-6.5, 0, 2], size: 1.3, lands: 1_250, cutAt: 1_250 }, { kind: 'slam', ms: 1_250, at: [-6.5, 0, 2], size: 3.4 }, { kind: 'stone', ms: 1_300, from: spot('throwUp', 'fistLeft'), to: [6.5, 0, 0], size: 1.5, lands: 2_050, cutAt: 2_050 }, { kind: 'slam', ms: 2_050, at: [6.5, 0, 0], size: 3.8 },
    { kind: 'wave', ms: 2_300, from: [0.2, 4.8, 2.4], to: 'head', size: 3.6, roll: 1.4, takes: 150 }, { kind: 'cut', ms: 2_450, at: 'head', size: 10, roll: 1.4 },
  ],
  trails: [swish(450), swish(1_450), swish(2_300)], ghosts: [[0, 300], [700, 1_300], [1_700, 2_300]], rush: [[0, 400], [900, 1_400]],
});

const GUARD: Vec3 = [-0.7, 2.35, 8.3], SWEEP_AT = standFor('edge', GUARD, STANCES.sweep, 0);
/** The great blade sweeps over the arena. The fighter stops it, turns it away and answers. */
const PARRY: Shot = shot({
  name: 'parry', ms: EXCHANGE_MS, still: 480,
  camera: [follow(0, [2.6, -0.6, 6.2], [0.10, -0.32], { roll: -8 }), follow(470, [2.3, -0.7, 5.4], [0.05, -0.34], { roll: 5, pace: 'in' }), follow(860, [2.2, -0.7, 5.6], [0.05, -0.34], { roll: 4 }), follow(1_450, [0.9, -1.2, 6.8], [-0.10, -0.15], { roll: 5 }), follow(2_450, [-1.0, -1.8, 7.4], [0.10, -0.05], { roll: -5 }), follow(3_000, [-1.0, -1.0, 7.6], [0.10, -0.15], { roll: -5 })],
  steps: [go(0, [0, 0, 10.6]), go(440, [0, 0, 10.6]), go(950, [0.9, 0, 12.4], 'out'), go(1_140, [0.9, 0, 12.0]), go(1_400, [0.3, 1.0, 9.6], 'out', { roll: -6.28 }), go(1_401, [0.3, 1.0, 9.6], 'cut'), go(1_800, [0.3, 0, 9.0], 'in'), go(2_160, [0, 0, 8.0], 'out'), go(2_600, [0, 1.6, 7.6], 'out'), go(3_000, [0, 0.8, 7.6], 'in')],
  poses: [strike(0, 'charge'), strike(330, 'block', 'in'), strike(860, 'block'), strike(1_000, 'skid'), ...blow('right', 1_420, { back: 270 }), strike(1_860, 'skid'), ...blow('rise', 2_190, { back: 260 })],
  giant: [looms(0, 'sweepUp', 'soft', SWEEP_AT), looms(130, 'sweepUp', 'soft', SWEEP_AT), looms(440, 'sweep', 'in', SWEEP_AT), looms(860, 'sweep', 'even', by(SWEEP_AT, 0.5, 0, 0.5)), looms(1_350, 'sweepOut', 'soft', by(SWEEP_AT, 0, 1, -4)), looms(2_300, 'rear'), looms(3_000, 'roar')],
  hits: [{ ms: 450, on: GUARD, force: 1.8, hurts: false, size: 3.4 }, { ms: 1_450, on: 'chestRight', force: 1, hurts: true }, { ms: 2_450, on: 'core', force: 1.5, hurts: true }],
  marks: [
    { kind: 'ring', ms: 450, at: GUARD, size: 5, up: [0.5, 0.35, 1] }, { kind: 'ring', ms: 540, at: GUARD, size: 8, up: [-0.4, 0.5, 1] }, { kind: 'slam', ms: 450, at: [0, 0, 10.6], size: 3 }, { kind: 'bolt', ms: 450, from: GUARD, to: [3.2, 4.4, 6.6] }, { kind: 'bolt', ms: 480, from: GUARD, to: [-3.4, 0.2, 9.5] },
    { kind: 'wave', ms: 1_310, from: [0.3, 2.4, 7.8], to: 'chestRight', size: 2.8, roll: -0.3, takes: 140 }, { kind: 'cut', ms: 1_450, at: 'chestRight', size: 8, roll: -0.3 }, { kind: 'wave', ms: 2_190, from: [0, 2.2, 6], to: 'core', size: 4, roll: 1.5, takes: 260 }, { kind: 'cut', ms: 2_450, at: 'core', size: 12, roll: 1.5 },
  ],
  trails: [[330, 460], swish(1_420), swish(2_190)], ghosts: [[1_150, 1_420], [1_860, 2_200]], rush: [[2_000, 2_450]],
});

const LOW = spot('fury', 'belly', [0, 0, 2.2]), MIDST = spot('fury', 'core', [0.8, 0.4, 3.4]), FACE = spot('fury', 'head', [0, 0, 2.4]);
/** A whirl of steel that climbs from its belly to its brow. */
const WHIRL: Shot = shot({
  name: 'whirl', ms: EXCHANGE_MS, still: 1_440,
  camera: [follow(0, [3.4, -2.6, 6.6], [-0.15, -0.05], { near: 1, roll: -10 }), follow(2_300, [-2.4, -2.8, 6.8], [0.15, -0.02], { near: 1, roll: 8 }), follow(3_000, [-1.6, -1.4, 7.4], [0.10, 0.05], { near: 1, roll: 2 })],
  steps: [go(0, by(before(LOW), 2, -7, 8), 'soft', { yaw: 0.5 }), go(420, before(LOW), 'out', { yaw: 3.14 }), go(1_430, before(MIDST), 'even', { yaw: 3.14 + 6.283 }), go(2_380, before(FACE), 'even', { yaw: 3.14 + 2 * 6.283 }), go(2_381, before(FACE), 'cut'), go(3_000, by(before(FACE), 0.6, 2.6, 2.4), 'out', { pitch: -0.4 })],
  poses: [strike(0, 'leap'), ...blow('right', 450), strike(760, 'rightThrough'), strike(2_250, 'rightThrough'), strike(2_400, 'leftRaised'), strike(2_450, 'leftHit', 'in'), strike(2_540, 'leftHit'), strike(2_760, 'leftThrough', 'out'), strike(3_000, 'leap')],
  giant: [looms(0, 'fury'), looms(3_000, 'fury')],
  hits: [{ ms: 450, on: LOW, force: 1, hurts: true, size: 2.6 }, { ms: 1_450, on: MIDST, force: 1.1, hurts: true, size: 2.8 }, { ms: 2_450, on: FACE, force: 1.5, hurts: true, size: 3.8 }],
  marks: [
    { kind: 'cut', ms: 430, at: by(LOW, 0, 0, 0.6), size: 4, roll: -0.4 }, { kind: 'cut', ms: 940, at: by(LOW, 0.4, 3.4, 0.6), size: 3.0, roll: 0.4 }, { kind: 'cut', ms: 1_430, at: by(MIDST, 0, 0, 0.6), size: 4.2, roll: -0.4 }, { kind: 'cut', ms: 1_900, at: by(MIDST, 0, 6, 1), size: 3.2, roll: 0.5 }, { kind: 'cut', ms: 2_430, at: by(FACE, 0, 0, 0.6), size: 5.4, roll: 0.2 }, { kind: 'ring', ms: 2_450, at: FACE, size: 7, up: [0, 0.2, 1] },
  ],
  trails: [[340, 2_300], swish(2_450)], ghosts: [[0, 420]], rush: [[0, 400], [500, 2_400]],
});
export const EXCHANGES: readonly Shot[] = [CRESCENTS, COMBO, HAMMER, BLITZ, HAIL, PARRY, WHIRL];
