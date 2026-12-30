// The whole castle scene. It holds no clock of its own: update(moment) sets up
// the picture that belongs to that moment, and nothing else.
import { DirectionalLight, HemisphereLight, Scene } from 'three';
import { readModels } from '../../render/glb.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { createCrane } from '../crane.ts';
import { smoothstep } from '../ground.ts';
import { lightAt, type Light } from '../light.ts';
import { BUILT_AT, castlePlan, type CastlePlan } from '../plan.ts';
import { BADGER_SCALE, createCrew } from '../people.ts';
import { poseAt } from '../poses.ts';
import { CASTLE_VIEWS } from '../views.ts';
import { createBadgers, type Figure } from './badgers.ts';
import { createFestive } from './festive.ts';
import { createMachinery } from './machinery.ts';
import { createShared, type Shared } from './materials.ts';
import { createShow } from './show.ts';
import { createSky } from './sky.ts';
import { createStones } from './stones.ts';
import { createSurroundings } from './surroundings.ts';

const DRIVER_SCALE = 0.82;
const SUN_AWAY = 40, SHADOW_REACH = 14.5;
const YARD_CLEARED_MS = 700;
/** Sunlight thrown back up by the ground and the walls is warm. */
const BOUNCE = [1.12, 0.8, 0.52] as const;

function createLights(scene: Scene) {
  const sun = new DirectionalLight(), sky = new HemisphereLight();
  sun.castShadow = true;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.035; sun.shadow.radius = 2.2;
  Object.assign(sun.shadow.camera, { left: -SHADOW_REACH, right: SHADOW_REACH, top: SHADOW_REACH, bottom: -SHADOW_REACH, near: 5, far: 75 });
  sun.target.position.set(0.5, 3, 1.5);
  scene.add(sun, sun.target, sky);
  return {
    sun,
    update(light: Light): void {
      sun.color.setRGB(...light.sun); sun.intensity = light.sunStrength;
      sun.position.set(...light.sunFrom).multiplyScalar(SUN_AWAY).add(sun.target.position);
      sky.color.setRGB(...light.ambient);
      sky.groundColor.setRGB(light.ambient[0] * BOUNCE[0], light.ambient[1] * BOUNCE[1], light.ambient[2] * BOUNCE[2]);
      sky.intensity = light.ambientStrength * Math.PI;
    },
  };
}

interface Driver { readonly at: readonly [number, number, number]; readonly turn: number }

/** Everybody on the site, and the driver in the crane while it is there. */
function figuresAt(crewAt: ReturnType<typeof createCrew>, state: Moment, driver: Driver | null): Figure[] {
  const workMs = state.calm ? 0 : state.elapsedMs, idleMs = state.calm ? 0 : state.ambientMs;
  const crew = crewAt(state).map((m, i): Figure => ({
    cloth: m.cloth, at: m.at, turn: m.turn, scale: BADGER_SCALE, pose: poseAt(m.role, idleMs + i * 1_370, workMs + i * 410, m.walked / BADGER_SCALE),
  }));
  if (!driver) return crew;
  const role = state.phase === 'working' && state.progress < BUILT_AT ? 'operate' : 'wave';
  return [...crew, { cloth: 'sun', at: driver.at, turn: driver.turn, scale: DRIVER_SCALE, pose: poseAt(role, state.calm ? 0 : state.ambientMs + 9_000, workMs, 0) }];
}

/** What every material needs to know about this moment. */
function tellMaterials(shared: Shared, state: Moment, building: number, light: Light, seconds: number): void {
  shared.uTime.value = seconds; shared.uNight.value = light.night;
  shared.uProgress.value = building; shared.uDuration.value = state.durationMs;
  shared.uSettle.value = state.settleMs + state.finaleMs; shared.uMotion.value = state.calm ? 0 : 1;
}

export interface WorldOptions {
  readonly plan?: CastlePlan;
  /** Can be replaced, so that a check can hold the light still and see only the building work. */
  readonly daylight?: typeof lightAt;
}

export function createCastle(modelFile: ArrayBuffer, { plan = castlePlan(), daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared();
  const craneAt = createCrane(plan), crewAt = createCrew(plan);
  const scene = new Scene();
  const lights = createLights(scene), sky = createSky(), surroundings = createSurroundings(models, shared), stones = createStones(plan, shared);
  const machinery = createMachinery(models, shared), badgers = createBadgers(models, shared), festive = createFestive(plan, shared), show = createShow(plan, shared);
  scene.add(sky.mesh, surroundings.group, stones.group, machinery.group, badgers.group, festive.group, show.group);

  return {
    scene, views: CASTLE_VIEWS, sun: lights.sun,
    update(state, { shape }) {
      const seconds = state.calm ? 0 : state.ambientMs / 1000;
      const light = daylight(state.progress, state.finaleMs);
      const building = state.phase === 'ready' ? -1 : state.progress;      // nothing is in the air before the start
      tellMaterials(shared, state, building, light, seconds);
      lights.update(light);
      sky.update(light, seconds, shape);
      surroundings.update(seconds, 1 - smoothstep(0, YARD_CLEARED_MS, state.finaleMs));
      stones.update(building, state.durationMs);
      const crane = craneAt(state.calm ? 0 : state.elapsedMs, state.durationMs, state.finaleMs);
      const driver = machinery.update(crane, seconds);
      badgers.update(figuresAt(crewAt, state, crane.gone ? null : driver));
      festive.update(state.progress, state.durationMs, seconds, light.night, state.finaleMs, state.phase === 'finale');
      show.update(state.progress, state.durationMs, state.settleMs, state.finaleMs, shape, state.calm);
    },
  };
}
