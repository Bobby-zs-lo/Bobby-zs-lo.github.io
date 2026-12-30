// When the two have met: petals fall, golden sparks rise.
import { DynamicDrawUsage, Group, Matrix4 } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import type { createGlow } from '../../render/glow.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { crownAt, petalsFrom } from '../finale.ts';
import type { Night } from '../night.ts';
import { createSilk, type Shared } from './materials.ts';

const PETALS = 110, SEED = 31, TOP = 14, FOOT = -14, WIDE = 11, WIDER = 24, FACES = 3.2, COMES_MS = 90;
export const SPARKS = 150;
const GOLD = hex('#ffe08a'), WARM = hex('#ff9a3a');

export function createShower(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), petals = placeMany(toGeometry(models.get('petal')!), createSilk(shared), PETALS), matrix = new Matrix4();
  petals.instanceMatrix.setUsage(DynamicDrawUsage); group.add(petals);
  const chance = (i: number, k: number): number => randomAt(SEED, i * 9 + k);
  function fall({ finaleMs, tall }: Night): void {
    let count = 0;
    for (let i = 0; i < PETALS; i++) {
      const since = (finaleMs - petalsFrom - i * COMES_MS) / 1_000;
      if (since < 0) break;
      const pace = 1.1 + 1.1 * chance(i, 0), fallen = since * pace, round = Math.floor(fallen / (TOP - FOOT)), y = TOP - fallen % (TOP - FOOT), sway = since * (0.8 + 0.6 * chance(i, 1)) + i;
      const x = (chance(i + round * 131, 2) * 2 - 1) * (tall ? WIDE : WIDER) + 0.7 * Math.sin(sway), z = Math.abs(x) < FACES ? -1.5 - 2.5 * chance(i, 3) : 2 + 4 * chance(i, 3);
      toMatrix(matrix, { at: [x, y, z], yaw: 0.9 * Math.sin(sway * 1.1), pitch: 0.7 * Math.cos(sway * 0.8), roll: 6.28 * chance(i, 4) + 0.9 * Math.sin(sway * 0.7), scale: 0.20 + 0.24 * chance(i, 5) });
      petals.setMatrixAt(count++, matrix);
    }
    petals.count = count; petals.visible = count > 0; petals.instanceMatrix.needsUpdate = true;
  }
  return {
    group,
    update(night: Night, halos: ReturnType<typeof createGlow>, sparks: ReturnType<typeof createGlow>): void {
      const { finaleMs, tall } = night, crown = crownAt(finaleMs);
      fall(night);
      if (crown <= 0) return;
      halos.add(0, 3.4, -0.6, 8.5, WARM, 0.22 * crown);
      halos.add(0, 3.9, 2.2, 1.7, GOLD, 0.30 * smoothstep(0.1, 0.6, crown));                       // where their hands meet
      for (let i = 0; i < SPARKS; i++) {
        const t = (finaleMs / 1_000 * (0.05 + 0.05 * chance(i, 6)) + chance(i, 7)) % 1, x = (chance(i, 8) * 2 - 1) * (tall ? 7 : 13) + 0.5 * Math.sin(t * 9 + i), y = -8 + 20 * t;
        if (Math.abs(x) > 2.4 || y > 7) sparks.add(x, y, -3 + 7 * chance(i, 5), 0.07 + 0.12 * chance(i, 4) ** 2, GOLD, crown * Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(t * 40 + i)));
      }
    },
  };
}
