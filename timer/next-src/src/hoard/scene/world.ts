// The whole scene of The Hoard. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { Scene, type Mesh } from 'three';
import { clamp01 } from '../../core/ease.ts';
import { hex, mix, type Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import { place, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { goldAfter, wakeAt } from '../finale.ts';
import { sceneAt } from '../gang.ts';
import { lightAt, type Light } from '../light.ts';
import { nightOf, type Night } from '../night.ts';
import { breathAt, goldLeft, panesAt } from '../story.ts';
import { HOARD_VIEWS, isTall } from '../views.ts';
import { createDragon, type Mouth } from './dragon.ts';
import { createEffects } from './effects.ts';
import { createFar } from './far.ts';
import { createGold } from './gold.ts';
import { BRAZIERS, createHall, GLASS, ROSE } from './hall.ts';
import { createShared, LAMP, nightMaterial, type Shared } from './materials.ts';
import { createSky } from './sky.ts';
import { createStreams } from './streams.ts';
import { createThieves } from './thieves.ts';

const SHADOW_REACH = 12.5, LAST_SECONDS_MS = 10_000;
const BLUE = hex('#4fa6ff'), WARM = hex('#ffb566'), FIRE = hex('#ff8a3c'), WINGS = hex('#ffc890');
/** Light from below is thrown back by the gold. */
const BOUNCE: Rgb = [1.35, 0.85, 0.75];

/** The colour of all panes that burn, together. */
function windowLight(panes: number, sun: number): { readonly color: Rgb; readonly strength: number } {
  const lit = GLASS.map((c, i) => ({ c, k: clamp01(panes - i) })), all = lit.reduce((s, { k }) => s + k, 0);
  if (all === 0) return { color: WARM, strength: 0 };
  const sum = lit.reduce<Rgb>((s, { c, k }) => [s[0] + c[0] * k / all, s[1] + c[1] * k / all, s[2] + c[2] * k / all], [0, 0, 0]);
  return { color: mix(sum, WINGS, sun * 0.6), strength: (4 + 1.9 * all) * (1 + 0.6 * sun) };
}
function setLamp(shared: Shared, index: number, at: readonly [number, number, number], strength: number, color: Rgb): void {
  shared.uLampAt.value[index]!.set(...at, strength); shared.uLampColor.value[index]!.set(...color);
}

/** What every material needs to know about this moment. */
function tellMaterials(shared: Shared, night: Night, light: Light): number {
  const s = night.seconds, over = night.finaleMs > 0, panes = over ? 10 : panesAt(night.progress), last = night.started && !over ? clamp01(1 - (night.durationMs - night.elapsedMs) / LAST_SECONDS_MS) : 0;
  const pulse = night.calm ? 0.5 : 0.5 - 0.5 * Math.cos(night.elapsedMs / 1_000 * 2 * Math.PI), breath = night.calm ? 0.5 : breathAt(night.ambientMs);
  shared.uTime.value = s; shared.uPanes.value = panes; shared.uSunrise.value = light.sun; shared.uGold.value = light.gold; shared.uBreath.value = breath;
  shared.uHeap.value.set(night.heap.radius, night.heap.height);
  shared.uEmber.value = over ? 2.4 : 0.9 + 0.35 * breath + (night.progress >= 0.9 ? 0.4 : 0) + last * pulse * 1.3;
  shared.uSkyTop.value.set(...light.skyTop); shared.uSkyLow.value.set(...light.skyLow);
  BRAZIERS.forEach(([x, y, z], k) => setLamp(shared, k === 0 ? LAMP.left : LAMP.right, [x, y + 1, z + 0.2], 3.6 * (1 + 0.10 * Math.sin(s * 11 + k * 3) + 0.06 * Math.sin(s * 17 + k)), BLUE));
  const glass = windowLight(panes, light.sun);
  setLamp(shared, LAMP.window, [0, ROSE.y - 0.5, ROSE.z + 2.6], glass.strength, glass.color);
  setLamp(shared, LAMP.gold, [0, 6.8, 6.5], 15 * light.gold, WARM);
  return breath;
}
function tellFire(shared: Shared, night: Night, { at, aim }: Mouth): void {
  const wake = wakeAt(night.finaleMs), flicker = 1 + 0.08 * Math.sin(night.seconds * 23);
  setLamp(shared, LAMP.fire, [at[0] + aim[0] * 3, at[1] + aim[1] * 3, at[2] + aim[2] * 3 + 1.4], 16 * wake.fire * flicker, FIRE);
  setLamp(shared, LAMP.wings, [-5.7, 9.0, 6.7], 22 * clamp01(wake.rise), WINGS);
}

function createShip(models: ReturnType<typeof readModels>, shared: Shared): Mesh {
  const mesh = place(toGeometry(models.get('ship')!), nightMaterial(shared, {
    name: 'ship', shape: 'transformed.z += sin(uTime * 1.2 + position.y * 0.8) * 0.05 * smoothstep(1.4, 5.0, position.y) * sign(position.z);', color: 'if (glow > 0.5) { own += diffuseColor.rgb * (1.5 + 0.3 * sin(uTime * 2.0)); glow = 0.0; } else glow = 0.06;',
  }));
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  return mesh;
}

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still and see only what the thieves do. */
  readonly daylight?: typeof lightAt;
}

export function createHoard(modelFile: ArrayBuffer, { daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene();
  const lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 4, 0], bounce: BOUNCE }), sky = createSky(), far = createFar(models, shared), hall = createHall(models, shared), gold = createGold(models, shared);
  const dragon = createDragon(models, shared), thieves = createThieves(models, shared), streams = createStreams(models, shared), effects = createEffects(shared), ship = createShip(models, shared);
  scene.add(sky.mesh, far.group, hall.group, gold.group, dragon.group, thieves.group, ...streams.meshes, effects.group, ship);

  return {
    scene, views: HOARD_VIEWS, sun: lights.key, sway: 0.55,
    update(moment: Moment, { shape, view }): void {
      const night = nightOf({ ...moment, started: moment.phase !== 'ready', tall: isTall(shape) });
      const light = daylight(night.progress, night.finaleMs), now = sceneAt(night), breath = tellMaterials(shared, night, light);
      lights.update(light); sky.update(light, night.seconds, shape, view); far.update(light, night.seconds, shape, view); hall.update(night.seconds);
      gold.update(night, night.finaleMs > 0 ? goldAfter(night.finaleMs) : goldLeft(night.progress), now.cargo, now.coins);
      const mouth = dragon.update(night, breath);
      tellFire(shared, night, mouth);
      toMatrix(ship.matrix, night.ship); ship.matrixWorldNeedsUpdate = true;
      thieves.update(now.thieves); streams.update(night); effects.update(night, light, shared.uPanes.value, mouth, now.thieves, now.ropes);
    },
  };
}
