// The whole scene of The Hour Rider. Every picture belongs to its moment; only how
// far a wave or a leap has come is kept from one picture to the next, so that it
// takes as long to look at whether the timer hurries or not (flow.ts).
import { Group, Scene } from 'three';
import { clamp01, smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { pointOf, type Joint } from '../../core/rig.ts';
import { travelAt } from '../../core/travel.ts';
import type { Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import { createOverlay } from '../../render/overlay.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { riderJoints, type RiderJoints } from '../figure.ts';
import { hurryLeft, mistAt } from '../finale.ts';
import { changeOf, flowAt, frontRadius, lightsOf, stepFlow, type Flow } from '../flow.ts';
import { lifeOf, rushOf, type Life } from '../life.ts';
import { landLeft, lightAt, LIGHTS, mistHues, type Light } from '../light.ts';
import { followed, rootOf, seatAt, type Seat } from '../seat.ts';
import { choosingAt, CLIP, lookAt, RIDER_VIEWS, seenAt } from '../views.ts';
import { STAR } from '../way.ts';
import { createAir } from './air.ts';
import { createGround } from './ground.ts';
import { createHero } from './hero.ts';
import { createLand } from './land.ts';
import { createShared, LAMP, NO_WAVE, tell } from './materials.ts';
import { createMount } from './mount.ts';
import { createRoad, type Standing } from './road.ts';
import { createSky } from './sky.ts';

const SHADOW_REACH = 8, BOUNCE: Rgb = [0.55, 0.50, 0.62], KEY = 1.0, BACK = 1.0;
const SPIRIT: Rgb = [0.55, 0.84, 1];
/** Lines of speed when the timer hurries; and a breath of them at every leap. */
const LINES = 0.16, LEAP_LINES = 0.30;

/** One moment, worked out once for the camera and for the picture. */
interface Now { readonly moment: Moment; readonly life: Life; readonly flow: Flow; readonly seat: Seat; readonly root: Joint; readonly rider: RiderJoints; readonly tip: Vec3 }

/** A new timer, or one that waits for its start, has nothing to do with the last picture. */
const isSameRide = (before: Moment, now: Moment): boolean => now.phase !== 'ready' && now.durationMs === before.durationMs && now.elapsedMs >= before.elapsedMs;

export function createRider(modelFile: ArrayBuffer, { daylight = lightAt }: { /** Can be replaced, so that a check can hold the light still. */ readonly daylight?: (flow: Flow) => Light } = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 1.6, 0], bounce: BOUNCE });
  const sky = createSky(shared), ground = createGround(shared), land = createLand(models, shared), road = createRoad(models, shared), mount = createMount(models, shared), hero = createHero(models, shared), air = createAir(shared), overlay = createOverlay(), figure = new Group();
  figure.add(mount.group, hero.group);
  scene.add(land.group, road.group, figure, ground.group, sky.mesh, air.group, ...overlay.meshes);

  let last: Now | null = null, isRehearsal = false;
  function nowOf(moment: Moment): Now {
    if (last?.moment === moment) return last;
    const life = lifeOf({ ...travelAt(moment.elapsedMs, moment.phase === 'working'), ...moment, started: moment.phase !== 'ready' }), flow = last && isSameRide(last.moment, moment) ? stepFlow(last.flow, life, moment.ambientMs - last.moment.ambientMs) : flowAt(life);
    const seat = seatAt(life, flow), root = rootOf(life, seat.lift), rider = riderJoints(seat.saddle, seat.pose);
    last = { moment, life, flow, seat, root, rider, tip: pointOf(root, rider.tip) };
    return last;
  }
  function lit(light: Light, { life, flow, seat }: Now, gates: readonly Standing[], spirit: number): void {
    lights.update({ ...light, keyStrength: light.keyStrength * KEY, rimStrength: light.rimStrength * BACK });
    shared.uTime.value = life.seconds; shared.uGold.value = 0.5; tell(shared.uSkyTop, light.sky2); tell(shared.uSkyLow, light.sky0); tell(shared.uRim, light.star, 1.0); tell(shared.uHaze, light.haze); shared.uThick.value = light.thick * landLeft(life); shared.uMist.value = mistAt(life.finaleMs); mistHues(flow).forEach((c, k) => shared.uMistHues.value[k]!.set(...c)); tell(shared.uStarHue, light.star);
    const lamp = (k: number, [x, y, z]: Vec3, power: number, c: Rgb): void => { shared.uLampAt.value[k]!.set(x, y, z, power); shared.uLampColor.value[k]!.set(...c); }, { size, lift } = seat;
    lamp(LAMP.star, [STAR[0] * 30, STAR[1] * 30, STAR[2] * 30], 0, light.star);
    lamp(LAMP.hoof, [0, 0.35, 0.3], 0.55 * size, light.edge);
    const near = gates.reduce<Standing | null>((a, g) => !a || Math.abs(g.s) < Math.abs(a.s) ? g : a, null), close = near ? Math.exp(-((near.s / 5) ** 2)) : 0;
    lamp(LAMP.gate, near ? near.at : [0, 0, 0], close * (near?.age ? 4.5 : 3) * size, light.edge);
    lamp(LAMP.leap, [0.8, lift + 1.1 * size, 1.4 * size], spirit * 7 * size, SPIRIT);
  }
  function draw(now: Now, shape: number, eye: Vec3): void {
    const { life, flow, seat, root, rider, tip } = now, light = daylight(flow), change = changeOf(flow), mixed = lightsOf(flow), isStill = change.from === change.to, here = LIGHTS[change.to]!, beyond = isStill ? here : LIGHTS[change.from]!, earth = landLeft(life);
    const spirit = life.calm ? 0 : clamp01(4 * seat.formed * (1 - seat.formed)), wind = life.calm ? 0.8 : smoothstep(0, 0.9, life.finaleMs > 0 ? Math.max(0.55, life.gait) : life.gait);
    shared.uFront.value = isStill ? NO_WAVE : frontRadius(change.front);
    const gates = road.update(life, here, beyond, seat.size);
    lit(light, now, gates, spirit); figure.position.y = seat.lift; figure.rotation.y = Math.atan2(root.way[2][0], root.way[2][2]);
    mount.update(seat, life, wind); hero.update(rider, seat.pose, seat.saddle, wind, life.seconds);
    land.update(life, change);
    ground.update(life, light, change); sky.update(life, mixed, earth, shape);
    air.update(life, light, { change, gates, tip, saddle: pointOf(root, seat.saddle.at), size: seat.size, lift: seat.lift, spirit, bike: seat.mounts.reduce((a, m) => a + (m.mount === 0 ? m.form : 0), 0), eye }, earth);
  }
  return {
    scene, views: RIDER_VIEWS, sun: lights.key, sway: 0, clip: CLIP,
    look(moment, view, shape) {
      const { life, seat, tip } = nowOf(moment);
      return lookAt(view, shape, { size: seat.size, lift: followed(seat.lift), tip, finaleMs: life.finaleMs, rush: rushOf(life), choosing: choosingAt(moment) });
    },
    update(moment, { shape, view, camera }): void {
      const now = nowOf(moment), { life, seat } = now; camera.updateMatrixWorld();
      draw(now, shape, [camera.position.x, camera.position.y, camera.position.z]);
      const [x, y] = seenAt(view, shape, [camera.position.x + STAR[0] * 50, camera.position.y + STAR[1] * 50, camera.position.z + STAR[2] * 50]), rush = life.calm ? 0 : (LINES * rushOf(life) + LEAP_LINES * seat.high) * hurryLeft(life.finaleMs);
      overlay.update([x, y, 0.42], light(now), rush, 0, life.seconds, shape); 
      if (isRehearsal) scene.traverse(part => { part.visible = true; });       // every mount, age and light once, so that none has to be got ready in the middle of a leap
    },
    rehearse(show) {
      isRehearsal = true; show(); isRehearsal = false; last = null;
    },
  };
  function light({ flow }: Now): Rgb { return daylight(flow).edge; }
}
