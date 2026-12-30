// The whole scene of The Magpie Bridge. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { DirectionalLight, Scene } from 'three';
import { createGlow } from '../../render/glow.ts';
import { readModels } from '../../render/glb.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { stillOr } from '../finale.ts';
import { MOST_LAMPS } from '../heaven.ts';
import { lightAt } from '../light.ts';
import { nightOf } from '../night.ts';
import { LOTUS_COUNT } from '../story.ts';
import { choosingAt, isTall, lookAt, MAGPIE_VIEWS } from '../views.ts';
import { createFlock } from './flock.ts';
import { createHeaven } from './heaven.ts';
import { createLovers } from './lovers.ts';
import { createShared, tell } from './materials.ts';
import { createNight } from './night.ts';
import { createPath, PATH_LAMPS } from './path.ts';
import { createShores } from './shores.ts';
import { createShower, SPARKS } from './shower.ts';
import { createWater } from './water.ts';

/** From this shape on the hut and the palace can be seen. */
const BROAD = 0.6;
const OTHER_HALOS = 12;

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still and see only what the others do. */
  readonly daylight?: typeof lightAt;
}
export function createMagpie(modelFile: ArrayBuffer, { daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), sun = new DirectionalLight();        // no shadows here: the silk is lit from within
  const night = createNight(shared), shores = createShores(models, shared), water = createWater(models, shared), path = createPath(models, shared), lovers = createLovers(models, shared), flock = createFlock(models, shared), heaven = createHeaven(models, shared), shower = createShower(models, shared);
  const halos = createGlow(2 * MOST_LAMPS + 2 * LOTUS_COUNT + OTHER_HALOS, 'halo'), sparks = createGlow(PATH_LAMPS + SPARKS, 'spark');
  scene.add(...[night, shores, water, path, lovers, flock, heaven, shower].map(part => part.group), halos.mesh, sparks.mesh);

  return {
    scene, views: MAGPIE_VIEWS, sun, sway: 0.25,
    look: (moment, view, shape) => lookAt(view, shape, moment.progress, stillOr(moment.finaleMs, moment.calm), choosingAt(moment)),
    update(moment: Moment, { shape, view }): void {
      const now = nightOf({ ...moment, started: moment.phase !== 'ready', tall: isTall(shape) }), light = daylight(now.progress, now.finaleMs);
      shared.uTime.value = now.seconds; shared.uGlow.value = light.glow; tell(shared.uMoonlight, light.moonlight); tell(shared.uHaze, light.sky2);
      halos.begin(); sparks.begin();
      night.update(light, now); shores.update(light, now, shape > BROAD, halos); water.update(now, view, shape, halos); path.update(now, sparks);
      lovers.update(now); flock.update(now); heaven.update(now, view, shape, halos); shower.update(now, halos, sparks);
      halos.end(); sparks.end();
    },
  };
}
