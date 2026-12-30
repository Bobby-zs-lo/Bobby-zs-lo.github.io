// Light in the air: halos around everything that burns, the dragon's breath
// and fire, and sparks. All of it follows from the time, nothing is remembered.
import { CylinderGeometry, Group, Matrix4, Vector3 } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix, WHITE, type Rgb } from '../../render/color.ts';
import { createGlow } from '../../render/glow.ts';
import { bone } from '../../render/joints.ts';
import { placeMany } from '../../render/models.ts';
import { wakeAt } from '../finale.ts';
import type { Light } from '../light.ts';
import type { Night, Rope, Thief } from '../night.ts';
import { add3, pointOn, type Vec3 } from '../../core/place.ts';
import { BREATH_MS, breathesOut } from '../story.ts';
import type { Mouth } from './dragon.ts';
import { BRAZIERS, GLASS, ROSE } from './hall.ts';
import { nightMaterial, type Shared } from './materials.ts';
import { eyeGlow } from './thieves.ts';

const PUFFS = 90, PUFF_S = 0.95, FIRE_LONG = 8.2, SPARKS = 46, MOTES = 26, BREATH_SPARKS = 12, MOST_ROPES = 3;
const BLUE = hex('#4fa6ff'), WARM = hex('#ffb566'), EMBER = hex('#ff8a2a'), CYAN = hex('#6fe6ff'), DAWN = hex('#ffc46a');
/** From the mouth outwards: white-hot, yellow, orange, red, and smoke. */
const FIRE: readonly (readonly [at: number, color: Rgb])[] = [[0, hex('#fff6c8')], [0.22, hex('#ffd24a')], [0.5, hex('#ff8a28')], [0.78, hex('#e2383a')], [1, hex('#5a2450')]];

const chance = (seed: number, i: number) => randomAt(seed, i);
function fireColor(t: number): Rgb {
  const k = Math.max(0, FIRE.findLastIndex(([at]) => at <= t)), a = FIRE[k]!, b = FIRE[k + 1] ?? a;
  return a === b ? a[1] : mix(a[1], b[1], (t - a[0]) / (b[0] - a[0]));
}
const off = (seed: number, i: number): Vec3 => [chance(seed, i) * 2 - 1, chance(seed + 1, i) * 2 - 1, chance(seed + 2, i) * 2 - 1];

export function createEffects(shared: Shared) {
  const group = new Group(), halos = createGlow(90, 'halo'), puffs = createGlow(PUFFS, 'flame'), sparks = createGlow(SPARKS + MOTES + BREATH_SPARKS, 'spark');
  const ropes = placeMany(new CylinderGeometry(0.03, 0.03, 1, 6, 1, true).translate(0, 0.5, 0), nightMaterial(shared, { name: 'rope', color: 'diffuseColor.rgb = vec3(0.69, 0.43, 0.14); glow = 0.25;' }, { vertexColors: false }), MOST_ROPES);
  const matrix = new Matrix4(), from = new Vector3(), to = new Vector3();
  puffs.mesh.renderOrder = 18; halos.mesh.renderOrder = 19;
  group.add(halos.mesh, puffs.mesh, sparks.mesh, ropes);

  function lamps(night: Night, light: Light, panes: number): void {
    BRAZIERS.forEach(([x, y, z], k) => halos.add(x, y + 0.8, z + 0.2, 2.1 + 0.12 * Math.sin(night.seconds * 9 + k * 4), BLUE, 0.42));
    for (let i = 0; i < Math.min(10, Math.ceil(panes)); i++) {
      const a = Math.PI / 2 - (i + 0.5) * Math.PI / 5;
      halos.add(Math.cos(a) * 2.9, ROSE.y + Math.sin(a) * 2.9, ROSE.z + 0.4, 2.6, mix(GLASS[i]!, DAWN, light.sun * 0.6), 0.085 * Math.min(1, panes - i) * (1 + light.sun * 0.5));
    }
    halos.add(0, 1.5 + night.heap.height * 0.8, 1.5, 7.5, WARM, 0.10 * light.gold);
    for (const x of [-1.55, 1.65]) { const [hx, hy, hz] = pointOn(night.ship, [x, -1.3, 0]); halos.add(hx, hy, hz, 1.9 * night.ship.scale, CYAN, 0.26 + 0.04 * Math.sin(night.seconds * 2 + x)); }
  }
  function eyes(thieves: readonly Thief[]): void {
    for (const { place, pose, accent } of thieves) {
      const [x, y, z] = pointOn(place, [pose.chest[0] + 0.25 * Math.sin(pose.look), pose.chest[1] + 0.40, pose.chest[2] + 0.26]);
      halos.add(x, y, z, 0.62, eyeGlow(accent), 0.26 * Math.max(0, Math.cos(place.yaw + pose.look)));
    }
  }
  /** A handful of sparks with every breath, more when it stirs. */
  function breath({ at, aim }: Mouth, night: Night): void {
    if (night.calm || night.finaleMs > 0 || !breathesOut(night.ambientMs)) return;
    const n = Math.floor(night.ambientMs / BREATH_MS), count = night.progress >= 0.9 ? BREATH_SPARKS : 6;
    for (let i = 0; i < count; i++) {
      const t = ((night.ambientMs % BREATH_MS) / BREATH_MS - 0.55 - 0.18 * chance(31, n * 16 + i)) / 0.27;
      if (t <= 0 || t >= 1) continue;
      const [x, y, z] = off(33, n * 16 + i), far = 1.9 * t ** 0.7;
      sparks.add(at[0] + aim[0] * far + x * 0.45 * t, at[1] + 1.1 * t * t + 0.25 * y * t, at[2] + aim[2] * far + z * 0.35 * t, 0.13, EMBER, 0.9 * (1 - t) * smoothstep(0, 0.12, t));
    }
  }
  function motes(night: Night): void {
    for (let i = 0; i < MOTES; i++) {
      const [x, , z] = off(51, i), life = 9 + 6 * chance(54, i), t = (night.seconds / life + chance(55, i)) % 1;
      sparks.add(x * 6.5 + 0.5 * Math.sin(night.seconds * 0.5 + i), 0.6 + 7.5 * t, 1.2 + z * 4.5, 0.07 + 0.05 * chance(56, i), WARM, 0.55 * Math.sin(Math.PI * t));
    }
  }
  /** Burning gas: starts fast and narrow, rolls out and turns to smoke. */
  function fire({ at, aim }: Mouth, night: Night): void {
    const { fire: strength, fireS } = wakeAt(night.finaleMs);
    if (strength <= 0) return;
    for (let i = 0; i < PUFFS; i++) {
      const born = fireS - ((fireS / PUFF_S + i / PUFFS) % 1) * PUFF_S, t = (fireS - born) / PUFF_S;
      if (born < 0) continue;
      const [x, y, z] = off(61, i + PUFFS * Math.round(born / PUFF_S * 3)), far = FIRE_LONG * (0.75 + 0.5 * chance(64, i)) * t ** 0.85, wide = 0.08 + 1.25 * t ** 1.2;
      const p = add3(at, [aim[0] * far + x * wide, aim[1] * far + y * wide * 0.8 + (1.4 + 1.6 * chance(65, i)) * t * t, aim[2] * far + z * wide]);
      puffs.add(...p, 0.26 + (0.8 + 1.0 * chance(66, i)) * t ** 0.8, fireColor(t * (0.8 + 0.35 * chance(67, i))), strength * (0.95 - 0.55 * t) * smoothstep(0, 0.05, t) * (1 - smoothstep(0.55, 1, t)));
    }
    for (const [far, size, k] of [[0.4, 1.6, 0.55], [3.0, 4.2, 0.42], [5.6, 5.4, 0.26]] as const) halos.add(at[0] + aim[0] * far, at[1] + aim[1] * far + 0.2, at[2] + aim[2] * far, size, EMBER, k * strength);
    for (let i = 0; i < SPARKS; i++) {
      const t = (fireS * 0.75 + i / SPARKS) % 1, [x, y, z] = off(71, i);
      if (fireS < t / 0.75) continue;
      sparks.add(at[0] + aim[0] * (2 + 5 * t) + x * 2.2 * t, at[1] + aim[1] * 5 * t + 2.6 * t * t + y * 1.4 * t, at[2] + aim[2] * (2 + 5 * t) + z * 1.6 * t, 0.10 + 0.08 * chance(75, i), mix(EMBER, WHITE, 0.2), strength * (1 - t));
    }
  }
  function tie(list: readonly Rope[]): void {
    ropes.count = Math.min(MOST_ROPES, list.length); ropes.visible = ropes.count > 0;
    for (let i = 0; i < ropes.count; i++) ropes.setMatrixAt(i, bone(matrix, from.set(...list[i]![0]), to.set(...list[i]![1]), { at: from, fits: 1 }));
    ropes.instanceMatrix.needsUpdate = true;
  }

  return {
    group,
    update(night: Night, light: Light, panes: number, mouth: Mouth, thieves: readonly Thief[], tied: readonly Rope[]): void {
      halos.begin(); puffs.begin(); sparks.begin();
      lamps(night, light, panes); eyes(thieves); breath(mouth, night); motes(night); tie(tied);
      if (night.finaleMs > 0) fire(mouth, night);
      halos.end(); puffs.end(); sparks.end();
    },
  };
}
