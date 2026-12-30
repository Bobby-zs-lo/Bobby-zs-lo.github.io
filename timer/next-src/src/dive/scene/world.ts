// The whole scene of The Dive. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { Scene, Vector3, type PerspectiveCamera } from 'three';
import { clamp01 } from '../../core/ease.ts';
import { add3, type Vec3 } from '../../core/place.ts';
import { hex, mix, type Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { diverAt } from '../company.ts';
import { bellAt } from '../craft.ts';
import { cameraRise, stillOr, stirredAt } from '../finale.ts';
import { lightAt, type Light } from '../light.ts';
import { ARCADE_FROM, storeyLight } from '../story.ts';
import { tideOf, type Tide } from '../tide.ts';
import { DIVE_VIEWS, isTall, isWide, lookAt, moonAt, sunAt, type Orb } from '../views.ts';
import { CUT, SURFACE } from '../water.ts';
import { createBubbles } from './bubbles.ts';
import { createCompany } from './company.ts';
import { createCraft } from './craft.ts';
import { createGarden } from './garden.ts';
import { createLeviathan, type Sleeper } from './leviathan.ts';
import { createShared, LAMP, WATER_LOW, type Shared } from './materials.ts';
import { createSea } from './sea.ts';
import { createShimmer, lampAim } from './shimmer.ts';
import { createSky } from './sky.ts';
import { createSpire } from './spire.ts';
import { createSplash } from './splash.ts';

const SHADOW_REACH = 15, WARM = hex('#ffcf86'), LAMP_LIGHT = hex('#ffd9a0'), FACE = hex('#cfe4ff'), FRONT = hex('#9fd4ff'), LANTERN = hex('#a8f0ff'), MOON = hex('#ffeccb');
/** Light from below is thrown back by the sand. */
const BOUNCE: Rgb = [0.42, 0.55, 0.86];
/** The boundary of the open water lies a little over the highest wave, where the top of the sea covers it. */
const OVER_WAVES = 0.45;

const setLamp = (shared: Shared, index: number, at: Vec3, strength: number, color: Rgb): void => { shared.uLampAt.value[index]!.set(...at, strength); shared.uLampColor.value[index]!.set(...color); };

/** Where the edges of the water are in the picture, from -1 to 1. */
function edges(camera: PerspectiveCamera): { readonly low: number; readonly surface: number; readonly over: number; readonly horizon: number } {
  camera.updateMatrixWorld();
  const at = new Vector3(), y = (x: number, high: number, z: number): number => at.set(x, high, z).project(camera).y, { position } = camera;
  return { low: y(0, WATER_LOW, CUT), surface: y(0, SURFACE, CUT), over: y(0, SURFACE + OVER_WAVES, CUT), horizon: y(position.x, position.y, position.z - 10_000) };
}
function tellMaterials(shared: Shared, tide: Tide, light: Light, risen: number): void {
  shared.uTime.value = tide.seconds; shared.uGrowth.value = tide.growth; shared.uNet.value = light.net; shared.uStirred.value = stirredAt(tide.finaleMs); shared.uGold.value = 0.55;
  [light.seaDeep, light.seaLow, light.seaMid, light.seaTop].forEach((c, i) => shared.uSea.value[i]!.set(...c));
  shared.uTintDeep.value.set(...light.tintDeep); shared.uTintMid.value.set(...light.tintMid);
  shared.uSkyTop.value.set(...mix(light.seaTop, light.skyMid, risen)); shared.uSkyLow.value.set(...mix(light.seaMid, light.skyLow, risen));
  shared.uStorey.value.set(storeyLight(0, tide), storeyLight(1, tide), storeyLight(2, tide));
  shared.uArcade.value = clamp01((tide.depth - ARCADE_FROM) * 10);
}
function tellLamps(shared: Shared, tide: Tide, { head }: Sleeper, risen: number): void {
  const bell = bellAt(tide), aim = lampAim(bell, tide.depth), over = tide.finaleMs > 0, stirred = stirredAt(tide.finaleMs), face = tide.progress >= 0.9 ? 34 : 18;
  setLamp(shared, LAMP.window, add3(bell.at, [-0.3, 0.6, 2.7]), 5.5 * (1 - SILHOUETTE.window * stirred), WARM);
  setLamp(shared, LAMP.spot, add3(aim, [0, 1.3, 1.6]), over ? 0 : 9, LAMP_LIGHT);
  setLamp(shared, LAMP.face, over ? add3(head.place.at, [3.5, 1.5, 6.5]) : [3.2, -8.3, 10.5], (face * (1 - risen) + 16 * risen) * (1 - SILHOUETTE.face * stirred), mix(FACE, MOON, risen));
  setLamp(shared, LAMP.front, [0, -3, 15], 70 * (1 - SILHOUETTE.front * stirred), FRONT);
  [LAMP.copper, LAMP.amber].forEach((lamp, k) => setLamp(shared, lamp, add3(diverAt(k, tide).at, [0, 2.0, 1.2]), 1.6, LANTERN));
}
/** How much of each light is taken away while Barcarole swims. */
const SILHOUETTE = { face: 0.95, front: 0.7, window: 0.75, moonlight: 0.65, ambient: 0.45 } as const;
/** Sun or moon for the path of light on the waves: x, half its width, strength. */
function pathOf(light: Light, shape: number, stirred: number): readonly [number, number, number] {
  const sun = clamp01((light.sunUp - light.moon) * 2), moon = clamp01((light.moon - light.sunUp) * 2), [x]: Orb = sun > 0 ? sunAt(shape, light.sunUp) : moonAt(shape, light.moon, light.greatMoon);
  return [x, (0.17 + 0.40 * light.greatMoon) * Math.min(1, 0.55 / shape), Math.max(sun, moon) * (1 - stirred)];
}

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still and see only what the sea does. */
  readonly daylight?: typeof lightAt;
}

export function createDive(modelFile: ArrayBuffer, { daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene();
  const lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, -1.5, 0], bounce: BOUNCE }), sky = createSky(models, shared), sea = createSea(), spire = createSpire(models, shared), garden = createGarden(models, shared);
  const leviathan = createLeviathan(models, shared), craft = createCraft(models, shared), company = createCompany(models, shared), bubbles = createBubbles(), shimmer = createShimmer(), splash = createSplash();
  scene.add(...[sky, sea, spire, garden, leviathan, craft, company, shimmer, bubbles, splash].map(part => part.group));

  return {
    scene, views: DIVE_VIEWS, sun: lights.key, sway: 0.5,
    look: (moment, view, shape) => lookAt(view, shape, cameraRise(stillOr(moment.finaleMs, moment.calm))),
    update(moment: Moment, { shape, view, camera }): void {
      const tide = tideOf({ ...moment, started: moment.phase !== 'ready', tall: isTall(shape) }), wide = isWide(shape), risen = cameraRise(tide.finaleMs), stirred = stirredAt(tide.finaleMs), day = daylight(tide.progress, tide.finaleMs), light = { ...day, keyStrength: day.keyStrength * (1 - SILHOUETTE.moonlight * stirred), ambientStrength: day.ambientStrength * (1 - SILHOUETTE.ambient * stirred) }, edge = edges(camera);
      shared.uWater.value.set(edge.low, edge.surface);
      tellMaterials(shared, tide, light, risen); lights.update(light);
      sky.update(light, tide.seconds, shape, view, { surface: edge.over, horizon: edge.horizon }, risen);
      spire.update(tide, wide); garden.update(wide); craft.update(tide); company.update(tide);
      const sleeper = leviathan.update(tide);
      tellLamps(shared, tide, sleeper, risen); bubbles.update(tide, sleeper); shimmer.update(tide, light, sleeper, wide);
      sea.update(light, tide.seconds, wide, pathOf(light, shape, stirred), splash.update(tide));
    },
  };
}
