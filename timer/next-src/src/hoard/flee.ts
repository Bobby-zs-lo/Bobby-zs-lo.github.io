// After zero: the thieves freeze, the bursting gold throws them off their
// feet, and they run and fly away as fast as they can. Nobody is hurt.
import { clamp01, lerp, part, smoothstep } from '../core/ease.ts';
import { BURST_MS } from './finale.ts';
import { THIEF_SIZE, type Night, type Thief } from './night.ts';
import { arc, mix3, place, turn, type Vec3 } from '../core/place.ts';
import { blend, flapping, looking, POSES, spread, walking } from './poses.ts';

const LAND_MS = BURST_MS + 900;
export const GONE_MS = 8_200;

interface Way {
  /** Where the burst throws the thief, where it takes off, and where it leaves the picture. */
  readonly land: Vec3;
  readonly off: Vec3;
  readonly gone: Vec3;
  /** Already in the air: it tumbles instead of landing. */
  readonly flies: boolean;
}
const WAYS: readonly Way[] = [
  { land: [-6.2, 0.02, 4.6], off: [-7.0, 0.02, 5.4], gone: [-26, 9, 14], flies: false },
  { land: [6.6, 0.6, 5.6], off: [8.4, 0.2, 7.0], gone: [27, 6, 14], flies: true },
  { land: [4.6, 0.02, 6.8], off: [6.2, 0.02, 7.4], gone: [24, -9, 22], flies: false },
  { land: [-3.0, 0.02, 7.2], off: [-5.4, 0.02, 7.0], gone: [-24, -6, 20], flies: false },
  { land: [7.6, 2.0, 7.0], off: [10.4, 1.2, 6.4], gone: [28, 12, 8], flies: true },
  { land: [-7.2, 1.0, 7.6], off: [-10.2, 3.4, 4.4], gone: [-28, 13, 6], flies: true },
];
const DRAGON: Vec3 = [0, 0, 0];
const towards = (from: Vec3, to: Vec3): number => Math.atan2(to[0] - from[0], to[2] - from[2]);

function thrown(from: Thief, way: Way, ms: number, seconds: number): Thief {
  const t = part(BURST_MS * 0.55, LAND_MS, ms), at = arc(from.place.at, way.land, way.flies ? 1.2 : 2.6, t), alarm = smoothstep(80, 420, ms);
  const face = turn(from.place.yaw, towards(from.place.at, DRAGON), alarm), still = blend(from.pose, way.flies ? flapping(POSES.fall, seconds * 1.7) : POSES.startle, alarm);
  const tumble = Math.sin(Math.PI * t) * (way.flies ? 0.9 : 0.55);
  return { ...from, pose: blend(still, POSES.fall, smoothstep(0, 0.2, t) * (way.flies ? 1 : 1 - smoothstep(0.82, 1, t) * 0.6)), place: place(at, face, THIEF_SIZE, tumble * (way.land[0] > 0 ? -1 : 1), -0.4 * tumble) };
}
function escaping(from: Thief, way: Way, ms: number, seconds: number, k: number): Thief {
  const run = part(LAND_MS, LAND_MS + 1_300, ms), air = clamp01((ms - LAND_MS - 1_300) / (GONE_MS - LAND_MS - 1_300)) ** 1.6;
  const ground = mix3(way.land, way.off, run), dip = -1.4 * Math.sin(Math.PI * Math.min(1, air * 3)), away = mix3(way.off, way.gone, air);
  const at: Vec3 = air > 0 ? [away[0], away[1] + (way.flies ? 0 : dip), away[2]] : ground, far = Math.hypot(way.off[0] - way.land[0], way.off[2] - way.land[2]) / THIEF_SIZE;
  const scared = looking(walking(POSES.run, run * far, 0.3), 0.5 * Math.sin(seconds * 5 + k)), wing = flapping(POSES.glide, seconds * 1.7 + k * 0.3, 1.25);
  const pose = way.flies ? blend(POSES.fall, wing, smoothstep(0, 0.7, run)) : blend(blend(spread(POSES.fall, lerp(1, 0, run * 4)), scared, smoothstep(0, 0.3, run)), wing, smoothstep(0.86, 1, run));
  return { ...from, pose, place: place(at, turn(towards(way.land, DRAGON), towards(way.land, run < 1 ? way.off : way.gone), smoothstep(0, 0.35, run)), THIEF_SIZE) };
}

/** `ground`: the thieves as they were when time was up. */
export function fleeing(night: Night, ground: readonly Thief[]): Thief[] {
  const ms = night.finaleMs;
  if (ms >= GONE_MS) return [];
  return ground.map((from, k) => ms < LAND_MS ? thrown(from, WAYS[k]!, ms, night.seconds) : escaping(from, WAYS[k]!, ms, night.seconds, k));
}
