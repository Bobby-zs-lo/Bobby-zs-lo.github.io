// What two swords do to a cage of ice: a star, a line of light and a rain of
// splinters for every cut. Nothing is remembered: all follows from the time.
import { Group } from 'three';
import { smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { long3, plus, scale3, sub3, unit3, type Way } from '../../core/rig.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, type Rgb } from '../../render/color.ts';
import { createDecals } from '../../render/decals.ts';
import { createGlow } from '../../render/glow.ts';
import { burstAt, cutPlace } from '../cage.ts';
import { CUTS, LAST_CUT_MS, PARTS_MS, POSE_MS, SPIKES, type Cut } from '../combo.ts';
import { STANDS } from '../place.ts';
import type { Shared } from './materials.ts';
import { createSparks, createSplinters, SPLINTER_MS } from './splinters.ts';

const ICE: Rgb = hex('#9fd8ff'), GOLD: Rgb = hex('#ffd27a'), PALE: Rgb = hex('#fff0c8');
const HIT_MS = 560, CUT_MS = 520, RING_MS = 750, CROSS_MS = 900, LAND_MS = 1_050;
/** Times at which it comes down on the ice, and how hard. */
const LANDS: readonly (readonly [ms: number, at: Vec3, size: number])[] = [[PARTS_MS + 250, [0, 0, STANDS[2]], 2.6], [LAST_CUT_MS + 10, [0, 0, STANDS[2] + 4], 4.6]];
/** How each hand's cut lies in the picture. */
const ROLL: Readonly<Record<Cut['hand'], number>> = { right: -0.35, left: 0.75, both: 0.05 };
/** The light of a cut is weaker, the more of the picture it fills. */
const calmer = (size: number, far: number): number => 1 - 0.62 * smoothstep(0.30, 0.95, size / far);
const MOST = 0.22;
/** Four cuts within a second: each burns with this much less, or they would flash. */
const HURRIED = 0.68;

export interface Struck { readonly ms: number; /** The camera: right, up and back, and its place. */ readonly eye: Way; readonly from: Vec3; readonly snow: Rgb; /** While all rushes past, fewer sparks fly. */ readonly rush: number }
const turned = ([right, up]: Way, roll: number, size: number): readonly [Vec3, Vec3] => { const c = Math.cos(roll) * size, s = Math.sin(roll) * size; return [plus(scale3(right, c), up, s), plus(scale3(up, c), right, -s)]; };

type Decals = ReturnType<typeof createDecals>;
/** The last cut is a cross of light: both blades at once. */
function crossed(decals: Decals, { ms: now, eye, from }: Struck): void {
  const t = (now - LAST_CUT_MS + 20) / CROSS_MS, at: Vec3 = [0, 4.6, STANDS[2] + 5.4], power = smoothstep(0, 0.05, t) * (1 - smoothstep(0.30, 1, t)) * calmer(5, long3(sub3(at, from)));
  if (t < 0 || t > 1) return;
  for (const way of [1, -1]) { const [x, y] = turned(eye, way * 0.72, 6.4 * (1 + 0.06 * t)); decals.add({ ink: 'slash', at, x: scale3(x, way), y: scale3(y, 0.055), color: GOLD, power, age: 0.02 + 0.98 * t }); }
}
/** The wings snap open: a ring of golden light runs outwards. */
function opens(decals: Decals, { ms: now, eye, from }: Struck): void {
  const t = (now - POSE_MS + 90) / RING_MS / 1.5, at: Vec3 = [STANDS[0], 6.2, STANDS[2] - 0.8];
  if (t < 0 || t > 1) return;
  const [rx, ry] = turned(eye, 0, 9 * (0.2 + 0.8 * (1 - (1 - t) ** 2.6)));
  decals.add({ ink: 'ring', at, x: rx, y: ry, color: GOLD, power: 0.75 * (1 - t) ** 1.4 * calmer(9, long3(sub3(at, from))), age: t, seed: 2 });
  const [hx, hy] = turned(eye, 0, 6); decals.add({ ink: 'halo', at, x: hx, y: hy, color: GOLD, power: 0.42 * (1 - t) ** 1.6, age: t });
}

export function createStrikes(shared: Shared) {
  const group = new Group(), decals = createDecals(60), puffs = createGlow(110, 'puff');
  const splinters = createSplinters(shared), sparks = createSparks();
  group.add(decals.mesh, sparks.mesh, puffs.mesh, splinters.mesh);
  function cut(c: Cut, { ms: now, eye, from, rush }: Struck): void {
    const since = now - c.ms, seed = c.ms % 97, t = since / HIT_MS, last = c.ms === LAST_CUT_MS;
    if (since < 0 || since > SPLINTER_MS) return;
    c.spikes.forEach((k, i) => {
      const at = cutPlace(SPIKES[k]!), away = long3(sub3(at, from)), out = unit3([at[0] - STANDS[0], 0.3, at[2] - STANDS[2]]), r = Math.min(2.3 * c.force, MOST * away) * (1 - 0.32 * rush);
      splinters.fly(at, out, last ? 40 : 26, 4.6 * c.force ** 0.5, 0.36, since, seed + i * 13, from);
      if (t >= 1) return;
      const power = (1 - HURRIED * rush) * (1 - t) ** 1.8 / (1 + 0.35 * (c.spikes.length - 1)), [sx, sy] = turned(eye, 0.6 * k, r * (0.7 + 0.8 * (1 - (1 - t) ** 3))), [hx, hy] = turned(eye, 0, r * 1.4);
      decals.add({ ink: 'star', at, x: sx, y: sy, color: PALE, power: power * 0.9, age: t, seed: (seed + k) % 17, pull: 0.08 }); decals.add({ ink: 'halo', at, x: hx, y: hy, color: ICE, power: power * 0.3, age: t, pull: 0.1 });
      const [lx, ly] = turned(eye, ROLL[c.hand] + (i % 2 ? 0.5 : 0), last ? 11 : 4.2 * c.force), shown = (1 - 0.6 * HURRIED * rush) * (1 - smoothstep(0.35, 1, since / CUT_MS)) * calmer(last ? 11 : 4.2, away);
      if (since < CUT_MS) decals.add({ ink: 'slash', at, x: lx, y: scale3(ly, last ? 0.05 : 0.07), color: last ? GOLD : ICE, power: shown, age: since / CUT_MS, pull: 0.12 });
      sparks.fly(at, eye[2], Math.round(26 * (1 - 0.75 * rush)), r * 2.6, t, seed + k * 5);
    });
  }
  /** It comes down: the ice bursts and the snow flies. */
  function land([ms, at, size]: typeof LANDS[number], { ms: now, snow, from }: Struck): void {
    const since = now - ms, t = since / LAND_MS;
    splinters.fly(plus(at, [0, 1, 0], 0.2), [0, 1.3, 0], Math.round(size * 7), size * 1.5, 0.075 * size, since, Math.round(ms), from);
    if (t < 0 || t > 1) return;
    const grown = size * (0.3 + 1.1 * (1 - (1 - t) ** 3)), low = plus(at, [0, 1, 0], 0.06);
    decals.add({ ink: 'ring', at: low, x: [grown, 0, 0], y: [0, 0, -grown], color: PALE, power: 0.8 * (1 - t) ** 2, age: t, seed: 4 });
    for (let i = 0; i < 26; i++) { const a = i * 0.93 + ms, r = randomAt(Math.round(ms), i), far = grown * (0.6 + 0.45 * r); puffs.add(at[0] + Math.sin(a) * far, 0.15 + (0.5 + r) * t * size * 0.22, at[2] + Math.cos(a) * far, size * (0.10 + 0.18 * t) * (0.7 + 0.6 * r), snow, 0.32 * (1 - t) ** 1.3); }
  }
  /** Each spike breaks through the ice. */
  function bursts({ ms, snow, from }: Struck): void {
    SPIKES.forEach((spike, k) => {
      const power = burstAt(spike, ms), t = 1 - power;
      splinters.fly(plus(spike.at, [0, 1, 0], 0.1), [0, 1.6, 0], 5, 2.4, 0.20, ms - spike.risesMs, 300 + k, from);
      if (power <= 0) return;
      for (let i = 0; i < 4; i++) { const a = i * 1.7 + k, far = spike.wide * (0.5 + 1.4 * t); puffs.add(spike.at[0] + Math.sin(a) * far, 0.1 + 0.9 * t, spike.at[2] + Math.cos(a) * far, 0.35 + 0.75 * t, snow, 0.30 * power); }
    });
  }
  return {
    group, /** Not to be seen in the ice: they would only be a blur. */ hidden: [puffs.mesh],
    update(now: Struck): void {
      decals.begin(); sparks.begin(); puffs.begin(); splinters.begin();
      if (now.ms > 0) { for (const c of CUTS) cut(c, now); for (const l of LANDS) land(l, now); bursts(now); crossed(decals, now); opens(decals, now); }
      decals.end(); sparks.end(); puffs.end(); splinters.end();
    },
  };
}
