// The whole scene of The Larder. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { Scene } from 'three';
import { clamp01 } from '../../core/ease.ts';
import { hex, mix, type Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { partyAt } from '../cast.ts';
import { eveningOf, type Evening } from '../evening.ts';
import type { Party } from '../family.ts';
import { goldAt, raysAt } from '../finale.ts';
import { houseFor, type House } from '../house.ts';
import { lightAt, type Light } from '../light.ts';
import { mealAt } from '../story.ts';
import { isTall, LARDER_VIEWS } from '../views.ts';
import { createEffects } from './effects.ts';
import { createFeast } from './food.ts';
import { createHouse } from './house.ts';
import { createLeaves } from './leaves.ts';
import { createShared, LAMP, type Shared } from './materials.ts';
import { createMice } from './mice.ts';
import { createSky } from './sky.ts';

const SHADOW_REACH = 13;
/** Light from below is thrown back by the grass and the path. */
const BOUNCE: Rgb = [1.40, 1.08, 0.80];
const WARM = hex('#ffc98a'), DIM = hex('#a79cff'), JAR = hex('#ffc46a'), GOLD = hex('#ffd05a'), FLOOR = hex('#ffb070');
const BOX_WARM = 1.7, BOX_DIM = 0.55, NOW_BRIGHTER = 0.5;

function setLamp(shared: Shared, index: number, at: readonly [number, number, number], strength: number, color: Rgb): void {
  shared.uLampAt.value[index]!.set(...at, strength); shared.uLampColor.value[index]!.set(...color);
}
/** Warm over food, brightest over the box that is being emptied, dim and blue over a sleeper. */
function lightBoxes(shared: Shared, e: Evening, { beds }: Party, lamps: number): void {
  const { box: now } = mealAt(e.elapsedMs, e.durationMs), party = raysAt(e.finaleMs);
  shared.uBox.value.forEach((box, k) => {
    const asleep = clamp01(beds[k]?.quilt ?? 0) * (1 - party * 0.8), strength = lamps * ((BOX_WARM + (k === now && e.finaleMs === 0 ? NOW_BRIGHTER : 0)) * (1 - asleep) + BOX_DIM * asleep);
    box.set(...mix(WARM, DIM, asleep)).multiplyScalar(strength);
  });
}
function tellMaterials(shared: Shared, e: Evening, house: House, party: Party, light: Light): void {
  const [x, y, z] = house.table;
  shared.uTime.value = e.seconds; shared.uAcross.value = e.tall ? 3 : 5; shared.uGold.value = 0.8;
  shared.uSkyTop.value.set(...light.skyTop); shared.uSkyLow.value.set(...light.skyLow);
  lightBoxes(shared, e, party, light.lamps);
  house.jars.forEach(([jx, jy, jz], k) => setLamp(shared, k === 0 ? LAMP.left : LAMP.right, [jx, jy - 0.1, jz + 0.7], 5.5 * light.lamps, JAR));
  setLamp(shared, LAMP.floor, [0, 2.4, 1.4], 3.2 * light.lamps, FLOOR);
  setLamp(shared, LAMP.cheese, [x - 0.4, y + 1.6, z + 2.6], 17 * goldAt(e), GOLD);
}

/** Sideways the sun stands on the right, so the shadows fall the other way. */
function sideOf(light: Light, tall: boolean): Light {
  const [x, y, z] = light.keyFrom;
  return tall ? light : { ...light, keyFrom: [Math.abs(x), y, z] };
}

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still and see only what the mice do. */
  readonly daylight?: typeof lightAt;
}

export function createLarder(modelFile: ArrayBuffer, { daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), glassLight = { value: 1 };
  const lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 5, 0], bounce: BOUNCE }), sky = createSky(models, shared), oak = createHouse(models, shared, glassLight);
  const leaves = createLeaves(models, shared), mice = createMice(models, shared), feast = createFeast(models, shared, glassLight), effects = createEffects(models, shared);
  scene.add(sky.group, oak.group, ...leaves.meshes, mice.group, feast.group, effects.group);

  return {
    scene, views: LARDER_VIEWS, sun: lights.key, sway: 0.5,
    update(moment: Moment, { shape, view }): void {
      const e = eveningOf({ ...moment, started: moment.phase !== 'ready', tall: isTall(shape) }), house = houseFor(e.tall);
      const light = sideOf(daylight(e.progress, e.finaleMs), e.tall), party = partyAt(e, house);
      tellMaterials(shared, e, house, party, light); glassLight.value = Math.min(1, light.ambientStrength * 1.1);
      lights.update(light); sky.update(light, e.seconds, shape, view);
      oak.update(e, house, party); leaves.update(e); mice.update(party.figures); feast.update(e, house, party); effects.update(e, house, light, party);
    },
  };
}
