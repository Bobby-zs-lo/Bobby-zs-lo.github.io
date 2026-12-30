// The light in the water: shafts from above, the lamps of the Halcyon, a glow
// around everything that shines, and plankton that catches it.
import { Group } from 'three';
import { lerp, smoothstep } from '../../core/ease.ts';
import { add3, mix3, pointOn, type Place, type Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, type Rgb } from '../../render/color.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { diverAt, DIVERS } from '../company.ts';
import { bellAt, shipAt } from '../craft.ts';
import { stirredAt } from '../finale.ts';
import type { Light } from '../light.ts';
import { airLeft } from '../story.ts';
import type { Tide } from '../tide.ts';
import { breathAt } from '../wake.ts';
import { CUT, FLOOR, SURFACE } from '../water.ts';
import type { Sleeper } from './leviathan.ts';

const WARM: Rgb = hex('#ffcf86'), LANTERN = hex('#a8f6ff'), SEAL = hex('#ffc766'), SEAM = hex('#5fe0ff'), EYE = hex('#ffc24a'), LAMP = hex('#ffb866'), DRIFT = hex('#c8f8ff');
const chance = (seed: number, i: number): number => randomAt(seed, i);
const off = (seed: number, i: number): number => chance(seed, i) * 2 - 1;

const PLANKTON = { tall: 90, wide: 210 } as const;
const BEAMS = { tall: 15, wide: 36 } as const, BEAM_DEEP = 17;
/** The lamps on the arms of the vessel, and where they look: at the coils first, later at the sleeping face. */
const ARMS: readonly Vec3[] = [[-1.5, -1.45, 1.35], [1.5, -1.45, 1.35]], AT_COILS: Vec3 = [-3.4, -5.4, 1.5], AT_FACE: Vec3 = [2.7, -10.2, 7.5], CONE_LONG = 7.6;
const LANTERN_AT = { reach: [-0.20, 2.32, 0.98], swim: [-0.42, 1.82, 1.04] } as const satisfies Record<'reach' | 'swim', Vec3>;
const SHIP_LAMP: Vec3 = [-1.81, 1.42, 0.81], EYE_GLOW: Vec3 = [0.68, 0.215, 0.74];

/** Where the lamps of the Halcyon look. */
export function lampAim(bell: Place, depth: number): Vec3 { return mix3(add3(bell.at, AT_COILS), AT_FACE, smoothstep(0.40, 0.62, depth)); }

export function createShimmer() {
  const group = new Group(), halos = createGlow(40, 'halo'), drift = createGlow(PLANKTON.wide, 'spark'), beams = createStreaks(BEAMS.wide + ARMS.length, 'shaft');
  beams.mesh.renderOrder = 12; halos.mesh.renderOrder = 17; drift.mesh.renderOrder = 16;
  group.add(beams.mesh, halos.mesh, drift.mesh);

  function plankton(tide: Tide, isWide: boolean): void {
    const reach = isWide ? 30 : 10, count = isWide ? PLANKTON.wide : PLANKTON.tall, s = tide.seconds;
    for (let i = 0; i < count; i++) {
      const y = lerp(FLOOR + 1, SURFACE - 0.4, (chance(71, i) + s * 0.004 * (0.4 + chance(72, i))) % 1);
      drift.add(off(73, i) * reach + 0.5 * Math.sin(s * 0.2 + i), y, lerp(-8, 10, chance(74, i)), 0.035 + 0.03 * chance(75, i), DRIFT, 0.42 + 0.34 * Math.sin(s * 0.8 + i * 1.7));
    }
  }
  function shafts(tide: Tide, light: Light, bell: Place, isWide: boolean): void {
    const lean = -0.42 * light.keyFrom[0], s = tide.seconds;
    for (let i = 0; i < (isWide ? BEAMS.wide : BEAMS.tall); i++) {
      const x = off(81, i) * (isWide ? 34 : 12), z = lerp(-14, CUT - 1.6, chance(82, i)), deep = BEAM_DEEP * (0.6 + 0.4 * chance(83, i)), wide = 0.35 + 1.15 * chance(84, i), power = (0.35 + 0.65 * chance(85, i)) * (0.75 + 0.25 * Math.sin(s * 0.35 + i * 2.3));
      beams.add([x, SURFACE - 0.1, z], wide, [x + lean * deep + 0.4 * Math.sin(s * 0.16 + i), SURFACE - deep, z], wide * 1.8, light.beam, light.beams * power);
    }
    const on = 1 - smoothstep(600, 2_000, tide.finaleMs), aim = lampAim(bell, tide.depth);
    for (const arm of on > 0 ? ARMS : []) {
      const root = pointOn(bell, arm), way = [aim[0] - root[0], aim[1] - root[1], aim[2] - root[2]] as const, k = CONE_LONG / Math.hypot(...way);
      beams.add(root, 0.12, [root[0] + way[0] * k, root[1] + way[1] * k, root[2] + way[2] * k], 1.55, LAMP, 0.95 * on);
    }
  }
  function lights(tide: Tide, bell: Place, { head, seals, seam }: Sleeper): void {
    const lamp = (of: Place, at: Vec3, size: number, color: Rgb, strength: number) => halos.add(...pointOn(of, at), size, color, strength);
    const soft = 1 - 0.6 * stirredAt(tide.finaleMs);
    lamp(bell, [0, 0, 1.7], 3.0, WARM, 0.30 * soft); lamp(bell, [0, 2.9, 0.75], 1.9, WARM, 0.26 * airLeft(tide));
    lamp(shipAt(tide), SHIP_LAMP, 0.75, WARM, 0.40);
    DIVERS.forEach(({ pose }, k) => lamp(diverAt(k, tide), LANTERN_AT[pose], 0.95, LANTERN, 0.38));
    for (const { at: [x, y, z], light, size } of seals) halos.add(x, y, z + 0.5, 1.5 * size, SEAL, 0.20 * light);
    if (seam && seam[2] > 0) halos.add(seam[0], seam[1], seam[2] + 1.4, 2.4, SEAM, 0.20 + 0.05 * Math.sin(tide.seconds * 2));
    if (head.eye > 0) lamp(head.place, EYE_GLOW, 0.55 * head.place.scale, EYE, 0.30 * head.eye * (1 + 0.2 * breathAt(tide.seconds)));
  }
  return {
    group,
    update(tide: Tide, light: Light, sleeper: Sleeper, isWide: boolean): void {
      const bell = bellAt(tide);
      halos.begin(); drift.begin(); beams.begin();
      plankton(tide, isWide); shafts(tide, light, bell, isWide); lights(tide, bell, sleeper);
      halos.end(); drift.end(); beams.end();
    },
  };
}
