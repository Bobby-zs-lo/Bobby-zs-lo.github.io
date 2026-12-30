// The whole scene of The Star Keeper. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { Group, Scene, Vector3, type PerspectiveCamera } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { stillOr } from '../finale.ts';
import { lifeOf, type Life } from '../life.ts';
import { lightAt, type Light } from '../light.ts';
import { grownAt, snowAt } from '../tree.ts';
import { choosingAt, CLIP, isTall, lookAt, ringOn, STAR_VIEWS, TREE_AT, type RingSpot } from '../views.ts';
import { createAir } from './air.ts';
import { createBed } from './bed.ts';
import { readBranches } from './branches.ts';
import { createFar } from './far.ts';
import { createFlames } from './flames.ts';
import { createHeaven, sizeNow, type Sight } from './heaven.ts';
import { createKeeper, type Held } from './keeper.ts';
import { createLeaves } from './leaves.ts';
import { createHiding, createShared, LAMP, tell, type Shared } from './materials.ts';
import { createNight } from './night.ts';
import { createRing } from './ring.ts';
import { createTerrace } from './terrace.ts';
import { createWood } from './tree.ts';

const SHADOW_REACH = 8.5, BOUNCE: Rgb = [0.55, 0.50, 0.62];
/** The cool light from our side, so that what stands against the star stays readable. */
const FRONT: Rgb = [-0.75, 0.75, 0.85];

/** The surfaces here are lit half around their edges, so the light of the drawing would be too much. */
const KEY = 0.78;

/** Where the camera sees the ring and the horizon now. */
function sightOf(camera: PerspectiveCamera, spot: RingSpot, shape: number): Sight {
  camera.updateMatrixWorld();
  const to = (at: Vec3): Vector3 => new Vector3(...at).project(camera), middle = to(spot.at), top = to([spot.at[0], spot.at[1] + spot.radius, spot.at[2]]), way = camera.getWorldDirection(new Vector3());
  return { x: middle.x * shape, y: middle.y, r: Math.hypot((top.x - middle.x) * shape, top.y - middle.y), horizon: new Vector3(camera.position.x + way.x * 1e4, camera.position.y, camera.position.z + way.z * 1e4).project(camera).y };
}
function tellMaterials(shared: Shared, life: Life, light: Light, spot: RingSpot, held: Held): void {
  shared.uTime.value = life.seconds; shared.uSnow.value = snowAt(life); shared.uGold.value = 0.40;
  tell(shared.uSkyTop, light.sky2); tell(shared.uSkyLow, light.sky0); shared.uGlowing.value.set(...light.key).multiplyScalar(light.keyStrength * 0.34);
  const lamp = (index: number, at: Vec3, strength: number, color: Rgb): void => { shared.uLampAt.value[index]!.set(...at, strength); shared.uLampColor.value[index]!.set(...color); };
  lamp(LAMP.star, spot.at, spot.radius ** 2 * (0.35 + 0.55 * sizeNow(life)), light.crownIn);
  lamp(LAMP.held, [held.at[0], held.at[1] + 0.05, held.at[2] + 0.10], 0.55 * held.shine, light.crownIn);
}

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still and see only what star, tree and keeper do. */
  readonly daylight?: typeof lightAt;
}
export function createStar(modelFile: ArrayBuffer, { daylight = lightAt }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 0.6, 0], bounce: BOUNCE, rimFrom: FRONT });
  const heaven = createHeaven(shared), flames = createFlames(shared), night = createNight(shared), hiding = createHiding(), ring = createRing(models, shared, hiding), far = createFar(models, shared, hiding), terrace = createTerrace(models, shared), keeper = createKeeper(models, shared), air = createAir(shared);
  const branches = readBranches(models.get('branches')!), size = { uSize: { value: 1 }, uDepth: { value: 6 } }, wood = createWood(branches, shared, size), leaves = createLeaves(models, branches, shared, size), bed = createBed(models, shared), garden = new Group();
  garden.add(bed.group, wood.mesh, ...leaves.meshes);
  scene.add(heaven.mesh, flames.mesh, night.group, ring.group, far.group, terrace.group, garden, keeper.group, air.group);

  return {
    scene, views: STAR_VIEWS, sun: lights.key, sway: 0.35, clip: CLIP,
    look: (moment, view, shape) => lookAt(view, shape, stillOr(moment.finaleMs, moment.calm), choosingAt(moment)),
    update(moment: Moment, { shape, view, camera }): void {
      const life = lifeOf({ ...moment, started: moment.phase !== 'ready', tall: isTall(shape) }), light = daylight(life.progress, life.finaleMs), spot = ringOn(shape), sight = sightOf(camera, spot, shape), half = Math.tan(view.fov * Math.PI / 360) * shape, treeAt = TREE_AT(shape), grown = grownAt(life);
      lights.update({ ...light, keyStrength: light.keyStrength * KEY });
      heaven.update(life, light, sight, shape); flames.update(life, light, sight, shape); night.update(life, light, sight, shape);
      hiding.uRingSight.value.set(sight.x, sight.y, sight.r); hiding.uRingShape.value = shape; hiding.uStarSize.value = sizeNow(life);
      ring.update(life, spot); far.update(light, life.tall, half); terrace.update(spot.at);
      size.uSize.value = grown.size; size.uDepth.value = grown.depth;
      garden.position.set(...treeAt); wood.update(grown); leaves.update(life, treeAt); bed.update(life);
      const held = keeper.update(life);
      tellMaterials(shared, life, light, spot, held);
      air.update(life, light, spot, held, half, k => ring.gem(k, spot));
    },
  };
}
