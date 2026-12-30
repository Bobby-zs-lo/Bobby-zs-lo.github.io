// The whole scene of The Angel Mech. It holds no clock of its own: update(moment)
// sets up the picture that belongs to that moment, and nothing else.
import { Scene } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { heartAt } from '../../core/pace.ts';
import type { Vec3 } from '../../core/place.ts';
import { long3, sub3, type Way } from '../../core/rig.ts';
import { strengthIn } from '../../core/track.ts';
import type { View } from '../../render/camera.ts';
import { mix, type Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import { createOverlay } from '../../render/overlay.ts';
import { kickAt, wayOf } from '../../render/shot.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { createTrail } from '../../render/trail.ts';
import { arcAt, CUTS, GHOSTS, POSE_MS, RUSH, TRAILS } from '../combo.ts';
import { bodyAt, dimAt, nightAt, stillOr } from '../finale.ts';
import { lifeOf, type Life } from '../life.ts';
import { lightAt, type Light } from '../light.ts';
import { heartOf, swordOf, type Body } from '../mech.ts';
import { STANDS } from '../place.ts';
import { soundAt, VIOLIN_AT } from '../player.ts';
import { JEWELS } from '../story.ts';
import { ANGEL_VIEWS, choosingAt, CLIP, filmAt, lookAt } from '../views.ts';
import { createAir } from './air.ts';
import { createCage } from './cage.ts';
import { createCrystal } from './crystal.ts';
import { createLake } from './lake.ts';
import { createShared, LAMP, tell, type Shared } from './materials.ts';
import { createMech, type Ghost } from './mech.ts';
import { createPlayer } from './player.ts';
import { createRing } from './ring.ts';
import { createSky } from './sky.ts';
import { createSong } from './song.ts';
import { createStrikes } from './strikes.ts';

const SHADOW_REACH = 13, BOUNCE: Rgb = [0.55, 0.62, 0.75], KEY = 1.15, FILL = 0.95;
const SNOW: Rgb = [0.35, 0.48, 0.72];
/** Light of the two swords, and of the pictures that stay behind. */
const BLADE: Rgb = [1, 0.62, 0.20], SPIRIT: Rgb = [0.42, 0.70, 1];
/** The light of a blade as long as this: a crescent at its end that grows thin. */
const ARC = { from: [0.74, 0.985], beyond: 1.05, most: 0.70 } as const;
const LATER_MS = 75, FOLLOW = 4;
const RUSH_TO = [0, 0.05, 0.45] as const;

const KICK = 1.35, BREATH = 0.16;
/** Every cut pushes the picture once; in the film it also breathes a little, as if held by hand. */
function kicked(view: View, ms: number, seconds: number): View {
  if (!filmAt(ms)) return view;
  const [x, y] = kickAt({ hits: CUTS }, ms);
  return { ...view, azimuth: view.azimuth + KICK * x + BREATH * Math.sin(seconds * 0.9), elevation: view.elevation + KICK * y + BREATH * Math.sin(seconds * 1.02 + 2), roll: (view.roll ?? 0) + x * 0.9 };
}
/** They follow it like its own shadow of light. */
function ghostsOf(life: Life, bodyNow: Body): readonly Ghost[] {
  if (life.calm || life.finaleMs <= 0) return [];
  return Array.from({ length: FOLLOW }, (_, i) => i + 1).flatMap((k): Ghost[] => {
    const ms = life.finaleMs - k * LATER_MS, strength = strengthIn(GHOSTS, ms, 90) * (1 - (k - 0.5) / FOLLOW);
    if (strength <= 0) return [];
    const body = bodyAt({ ...life, finaleMs: Math.max(1, ms) });
    return [{ body, hue: SPIRIT, strength: strength * smoothstep(0.5, 2.0, long3(sub3(body.at, bodyNow.at))) * 0.9 }];
  });
}
interface Lamps { readonly heart: Vec3; readonly heartPower: number; readonly line: number; readonly linePower: number; readonly eye: Way }
function lampsOf(shared: Shared, life: Life, { heart, heartPower, line, linePower, eye }: Lamps): void {
  const lamp = (k: number, at: Vec3, power: number, c: Rgb): void => { shared.uLampAt.value[k]!.set(...at, power); shared.uLampColor.value[k]!.set(...c); };
  lamp(LAMP.violin, [VIOLIN_AT[0], VIOLIN_AT[1] + 0.05, VIOLIN_AT[2]], 0.10 * soundAt(life), [1, 0.58, 0.19]);
  lamp(LAMP.heart, [heart[0], heart[1], heart[2] + 0.5], 1.1 * heartPower, [1, 0.66, 0.26]);
  lamp(LAMP.front, [heart[0], heart[1] - 0.6, heart[2] + 2.6], 2.2 * heartPower, [1, 0.70, 0.34]);
  lamp(LAMP.line, [STANDS[0], line + 0.3, STANDS[2] + 1.9], 2.2 * linePower, [1, 0.62, 0.21]);
  const last = CUTS.findLast(c => c.ms <= life.finaleMs), since = last ? (life.finaleMs - last.ms) / 480 : 1, at = heart;
  lamp(LAMP.blow, [at[0] + eye[2][0] * 2.4, at[1] + 1, at[2] + eye[2][2] * 2.4], last && since < 1 ? (1 - since) ** 2 * last.force * 7 : 0, [0.62, 0.84, 1]);
}

export function createAngel(modelFile: ArrayBuffer, { daylight = lightAt }: { /** Can be replaced, so that a check can hold the light still. */ readonly daylight?: typeof lightAt } = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 4, -8], bounce: BOUNCE });
  const sky = createSky(shared), ring = createRing(models, shared), crystal = createCrystal(models, shared), cage = createCage(models, shared), song = createSong(models, shared), mech = createMech(models, shared), player = createPlayer(models, shared), air = createAir(models, shared), strikes = createStrikes(shared), overlay = createOverlay(), trails = { left: createTrail(ARC), right: createTrail(ARC) };
  const hidden = [...overlay.meshes, ...strikes.hidden, ...mech.ghosts], lake = createLake(shared, () => hidden);
  scene.add(sky.mesh, ring.group, ...crystal.meshes, ...cage.meshes, song.group, mech.group, player.mesh, air.group, strikes.group, lake.mesh, trails.left.mesh, trails.right.mesh, ...overlay.meshes);

  function lit(light: Light, life: Life): void {
    lights.update({ ...light, keyStrength: light.keyStrength * KEY, rimStrength: light.rimStrength * FILL });
    shared.uTime.value = life.seconds; shared.uGold.value = 0.6; tell(shared.uSkyTop, light.sky3); tell(shared.uSkyLow, light.sky0); shared.uDim.value = life.calm ? 0 : dimAt(life.finaleMs); shared.uNight.value = life.calm ? 0 : nightAt(life.finaleMs);
  }
  return {
    scene, views: ANGEL_VIEWS, sun: lights.key, sway: 0, clip: CLIP,
    look(moment, view, shape) {
      const ms = stillOr(moment.finaleMs, moment.calm), seen = lookAt(view, shape, ms, choosingAt(moment));
      return moment.calm ? seen : kicked(seen, ms, moment.ambientMs / 1_000);
    },
    update(moment: Moment, { shape, camera }): void {
      const life = lifeOf({ ...moment, started: moment.phase !== 'ready' }), { finaleMs, progress, seconds, calm } = life, light = daylight(progress, finaleMs), body = bodyAt(life), heart = heartOf(body), ms = Math.max(0, finaleMs);
      camera.updateMatrixWorld();
      const eye = wayOf(camera), from: Vec3 = [camera.position.x, camera.position.y, camera.position.z], rush = calm ? 0 : strengthIn(RUSH, ms, 160);
      lit(light, life);
      const { line } = crystal.update(life, light), beat = heartAt(life), working = ms > 0 ? 0 : 1, awake = smoothstep(0.36, 0.44, progress), heartPower = ms > 0 ? 1 : 0.28 + 0.42 * awake + 0.6 * beat;
      shared.uBreak.value = line;
      const linePower = working * smoothstep(0, 0.01, progress) * (1 - 0.6 * smoothstep(0.7, 0.95, progress)), rim = mix(light.glow, light.key, 0.5);
      sky.update(life, light); lake.update(life, light); ring.update(life, light); song.update(life, from); player.update(life); player.mesh.visible = !filmAt(ms); cage.update(ms, light);
      const joints = mech.update(body, seconds, ghostsOf(life, body), rim, { heart: heartPower, song: 0.85 + 0.35 * beat, blade: ms > 0 ? 1 : smoothstep(0.50, 0.56, progress) * 0.9 });
      lampsOf(shared, life, { heart, heartPower, line, linePower, eye });
      const quiet = 1 - 0.85 * shared.uDim.value;
      air.update(life, light, { heart, heartPower, violin: VIOLIN_AT, violinPower: soundAt(life), line, linePower, jewels: Array.from({ length: JEWELS }, (_, k) => ring.jewel(k)), jewel: ring.shine(light), open: body.pose.open[2], chest: joints.trunk, quiet });
      strikes.update({ ms, eye, from, snow: mix(light.mirror, SNOW, 0.5), rush });
      for (const side of ['left', 'right'] as const) trails[side].update(ago => swordOf(bodyAt({ ...life, finaleMs: Math.max(1, ms - ago) }), side), ago => calm || ms - ago <= 0 ? 0 : strengthIn(TRAILS[side], ms - ago, 40) * arcAt(ms - ago), BLADE, rush);
      overlay.update(RUSH_TO, light.glow, ms < POSE_MS ? rush * 0.5 : 0, 0, seconds, shape);
    },
  };
}
