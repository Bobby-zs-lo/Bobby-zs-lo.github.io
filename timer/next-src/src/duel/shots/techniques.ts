// The techniques, one for every chapter: four seconds, four blows, and the last
// one breaks armour.
import { randomAt } from '../../core/rng.ts';
import type { Vec3 } from '../../core/place.ts';
import { TALL, type Mark, type Shot } from '../film.ts';
import { POSES, type PoseName } from '../poses.ts';
import { STANCES } from '../stances.ts';
import { standFor, wardenJoints, GIANT } from '../warden.ts';
import { AWAY, before, blow, by, facing, follow, go, looms, running, see, shot, spot, strike, swish, TECHNIQUE_MS, thrust, TURN } from './build.ts';

const RIGHTWARDS = Math.PI / 2;
const ms = TECHNIQUE_MS;

/** 1. So fast that only pictures of light remain. The cut opens when the sword is already at rest. */
const DASH_CUT: Shot = shot({
  name: 'dash cut', ms, still: 640,
  camera: [
    follow(0, [2.4, -0.75, 7.2], [-0.30, -0.42], { near: 0.5, roll: -4 }), follow(430, [2.0, -0.75, 6.6], [-0.20, -0.42], { near: 0.6, roll: -5 }), follow(1_350, [-1.4, -0.70, 7.2], [0.30, -0.40], { near: 0.85, roll: 5 }), follow(1_850, [0.6, -0.9, 7.8], [0.10, -0.40], { near: 0.9, roll: 3 }),
    see(2_300, [0.2, 0.9, 17], [0, 21, -48], { roll: -3 }), see(2_640, [0.2, 0.75, 17], [0, 21, -48], { roll: -2 }), see(2_641, [0.5, 0.70, 16.6], [-0.6, 19, -48], { roll: 3, pace: 'cut' }), see(4_000, [0.1, 0.85, 15.6], [-0.4, 20, -48], { roll: 5 }),
  ],
  steps: [
    go(0, [-7.5, 0, 7.4], 'soft', { yaw: RIGHTWARDS }), go(80, [-7.4, 0, 7.4], 'soft', { yaw: RIGHTWARDS }), go(450, [-3.2, 0, 7.4], 'in', { yaw: RIGHTWARDS }), go(1_050, [3.6, 0, 7.0], 'even', { yaw: RIGHTWARDS }), go(1_330, [4.6, 0, 6.6], 'out', { yaw: 2.5 }), go(1_900, [1.6, 0, 7.6], 'soft', { yaw: AWAY }), go(2_300, [0.6, 0, 7.8], 'soft'),
    go(2_440, [0, 23, -21], 'in'), go(2_640, [0, 27, -23], 'out'), go(2_641, [-0.2, 0, 11.4], 'cut', { yaw: 0.25 }), go(4_000, [-0.2, 0, 11.5], 'out', { yaw: 0.20 }),
  ],
  poses: [strike(0, 'charge'), ...running(90, 900, 130), ...blow('right', 450, { back: 180 }), strike(800, 'dash'), strike(1_080, 'skid'), ...blow('left', 1_430, { back: 280 }), strike(1_950, 'charge'), strike(2_290, 'charge'), strike(2_440, 'rightHit', 'even'), strike(2_640, 'rightThrough', 'out'), strike(2_641, 'landed', 'cut')],
  giant: [looms(0, 'roar'), looms(1_300, 'fury'), looms(2_300, 'fury'), looms(3_300, 'fury'), looms(3_800, 'rear', 'out')],
  hits: [{ ms: 450, on: 'chestRight', force: 1, hurts: true }, { ms: 1_450, on: 'chestLeft', force: 1.1, hurts: true }, { ms: 2_450, on: 'core', force: 0.8, hurts: false }, { ms: 3_450, on: 'core', force: 2.2, hurts: true }],
  marks: [
    { kind: 'cut', ms: 450, at: 'chestRight', size: 9, roll: 0.2 }, { kind: 'cut', ms: 1_450, at: 'chestLeft', size: 9, roll: -0.4 }, { kind: 'cut', ms: 2_430, at: 'core', size: 24, roll: 0.75, line: true, lasts: 1_900 },
    { kind: 'cut', ms: 3_440, at: 'core', size: 17, roll: 0.75 }, { kind: 'ring', ms: 3_450, at: 'core', size: 19, up: [0.1, 0.25, 1] }, { kind: 'ring', ms: 3_560, at: 'core', size: 26, up: [-0.4, 0.5, 1] },
  ],
  trails: [swish(450), swish(1_430), [2_330, 2_600]], ghosts: [[90, 1_250], [1_800, 2_600]], rush: [[120, 1_100], [2_150, 2_600]],
});

const BLINKS: readonly Vec3[] = [[-7, 20, -21], [7.5, 26, -21], [-3, 30, -20]];
/** 2. From place to place in no time, with lightning in between. */
const THUNDER_STEP: Shot = shot({
  name: 'thunder step', ms, still: 1_480,
  camera: [follow(0, [2.2, -0.9, 6.6], [-0.30, -0.42], { near: 0.6, roll: -5 }), see(330, [1.6, 4.0, 14.5], [0, 23, -48], { roll: -5, fov: 64, pace: 'in' }), see(2_350, [-1.6, 5.0, 11], [0, 33, -48], { roll: 5, fov: 70 }), see(3_300, [-1.0, 4.0, 12], [0, 32, -48], { roll: 2, fov: 70 }), see(3_460, [-0.9, 3.8, 12.4], [0, 23, -48], { roll: 1, fov: 68, pace: 'in' }), see(4_000, [-0.4, 3.0, 14], [0, 22, -48], { roll: -2, fov: 66 })],
  steps: [
    go(0, [0, 0, 7.6]), go(330, [0, 0, 7.4]), go(400, BLINKS[0]!, 'even', { yaw: 2.6 }), go(900, by(BLINKS[0]!, -0.4, 0.6, 0), 'soft', { yaw: 2.6 }), go(1_340, by(BLINKS[0]!, -0.5, 0.2, 0.4), 'soft', { yaw: 2.6 }), go(1_400, BLINKS[1]!, 'even', { yaw: 3.6 }), go(2_340, by(BLINKS[1]!, 0.5, 0.2, 0.4), 'soft', { yaw: 3.6 }), go(2_400, BLINKS[2]!, 'even'),
    go(2_900, by(BLINKS[2]!, 1.5, 2, 0.6), 'out'), go(3_300, by(BLINKS[2]!, 2.2, 2.4, 0.6)), go(3_440, [0.4, 9, -12], 'even', { pitch: 0.4 }), go(4_000, [0.4, 5.6, -7], 'out'),
  ],
  poses: [strike(0, 'charge'), strike(330, 'charge'), ...blow('right', 450, { back: 90 }), strike(1_000, 'tuck'), strike(1_340, 'leftRaised'), ...blow('left', 1_450, { back: 90 }), strike(2_000, 'tuck'), strike(2_340, 'riseRaised'), ...blow('rise', 2_450, { back: 90 }), strike(2_900, 'downRaised'), strike(3_330, 'downRaised'), strike(3_440, 'downHit', 'in'), strike(3_700, 'downThrough')],
  giant: [looms(0, 'loom'), looms(500, 'rear'), looms(1_500, 'swingUp'), looms(2_400, 'rear'), looms(3_300, 'fury'), looms(4_000, 'roar')],
  hits: [{ ms: 450, on: 'chestRight', force: 1.2, hurts: true }, { ms: 1_450, on: 'shoulderLeft', force: 1.2, hurts: true }, { ms: 2_450, on: 'head', force: 1.3, hurts: true }, { ms: 3_450, on: 'core', force: 2.2, hurts: true }],
  marks: [
    { kind: 'bolt', ms: 360, from: [0, 1.4, 7.4], to: by(BLINKS[0]!, 0, 1.4, 0), lasts: 620 }, { kind: 'bolt', ms: 390, from: [0.2, 1.0, 7.2], to: by(BLINKS[0]!, 0.3, 1.0, 0), lasts: 420 }, { kind: 'bolt', ms: 1_360, from: by(BLINKS[0]!, 0, 1.4, 0), to: by(BLINKS[1]!, 0, 1.4, 0), lasts: 620 }, { kind: 'bolt', ms: 1_390, from: by(BLINKS[0]!, 0, 1, 0), to: by(BLINKS[1]!, 0, 1.8, 0), lasts: 420 },
    { kind: 'bolt', ms: 2_360, from: by(BLINKS[1]!, 0, 1.4, 0), to: by(BLINKS[2]!, 0, 1.4, 0), lasts: 620 }, { kind: 'bolt', ms: 3_400, from: [2, 62, -40], to: [0, 14, -26], lasts: 760 }, { kind: 'bolt', ms: 3_430, from: [4, 62, -42], to: [0.3, 14, -26], lasts: 600 }, { kind: 'bolt', ms: 3_460, from: [0, 14, -26], to: [-11, 5, -14], lasts: 500 }, { kind: 'bolt', ms: 3_470, from: [0, 14, -26], to: [12, 7, -16], lasts: 500 },
    { kind: 'cut', ms: 440, at: 'chestRight', size: 9, roll: 0.3 }, { kind: 'cut', ms: 1_440, at: 'shoulderLeft', size: 10, roll: -0.4 }, { kind: 'cut', ms: 2_440, at: 'head', size: 10, roll: 1.2 }, { kind: 'cut', ms: 3_440, at: 'core', size: 18, roll: 1.5 }, { kind: 'ring', ms: 3_450, at: 'core', size: 18, up: [0, 0.3, 1] },
    ...BLINKS.map((at, i): Mark => ({ kind: 'ghost', ms: 400 + i * 1_000, body: { at, yaw: i === 1 ? 3.6 : AWAY, pitch: 0, roll: 0, scale: TALL, pose: POSES[(['rightHit', 'leftHit', 'riseHit'] as const)[i]!] }, lasts: 1_500 })),
  ],
  trails: [swish(450), swish(1_450), swish(2_450), [3_330, 3_640]], ghosts: [[3_300, 3_700]], rush: [[250, 480], [3_250, 3_600]],
});

const SWORD_ROAD = wardenJoints({ at: [0, -13, -48], yaw: 0, scale: GIANT, stance: STANCES.planted, jolt: 0 }).places, ROAD_FROM = SWORD_ROAD.edge, ROAD_TO = SWORD_ROAD.fistRight, onRoad = (t: number): Vec3 => [ROAD_FROM[0] + (ROAD_TO[0] - ROAD_FROM[0]) * t, ROAD_FROM[1] + (ROAD_TO[1] - ROAD_FROM[1]) * t + 2.1, ROAD_FROM[2] + (ROAD_TO[2] - ROAD_FROM[2]) * t];
const UPHILL = facing(ROAD_FROM, ROAD_TO), SHOULDER: Vec3 = by(SWORD_ROAD.shoulderRight, 1, 4.5, 3), BROW: Vec3 = by(SWORD_ROAD.head, -1.2, 0.5, 3.4);
/** 3. The great blade lies in the arena like a road, and the fighter runs up on it. */
const SWORD_RUN: Shot = shot({
  name: 'sword run', ms, still: 1_250, dim: 1,
  camera: [follow(0, [3.4, -0.4, 6.8], [0.10, -0.42], { roll: 6 }), follow(480, [2.8, -0.2, 6.4], [0.05, -0.40], { roll: -5, pace: 'in' }), follow(1_400, [2.4, 0.6, 6.4], [-0.05, -0.38], { near: 1, roll: 5 }), follow(2_400, [-2.4, 0.8, 7.0], [0.15, -0.32], { near: 1, roll: -6 }), follow(2_900, [1.0, -0.6, 7.6], [0.05, -0.16], { near: 1, roll: 0 }), follow(3_400, [2.4, -1.6, 7.0], [-0.10, 0.02], { near: 1, roll: 6 }), follow(4_000, [2.6, -0.6, 8.6], [-0.10, 0.10], { near: 1, roll: 3 })],
  steps: [go(0, [-2.0, 0, 13.8]), go(200, [-2.0, 0, 13.8]), go(480, [-3.0, 0, 15.2], 'out', { yaw: UPHILL }), go(780, onRoad(0.10), 'out', { yaw: UPHILL, arch: 0.8 }), go(2_100, onRoad(0.95), 'even', { yaw: UPHILL }), go(2_480, SHOULDER, 'soft', { yaw: UPHILL - 0.3, arch: 2.5 }), go(2_840, by(SHOULDER, 0.4, 0.3, 0), 'soft', { yaw: 2.6 }), go(3_380, before(BROW, 0, 0.6), 'soft', { yaw: AWAY, arch: 3.4, pitch: -TURN }), go(3_381, before(BROW, 0, 0.6), 'cut'), go(4_000, by(before(BROW), 0.4, -1.2, 1.4), 'out')],
  poses: [strike(0, 'skid'), strike(250, 'leap'), strike(480, 'skid', 'out'), strike(640, 'leap'), ...running(800, 1_250, 120), ...blow('left', 1_450, { back: 160 }), ...running(1_700, 2_080, 120), ...blow('right', 2_450, { back: 260 }), strike(2_800, 'leap'), strike(3_080, 'tuck'), ...blow('down', 3_450, { back: 200 })],
  giant: [looms(0, 'swingUp'), looms(150, 'swingUp'), looms(440, 'planted', 'in'), looms(2_900, 'planted'), looms(4_000, 'roar')],
  hits: [{ ms: 450, on: by(ROAD_FROM, 0, 1.0, 0.6), force: 1.8, hurts: false, size: 3.2 }, { ms: 1_450, on: by(onRoad(0.82), 1.0, 0.4, 0), force: 1, hurts: true, size: 2.0 }, { ms: 2_450, on: by(SHOULDER, 0.4, 1.2, -2.4), force: 1.2, hurts: true, size: 3 }, { ms: 3_450, on: BROW, force: 2, hurts: true, size: 5 }],
  marks: [
    { kind: 'slam', ms: 440, at: by(ROAD_FROM, 0, 1.0, 0), size: 6.5 }, { kind: 'ring', ms: 450, at: by(ROAD_FROM, 0, 1.4, 0), size: 8, up: [0.2, 0.4, 1] }, { kind: 'cut', ms: 1_430, at: by(onRoad(0.80), 0.6, 1.0, 0), size: 3.0, roll: -0.3, lasts: 300 }, { kind: 'cut', ms: 2_430, at: by(SHOULDER, 0.2, 1.4, -2), size: 4.6, roll: 0.4 },
    { kind: 'cut', ms: 3_430, at: by(BROW, 0, 0, 0.8), size: 7.5, roll: 1.45 }, { kind: 'ring', ms: 3_450, at: BROW, size: 9, up: [0, 0.2, 1] },
  ],
  trails: [swish(1_450), swish(2_450), swish(3_450)], ghosts: [[780, 1_350], [2_860, 3_400]], rush: [[800, 2_100], [3_200, 3_520]],
});

const CLASH: Vec3 = [1.2, 11.5, -4], MEETS = standFor('edge', CLASH, STANCES.swing, 0), HANGS: Vec3 = by(CLASH, -0.5, -2.4, 1.7);
/** 4. Blade against blade, in the air, until the larger one gives way. */
const CLASHING: Shot = shot({
  name: 'clash', ms, still: 2_470,
  camera: [follow(0, [-3.0, -2.6, 7.6], [0.10, -0.20], { near: 1, roll: -8 }), follow(1_300, [2.8, -1.6, 7.0], [-0.25, -0.22], { near: 1, roll: 6 }), follow(2_330, [2.0, -1.2, 5.6], [-0.35, -0.30], { near: 1, roll: 9 }), follow(3_250, [1.6, -1.0, 5.0], [-0.30, -0.28], { near: 1, roll: 11 }), follow(4_000, [0.4, -2.2, 9.0], [-0.10, -0.10], { near: 1, roll: -3 })],
  steps: [go(0, by(HANGS, -2.6, -6.5, 8), 'soft'), go(420, HANGS, 'out'), go(700, by(HANGS, -0.6, -0.7, 1.4), 'out'), go(1_120, by(HANGS, -1.4, 0.8, 2.6)), go(1_430, HANGS, 'in', { roll: TURN }), go(1_431, HANGS, 'cut'), go(1_760, by(HANGS, 0.6, 0.4, 1.6), 'out'), go(2_120, by(HANGS, 0.3, 1.0, 2.4)), go(2_440, HANGS, 'in'), go(3_300, by(HANGS, 0, -0.2, 0.35), 'even'), go(3_460, by(HANGS, 0.4, 0.9, -1.4), 'in'), go(4_000, by(HANGS, 0.4, 2.4, -1.0), 'out')],
  poses: [strike(0, 'leap'), strike(270, 'block'), strike(700, 'block'), ...blow('left', 1_450, { back: 300 }), strike(1_900, 'leap'), strike(2_280, 'block'), strike(3_250, 'block'), ...blow('rise', 3_450, { back: 120 })],
  giant: [looms(0, 'swingUp', 'soft', MEETS), looms(430, 'swing', 'in', MEETS), looms(700, 'swing', 'soft', MEETS), looms(1_120, 'swingUp', 'soft', MEETS), looms(1_440, 'swing', 'in', MEETS), looms(1_700, 'swing', 'soft', MEETS), looms(2_120, 'swingUp', 'soft', MEETS), looms(2_440, 'swing', 'in', MEETS), looms(3_360, 'swing', 'even', MEETS), looms(3_900, 'swingUp', 'out', MEETS)],
  hits: [{ ms: 450, on: CLASH, force: 1.4, hurts: false, size: 3.2 }, { ms: 1_450, on: CLASH, force: 1.5, hurts: false, size: 3.4 }, { ms: 2_450, on: CLASH, force: 2, hurts: false, size: 4.6 }, { ms: 3_450, on: CLASH, force: 2.4, hurts: true, size: 6 }],
  marks: [
    { kind: 'ring', ms: 450, at: CLASH, size: 6, up: [0.4, 0.3, 1] }, { kind: 'ring', ms: 1_450, at: CLASH, size: 7, up: [-0.4, 0.4, 1] }, { kind: 'cut', ms: 1_430, at: CLASH, size: 3.8, roll: -0.4 },
    ...[2_450, 2_570, 2_760, 3_000, 3_200].map((at, i): Mark => ({ kind: 'ring', ms: at, at: CLASH, size: 7 + i, up: [i % 2 ? -0.5 : 0.4, 0.2 + 0.1 * i, 1] })),
    ...[[2_460, -3.4, -6, 3], [2_560, 5, -4, 2], [2_720, 3, -7, 3], [2_860, -5, 1, 2], [3_000, 4.4, 5, 0], [3_120, -4, -5, 3], [3_240, 5, -6, 2]].map(([at, x, y, z]): Mark => ({ kind: 'bolt', ms: at!, from: CLASH, to: by(CLASH, x!, y!, z!), lasts: 300 })),
    { kind: 'cut', ms: 3_430, at: by(CLASH, 0, 0.6, -5), size: 8, roll: 1.2 }, { kind: 'ring', ms: 3_450, at: CLASH, size: 13, up: [0, 0.25, 1] }, { kind: 'ring', ms: 3_540, at: CLASH, size: 17, up: [0.5, 0.5, 1] },
  ],
  trails: [swish(1_450), swish(3_450)], ghosts: [[0, 380], [1_150, 1_430], [2_150, 2_440]], rush: [[60, 420], [2_300, 2_620], [3_300, 3_700]],
});

const ROCKS: readonly (readonly [Vec3, number])[] = [[[-4.6, 3.8, 1], 1.7], [[3.6, 8.6, -5], 1.9], [[-3.2, 14.2, -10], 1.7], [[2.8, 20.6, -15], 1.9]];
const on = (k: number): Vec3 => by(ROCKS[k]![0], 0, ROCKS[k]![1] * 0.47, 0);
const hurled = (from: number, cutAt: number, to: Vec3, size: number): Mark => ({ kind: 'stone', ms: from, from: spot('throwOut', 'fistLeft'), to: by(to, 0, -1.0, 3), size, lands: cutAt + 240, cutAt });
/** 5. From stone to falling stone, and down onto its brow. */
const STONES: Shot = shot({
  name: 'falling stones', ms, still: 2_440,
  camera: [follow(0, [1.6, -0.6, 7.6], [0.05, -0.42], { roll: -5 }), follow(900, [2.6, -1.2, 7.8], [-0.10, -0.30], { near: 1, roll: 5 }), follow(1_900, [-2.6, -1.4, 7.8], [0.10, -0.25], { near: 1, roll: -6 }), follow(2_900, [2.2, -1.0, 8.2], [-0.10, -0.20], { near: 1, roll: 5 }), follow(3_440, [-1.0, 2.4, 8.4], [0.05, -0.10], { near: 1, roll: -9 }), follow(4_000, [-1.4, 1.4, 8.8], [0.05, 0], { near: 1, roll: -5 })],
  steps: [go(0, [-1.6, 0, 7.4]), go(160, [-1.7, 0, 7.2]), go(480, on(0), 'out', { arch: 1.0, yaw: 2.8 }), go(760, on(0), 'soft', { yaw: 2.7 }), go(1_330, on(1), 'soft', { arch: 1.8, roll: -TURN, yaw: 3.3 }), go(1_331, on(1), 'cut', { yaw: 3.3 }), go(1_760, on(1), 'soft', { yaw: 3.4 }), go(2_330, on(2), 'soft', { arch: 1.8, roll: TURN, yaw: 2.9 }), go(2_331, on(2), 'cut', { yaw: 2.9 }), go(2_640, on(2), 'soft', { yaw: 2.9 }), go(3_020, on(3), 'soft', { arch: 1.6 }), go(3_230, by(on(3), 0, 8.4, -5), 'out'), go(3_440, before(spot('fury', 'head', [0, 0, 2.6])), 'in', { pitch: 0.35 }), go(4_000, by(before(spot('fury', 'head')), 0.4, -3, 4.4), 'out')],
  poses: [strike(0, 'skid'), strike(180, 'leap'), ...blow('right', 450, { back: 180 }), strike(760, 'skid'), strike(1_000, 'tuck'), ...blow('left', 1_450, { back: 160 }), strike(1_780, 'skid'), strike(2_050, 'tuck'), ...blow('right', 2_450, { back: 160 }), strike(2_820, 'leap'), strike(3_020, 'skid'), ...blow('down', 3_450, { back: 270 })],
  giant: [looms(0, 'throwOut'), looms(480, 'throwUp'), looms(860, 'throwOut', 'in'), looms(1_450, 'throwUp'), looms(1_880, 'throwOut', 'in'), looms(2_600, 'fury'), looms(4_000, 'rear')],
  hits: [{ ms: 450, on: by(on(0), 0, 1.7, -2.6), force: 1, hurts: false, size: 2.6 }, { ms: 1_450, on: by(on(1), 0, 1.7, -2.6), force: 1.1, hurts: false, size: 2.8 }, { ms: 2_450, on: by(on(2), 0, 1.7, -2.6), force: 1.1, hurts: false, size: 2.8 }, { ms: 3_450, on: spot('fury', 'head', [0, 0, 2.6]), force: 2.1, hurts: true, size: 5 }],
  marks: [
    hurled(-250, 450, by(on(0), 0, 1.7, -2.6), 1.3), hurled(860, 1_450, by(on(1), 0, 1.7, -2.6), 1.5), hurled(1_880, 2_450, by(on(2), 0, 1.7, -2.6), 1.6), { kind: 'cut', ms: 430, at: by(on(0), 0, 1.7, -2.2), size: 3.2, roll: 0.3 }, { kind: 'cut', ms: 1_430, at: by(on(1), 0, 1.7, -2.2), size: 3.4, roll: -0.4 }, { kind: 'cut', ms: 2_430, at: by(on(2), 0, 1.7, -2.2), size: 3.4, roll: 0.4 },
    { kind: 'cut', ms: 3_430, at: spot('fury', 'head', [0, 0, 3.2]), size: 7.5, roll: 1.5 }, { kind: 'ring', ms: 3_450, at: 'head', size: 12, up: [0, 0.3, 1] },
  ],
  trails: [swish(450), swish(1_450), swish(2_450), swish(3_450)], ghosts: [[160, 450], [860, 1_330], [1_860, 2_330], [3_060, 3_440]], rush: [[3_200, 3_560]],
  rocks: ROCKS.map(([at, size]) => ({ at, size })),
});

const THROAT = spot('breathe', 'mouth', [0, 0.4, 2.0]);
/** 6. Straight through its fire: the blade parts the stream. */
const FIRE: Shot = shot({
  name: 'through the fire', ms, still: 1_650, dim: 0.95,
  camera: [follow(0, [1.6, -0.7, 7.2], [-0.10, -0.42], { roll: -4 }), follow(500, [2.4, -0.6, 7.6], [-0.15, -0.42], { roll: 4 }), follow(2_400, [-1.6, -0.7, 6.4], [0.15, -0.40], { roll: -5 }), follow(2_950, [-1.6, -1.4, 7.4], [0.10, -0.30], { roll: -6 }), follow(3_440, [2.2, -1.6, 7.4], [-0.10, -0.05], { near: 1, roll: 7, pace: 'in' }), follow(4_000, [2.6, -0.8, 8.6], [-0.10, 0.02], { near: 1, roll: 5 })],
  steps: [go(0, [0, 0, 10.6]), go(440, [0, 0, 10.4]), go(700, [0, 0, 11.0], 'out'), go(2_600, [0, 0, 7.6], 'even'), go(2_900, [0, 0, 6.6], 'in'), go(3_420, before(THROAT), 'in', { arch: 1.5 }), go(4_000, by(before(THROAT), 0.8, 4.2, 2.0), 'out', { pitch: -0.4 })],
  poses: [strike(0, 'charge'), strike(330, 'charge'), strike(430, 'thrustHit', 'in'), strike(2_560, 'thrustHit'), strike(2_760, 'dash'), ...running(2_760, 2_960, 100), strike(3_120, 'leap'), ...blow('right', 3_450, { back: 260 })],
  giant: [looms(0, 'inhale'), looms(180, 'inhale'), looms(440, 'breathe', 'in'), looms(3_300, 'breathe'), looms(4_000, 'rear', 'out')],
  hits: [{ ms: 450, on: [0, 2.0, 7.6], force: 1.4, hurts: false, size: 3 }, { ms: 1_450, on: [0, 2.0, 6.6], force: 1, hurts: false, size: 2.8 }, { ms: 2_450, on: [0, 2.0, 5.0], force: 1.2, hurts: false, size: 3 }, { ms: 3_450, on: THROAT, force: 1.95, hurts: true, size: 4.6 }],
  marks: [
    { kind: 'fire', ms: 180, to: [0, 1.8, 8], until: 2_960, splitFrom: 440 }, { kind: 'ring', ms: 450, at: [0, 2.0, 7.6], size: 4, up: [0, 0.3, 1] }, { kind: 'ring', ms: 1_450, at: [0, 2.0, 6.6], size: 6, up: [0.3, 0.3, 1] }, { kind: 'slam', ms: 460, at: [0, 0, 6.8], size: 2.6 },
    { kind: 'cut', ms: 3_430, at: by(THROAT, 0, 0, 0.8), size: 6.2, roll: 0.35 }, { kind: 'ring', ms: 3_450, at: THROAT, size: 8, up: [0, 0.2, 1] },
  ],
  trails: [swish(3_450)], ghosts: [[2_600, 3_430]], rush: [[2_700, 3_500]],
});

const HEART = spot('fury', 'core', [0, 0, 2.4]), MIDST: Vec3 = by(HEART, -0.8, -3.2, 5.4), SPLIT: readonly PoseName[] = ['rightHit', 'leftHit', 'downHit', 'riseHit', 'thrustHit', 'leftThrough', 'rightThrough'];
/** Where a picture of the fighter hangs in the thousand cuts, and how it strikes. */
const inSwarm = (k: number): { readonly at: Vec3; readonly yaw: number } => { const a = k * 2.4 + 0.6, far = 5.0 + 2.2 * randomAt(7, k), at = by(HEART, Math.cos(a) * far * 0.85, Math.sin(a) * far - 1.6, 1.6 + 2 * randomAt(8, k)); return { at, yaw: facing(at, HEART) }; };
/** 7. Everywhere at the same time. */
const THOUSAND: Shot = shot({
  name: 'a thousand cuts', ms, still: 2_300,
  camera: [follow(0, [1.6, -1.4, 7.6], [-0.05, -0.20], { near: 1, roll: 4 }), follow(1_000, [2.0, -1.4, 7.4], [-0.15, -0.24], { near: 1, roll: 6 }), follow(3_000, [-2.0, -1.0, 8.6], [0.15, -0.22], { near: 1, roll: -8 }), follow(3_440, [0.4, -1.4, 8.0], [-0.05, -0.16], { near: 1, roll: 3, pace: 'in' }), follow(4_000, [0.8, -0.8, 9.6], [-0.05, -0.14], { near: 1, roll: 2 })],
  steps: [go(0, by(MIDST, -3, -7, 8)), go(420, MIDST, 'out'), go(1_430, by(MIDST, 1.0, 0.8, 0.2), 'soft', { roll: 0.25 }), go(2_430, by(MIDST, -0.4, 1.4, 0), 'soft', { roll: -0.25 }), go(3_000, by(MIDST, 0.4, 1.8, 0.8)), go(3_250, by(MIDST, 0.4, 2.0, 1.2)), go(3_440, before(HEART), 'in'), go(4_000, by(before(HEART), 0, 0.6, 2.6), 'out')],
  poses: [strike(0, 'leap'), ...[450, 700, 950, 1_200, 1_450, 1_700, 1_950, 2_200, 2_450, 2_700].flatMap((hit, i) => blow((['right', 'left', 'rise', 'left', 'down', 'right', 'left', 'rise', 'right', 'left'] as const)[i]!, hit, { back: 120 }).filter(k => k.ms < hit + 100)), strike(3_000, 'downRaised'), strike(3_330, 'downRaised'), ...blow('down', 3_450, { back: 100 })],
  giant: [looms(0, 'fury'), looms(4_000, 'fury')],
  hits: [{ ms: 450, on: by(HEART, -1.5, 0.6, 0), force: 1.1, hurts: true, size: 2.8 }, { ms: 1_450, on: by(HEART, 1.6, 1.2, 0), force: 1.2, hurts: true, size: 3 }, { ms: 2_450, on: by(HEART, -0.8, 2.0, 0), force: 1.3, hurts: true, size: 3.2 }, { ms: 3_450, on: HEART, force: 2.4, hurts: true, size: 6 }],
  marks: [
    ...Array.from({ length: 22 }, (_, k): Mark => { const r = (i: number): number => randomAt(40 + i, k); return { kind: 'cut', ms: 420 + k * 122, at: by(HEART, 5.4 * (r(0) * 2 - 1), 6.0 * (r(1) * 2 - 1) - 0.4, 1.0 + 2 * r(2)), size: 2.8 + 2.6 * r(3), roll: r(4) * TURN, lasts: 620, line: k % 4 === 3 }; }),
    ...Array.from({ length: 12 }, (_, k): Mark => { const { at, yaw } = inSwarm(k); return { kind: 'ghost', ms: 480 + k * 205, lasts: 620, body: { at, yaw, pitch: 0, roll: 0, scale: TALL, pose: POSES[SPLIT[k % SPLIT.length]!] } }; }),
    { kind: 'cut', ms: 3_430, at: HEART, size: 9, roll: 1.5 }, { kind: 'cut', ms: 3_470, at: HEART, size: 9, roll: 0 }, { kind: 'ring', ms: 3_450, at: HEART, size: 11, up: [0, 0.2, 1] }, { kind: 'ring', ms: 3_550, at: HEART, size: 16, up: [0.4, 0.4, 1] },
  ],
  trails: [[340, 2_900], swish(3_450)], ghosts: [[0, 420], [3_240, 3_440]], rush: [[60, 420], [600, 2_800], [3_200, 3_560]],
});

const KNUCKLES: Vec3 = [0.4, 9.5, -4], PUNCHES = standFor('fistLeft', KNUCKLES, STANCES.punch, 0), POINT: Vec3 = by(KNUCKLES, 0, 0.4, 3.6), LUNGES: Vec3 = by(POINT, 0, -2.15, 3.2), ARM_PIT = spot('punch', 'shoulderLeft', [0, 0, 4], PUNCHES);
/** 8. The point of a thin blade against a fist as large as a house. */
const FIST: Shot = shot({
  name: 'the fist', ms, still: 1_480,
  camera: [follow(0, [2.6, -1.6, 7.0], [-0.10, -0.20], { near: 1, roll: 5 }), follow(1_300, [4.6, -1.0, 5.2], [-0.35, -0.25], { near: 1, roll: 8 }), follow(1_460, [4.2, -0.9, 4.8], [-0.38, -0.25], { near: 1, roll: 3, pace: 'in' }), follow(2_900, [3.4, -1.2, 5.0], [-0.30, -0.25], { near: 1, roll: -6 }), follow(3_440, [-1.6, -1.6, 8.2], [0.05, -0.12], { near: 1, roll: -7, pace: 'in' }), follow(4_000, [-2.0, -0.4, 9.0], [0.05, -0.10], { near: 1, roll: -4 })],
  steps: [go(0, [0, 0, 9]), go(200, [0, 0, 8.6]), go(700, by(LUNGES, -0.4, -1.4, 3.4), 'out'), go(1_100, by(LUNGES, 0, 0, 3.0)), go(1_440, LUNGES, 'in'), go(2_300, by(LUNGES, 0, 0, 0.7), 'even'), go(2_440, by(LUNGES, 0, 0.1, -0.2), 'in'), go(2_960, by(LUNGES, 0, 0.1, 0.1), 'even'), go(3_430, before(ARM_PIT), 'in', { roll: -2 * TURN }), go(3_431, before(ARM_PIT), 'cut'), go(4_000, by(before(ARM_PIT), 1.6, 3.2, 1.0), 'out', { pitch: -0.4 })],
  poses: [strike(0, 'charge'), ...blow('rise', 300, { back: 160 }).filter(k => k.ms < 420), strike(700, 'leap'), ...thrust(1_450, 420), strike(2_300, 'thrustHit'), strike(2_990, 'thrustHit'), strike(3_300, 'thrustHit'), ...blow('left', 3_450, { back: 100 })],
  giant: [looms(0, 'punchBack', 'soft', PUNCHES), looms(1_080, 'punchBack', 'soft', PUNCHES), looms(1_440, 'punch', 'in', PUNCHES), looms(2_960, 'punch', 'even', PUNCHES), looms(3_800, 'rear', 'out', PUNCHES)],
  hits: [{ ms: 450, on: 'core', force: 1, hurts: true }, { ms: 1_450, on: POINT, force: 2, hurts: false, size: 4.2 }, { ms: 2_450, on: by(POINT, 0, 0, -0.6), force: 1.6, hurts: false, size: 4 }, { ms: 3_450, on: ARM_PIT, force: 2.3, hurts: true, size: 5.6 }],
  marks: [
    { kind: 'wave', ms: 290, from: [0, 2, 6], to: 'core', size: 4, roll: 1.45, takes: 160 }, { kind: 'cut', ms: 450, at: 'core', size: 11, roll: 1.45 },
    ...[1_450, 1_540, 1_700, 1_950, 2_450, 2_560, 2_760].map((at, i): Mark => ({ kind: 'ring', ms: at, at: POINT, size: 6 + (i % 4) * 2.2, up: [0.08 * i - 0.2, 0.06, 1] })),
    ...[[1_460, 4, 4], [1_580, -4, 3], [1_760, 5, -3], [2_460, -5, -3], [2_600, 3, 6], [2_780, -3, 5]].map(([at, x, y]): Mark => ({ kind: 'bolt', ms: at!, from: POINT, to: by(POINT, x!, y!, -1.4), lasts: 300 })),
    { kind: 'cut', ms: 2_960, at: by(KNUCKLES, 4, 1.4, -4), size: 13, roll: 0.35, line: true, lasts: 700 }, { kind: 'cut', ms: 3_430, at: by(ARM_PIT, 0, 0, 0.8), size: 7.5, roll: -0.4 }, { kind: 'ring', ms: 3_450, at: ARM_PIT, size: 11, up: [0, 0.2, 1] }, { kind: 'ring', ms: 3_550, at: ARM_PIT, size: 16, up: [0.4, 0.3, 1] },
  ],
  trails: [swish(300), [2_990, 3_620]], ghosts: [[200, 700], [1_120, 1_440], [2_960, 3_430]], rush: [[1_150, 1_560], [2_950, 3_500]],
});

const SKY: Vec3 = [0, 15, -3], AIMS = ['chestLeft', 'chestRight', 'head', 'shoulderLeft', 'core', 'shoulderRight', 'belly', 'chestLeft', 'mouth'] as const, FLIES = [150, 420, 640, 850, 1_060, 1_270, 1_480, 1_690, 1_900] as const, SPEAR_MS = 300;
/** 9. The swords of light fly one after the other, and the fighter comes last. */
const NINE_SWORDS: Shot = shot({
  name: 'nine swords', ms, still: 700,
  camera: [follow(0, [0.6, -1.8, 7.4], [-0.05, -0.34], { near: 1, roll: -3 }), follow(1_500, [-1.4, -1.8, 8.2], [0.05, -0.36], { near: 1, roll: 5 }), follow(2_600, [1.2, -1.6, 7.6], [-0.05, -0.34], { near: 1, roll: -4 }), follow(3_300, [0.6, -1.4, 6.8], [0, -0.28], { near: 0.8, roll: -6 }), follow(4_000, [0.8, -1.4, 10], [0, -0.05], { near: 0.9, roll: 2 })],
  steps: [go(0, SKY), go(1_500, by(SKY, 0.3, 0.6, 0)), go(2_700, by(SKY, 0, 0.3, 0.3)), go(3_100, by(SKY, 0, 0.8, 1.2)), go(3_440, before(HEART), 'in'), go(4_000, by(before(HEART), 0, 1.8, 2.2), 'out')],
  poses: [strike(0, 'call'), strike(90, 'call'), strike(260, 'release', 'out'), strike(1_900, 'release'), strike(2_500, 'call'), strike(3_000, 'thrustRaised'), strike(3_330, 'thrustRaised'), strike(3_440, 'thrustHit', 'in')],
  giant: [looms(0, 'fury'), looms(4_000, 'fury')],
  hits: [{ ms: 450, on: 'chestLeft', force: 1.1, hurts: true }, { ms: 1_450, on: 'core', force: 1.2, hurts: true }, { ms: 2_450, on: 'core', force: 1.2, hurts: true }, { ms: 3_450, on: HEART, force: 2.5, hurts: true, size: 6.4 }],
  marks: [
    ...AIMS.flatMap((to, k): readonly Mark[] => [{ kind: 'spear', ms: FLIES[k]!, sword: k, to, takes: SPEAR_MS }, { kind: 'cut', ms: FLIES[k]! + SPEAR_MS - 10, at: to, size: 7, roll: k * 0.9, hue: k, lasts: 480 }, { kind: 'ring', ms: FLIES[k]! + SPEAR_MS, at: to, size: 6.5, up: [0.2 * (k % 3 - 1), 0.3, 1], hue: k }]),
    { kind: 'ring', ms: 2_450, at: 'core', size: 16, up: [0, 0.3, 1], hue: 4 }, { kind: 'cut', ms: 2_440, at: 'core', size: 15, roll: 0.6, hue: 4 }, { kind: 'ring', ms: 3_450, at: HEART, size: 12, up: [0, 0.2, 1] }, { kind: 'ring', ms: 3_550, at: HEART, size: 18, up: [0.4, 0.3, 1] }, { kind: 'cut', ms: 3_430, at: HEART, size: 9, roll: 0.8 }, { kind: 'cut', ms: 3_460, at: HEART, size: 9, roll: 2.4 },
  ],
  trails: [[3_330, 3_640]], ghosts: [[3_100, 3_440]], rush: [[3_050, 3_560]],
});
export const TECHNIQUES: readonly Shot[] = [DASH_CUT, THUNDER_STEP, SWORD_RUN, CLASHING, STONES, FIRE, THOUSAND, FIST, NINE_SWORDS];
