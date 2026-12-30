// The whole scene of the duel. It holds no clock of its own: update(moment) sets
// up the picture that belongs to that moment, and nothing else.
import { Scene } from 'three';
import { lerp, smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import type { Rgb } from '../../render/color.ts';
import { readModels } from '../../render/glb.ts';
import { createLights } from '../../render/lights.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { ALL_SHOTS, directed, type Take } from '../director.ts';
import { swordOf, type Body } from '../fighter.ts';
import { camAt, heroAt, kickAt, strengthIn, darkAt, wardenAt, type Cam, type Shot } from '../film.ts';
import { clearAt, CUT_LINE, CUT_LONG, CUT_WAY, dawnAt, goneAt, lineAt, lineLightAt, openAt, stillOr } from '../finale.ts';
import { dashAt, hurryAt, prepareOne } from '../hurry.ts';
import { hueOf, ICE, lightAt, type Light } from '../light.ts';
import { cross3, long3, plus, scale3, sub3, unit3, type Way } from '../../core/rig.ts';
import { LAST_BREATH } from '../shots/last.ts';
import type { Fight } from '../story.ts';
import { swordsNow } from '../swords.ts';
import { CLIP, viewOf, viewsOf } from '../views.ts';
import { wardenJoints, type WardenPlaces } from '../warden.ts';
import { createAir } from './air.ts';
import { createArena } from './arena.ts';
import { createAura, createBlackSun } from './blaze.ts';
import { createBlades } from './blades.ts';
import { createGiant, WHOLE } from './giant.ts';
import { createHero, MOST_GHOSTS, type Ghost } from './hero.ts';
import { createShared, LAMP, tell, type Shared } from './materials.ts';
import { createOverlay } from '../../render/overlay.ts';
import { createStones } from './stones.ts';
import { createStorm } from './storm.ts';
import { createStrikes, type Strikes } from './strikes.ts';
import { wayOf } from '../../render/shot.ts';
import { createTrail } from '../../render/trail.ts';

const SHADOW_REACH = 20, BOUNCE: Rgb = [0.42, 0.34, 0.60], FRONT: Rgb = [-0.75, 0.60, 0.85], WIND: Vec3 = [0.35, 0.10, 0.55];
/** The surfaces here are lit half around their edges, so the light of the drawing would be too much. */
const KEY = 0.62, FILL = 0.62;
/** A pause stops the fight in the middle of a blow, not at once but like slow motion. */
const SLOWS = 0.12;

/** The black sun: its radius, its colour, and when it begins to show and is whole. */
const SUN = 3.9, SUN_FIRE: Rgb = [1, 0.10, 0.04], SUN_FROM = 0.895, SUN_THERE = 0.94;

export interface WorldOptions {
  /** Can be replaced, so that a check can hold the light still. */
  readonly daylight?: typeof lightAt;
  /** Can be replaced, to look at one shot by itself. */
  readonly direct?: (fight: Fight) => Take;
}
const fightOf = (m: Moment): Fight => ({ ...m, started: m.phase !== 'ready', finaleMs: stillOr(m.finaleMs, m.calm), elapsedMs: m.calm ? m.elapsedMs : m.elapsedMs + m.settleMs * SLOWS });

const KICK = 0.030, BREATH = 0.0035;
/** Blows push the camera; it also breathes a little, as if held by hand. */
function kicked(cam: Cam, shot: Shot, ms: number, seconds: number): Cam {
  const [x, y] = kickAt(shot, ms), far = long3(sub3(cam.aim, cam.eye)), by = (k: number, f: number, s: number): number => (KICK * k + BREATH * Math.sin(seconds * 0.9 * f + s)) * far;
  return { ...cam, aim: [cam.aim[0] + by(x, 1, 0), cam.aim[1] + by(y, 1.13, 2), cam.aim[2]], roll: cam.roll + x * 1.2 };
}
/** Pictures of the fighter follow so long after each other. They glide: pictures that pop up in one place, twelve in a second, would flicker. */
const LATER_MS = 75, FOLLOW = 4, PALE = 0.95;
/** The swords of light are only a shimmer while the fighter is fast. */
const SHIMMER = 0.20;
/** Where the lines of speed run to. It stays there: if it moved, all of them would sweep over the picture. */
const RUSH_TO = [0, 0.12, 0.42] as const;

function ghostsOf(shot: Shot, ms: number, airAt: (ms: number) => Ghost['air'], hue: Rgb): readonly Ghost[] {
  const out: Ghost[] = [], here = heroAt(shot, ms).at;
  for (const m of shot.marks) if (m.kind === 'ghost' && ms >= m.ms && ms <= m.ms + m.lasts) out.push({ body: m.body, strength: 0.95 * (1 - smoothstep(0.35, 1, (ms - m.ms) / m.lasts)), hue: hueOf(m.hue), air: airAt(ms), deep: 0 });
  for (let k = 1; k <= FOLLOW; k++) {
    const at = ms - k * LATER_MS, body = heroAt(shot, at), strength = strengthIn(shot.ghosts, at, 90) * (1 - (k - 0.5) / FOLLOW) * smoothstep(0.5, 2.2, long3(sub3(body.at, here))) * PALE;
    if (strength > 0.02) out.push({ body, strength, hue, air: airAt(at), deep: 1 });
  }
  return out.slice(0, MOST_GHOSTS);
}
function light3(shared: Shared, places: WardenPlaces, tip: Vec3, take: Take, fight: Fight, charge: number, eye: Way): void {
  const lamp = (k: number, at: Vec3, power: number, c: Rgb): void => { shared.uLampAt.value[k]!.set(...at, power); shared.uLampColor.value[k]!.set(...c); };
  lamp(LAMP.blade, [tip[0] + eye[2][0] * 0.3, tip[1], tip[2] + eye[2][2] * 0.3], 0.9 + 1.6 * charge, ICE);
  lamp(LAMP.core, [places.core[0], places.core[1], places.core[2] + 5], 16 + 26 * fight.progress, [1, 0.34, 0.10]);
  const last = take.shot.hits.findLast(h => h.ms <= take.ms), since = last ? (take.ms - last.ms) / 520 : 1, at: Vec3 = last ? typeof last.on === 'string' ? places[last.on] : last.on : [0, 0, 0], great = typeof last?.on === 'string';
  lamp(LAMP.blow, [at[0] + eye[2][0] * (great ? 5 : 1), at[1] + eye[2][1], at[2] + eye[2][2] * (great ? 5 : 1)], last && since < 1 ? (1 - since) ** 2 * last.force * (great ? 60 : 6) : 0, [1, 0.72, 0.40]);
}

/** The plane of the last cut, laid through the eye, so that sky and giant are cut in the same place. */
function cutSeen(eye: Vec3, core: Vec3): { readonly way: Vec3; readonly line: Vec3 } {
  const to = unit3(sub3(core, eye)), way = unit3(cross3(CUT_LINE, scale3(to, -1)));
  return { way, line: unit3(cross3(scale3(to, -1), way)) };
}
function lastLine(strikes: Strikes, core: Vec3, ms: number): void {
  const light = lineLightAt(ms), age = 0.16 * lineAt(ms) + 0.5 * smoothstep(1_200, 8_000, ms), at = plus(core, [0, 0, 1], 9), x = scale3(CUT_LINE, CUT_LONG);
  strikes.decals.add({ ink: 'slash', at, x, y: scale3(CUT_WAY, 2.8), color: ICE, power: 0.8 * light, age }); strikes.decals.add({ ink: 'slash', at, x, y: scale3(CUT_WAY, 0.8), color: [1, 1, 1], power: light, age });
}

export function createDuel(modelFile: ArrayBuffer, { daylight = lightAt, direct = directed }: WorldOptions = {}): Scenery {
  const models = readModels(modelFile), shared = createShared(), scene = new Scene(), lights = createLights(scene, { reach: SHADOW_REACH, middle: [0, 3, 6], bounce: BOUNCE, rimFrom: FRONT });
  const storm = createStorm(shared), arena = createArena(models, shared), giant = createGiant(models, shared), hero = createHero(models, shared), stones = createStones(models, shared), strikes = createStrikes(shared, stones), trail = createTrail(), blades = createBlades(models), aura = createAura(shared), blackSun = createBlackSun(shared), air = createAir(), overlay = createOverlay();
  scene.add(storm.mesh, arena.group, giant.group, hero.group, stones.group, strikes.group, trail.mesh, blades.mesh, aura.mesh, blackSun.mesh, air.group, ...overlay.meshes);

  function light2(light: Light, middle: Vec3, seconds: number): void {
    lights.key.target.position.set(middle[0], Math.max(0, middle[1] - 2), middle[2]);
    lights.update({ ...light, keyStrength: light.keyStrength * KEY, rimStrength: light.rimStrength * FILL });
    shared.uTime.value = seconds; shared.uGold.value = 0.5; tell(shared.uSkyTop, light.storm2); tell(shared.uSkyLow, light.storm0); tell(shared.uHaze, light.haze, 0.55); tell(shared.uSign, light.sign);
  }
  return {
    scene, views: viewsOf(ALL_SHOTS[0]!.camera[0]!.to), sun: lights.key, sway: 0, clip: CLIP,
    look(moment, _view, shape) {
      const fight = fightOf(moment), { shot, ms } = direct(fight), cam = camAt(shot, ms);
      return viewOf(moment.calm ? cam : kicked(cam, shot, ms, moment.ambientMs / 1_000), shape);
    },
    update(moment: Moment, { shape, camera }): void {
      const fight = fightOf(moment), take = direct(fight), { shot, ms } = take, { progress, finaleMs, calm } = fight, seconds = calm ? 0 : moment.ambientMs / 1_000, light = daylight(progress, finaleMs), body: Body = heroAt(shot, ms), charge = smoothstep(0, 1, progress), dash = calm ? 0 : dashAt(shot, ms), hurry = calm ? 0 : hurryAt(shot, ms), rush = Math.max(dash, hurry);
      if (moment.phase === 'ready') prepareOne(ALL_SHOTS);
      camera.updateMatrixWorld();
      const eye = wayOf(camera), from: Vec3 = [camera.position.x, camera.position.y, camera.position.z], airAt = (at: number): Ghost['air'] => ({ past: ago => heroAt(shot, at - ago).at, wind: WIND, seconds });
      const warden = wardenAt(shot, ms), { places } = wardenJoints(warden), core = places.core, last = shot === LAST_BREATH;
      light2(light, body.at, seconds); shared.uHurry.value = hurry; shared.uDash.value = dash;
      storm.update(light, camera, seconds, shape, progress, { ...cutSeen(from, core), open: finaleMs > 0 ? openAt(finaleMs) + 0.02 * lineAt(finaleMs) : 0, dawn: dawnAt(finaleMs), clear: clearAt(finaleMs) });
      giant.update(warden, fight, seconds, light.edge, finaleMs > 0 ? { at: core, way: CUT_WAY, open: openAt(finaleMs), gone: goneAt(finaleMs) } : WHOLE);
      const [, tip] = swordOf(body);
      hero.update(body, airAt(ms), ghostsOf(shot, ms, airAt, ICE), light.edge, charge);
      const power = last ? smoothstep(0, 700, ms) : finaleMs > 0 ? 1 - smoothstep(0, 350, finaleMs) : 0;
      arena.update(progress, seconds, { power: 0.9, circle: [body.at[0], 2.6 + 0.12 * Math.sin(seconds * 3), body.at[2], power] });
      aura.show([body.at[0], 0.02, body.at[2] - 0.7], 2.1, 2.7, ICE, power * 0.8);
      const sunPower = smoothstep(SUN_FROM, SUN_THERE, progress) * (1 - smoothstep(1_150, 2_000, finaleMs)), sun: Vec3 = [places.head[0], places.head[1] + 11, places.head[2] + 5], sunSize = SUN * (0.5 + 0.5 * sunPower);
      blackSun.show(sun, sunSize * 2.6, sunSize * 2.6, SUN_FIRE, sunPower);
      light3(shared, places, tip, take, fight, charge, eye);
      trail.update(ago => swordOf(heroAt(shot, ms - ago)), ago => strengthIn(shot.trails, ms - ago, 40), ICE, rush);
      blades.update(swordsNow(shot, ms, fight, seconds, ago => heroAt(shot, ms - ago), to => typeof to === 'string' ? places[to] : to), lerp(1, SHIMMER, Math.max(dash, hurry * 0.75)));
      stones.begin(); strikes.begin(); strikes.update({ shot, ms, places, eye, from, tip, dust: light.haze, rush }); if (finaleMs > 0) lastLine(strikes, core, finaleMs); strikes.end(); stones.end();
      air.update({ fight, light, seconds, eye: from, ahead: [-eye[2][0], -eye[2][1], -eye[2][2]], core, sun, sunSize, sunPower });
      overlay.update(RUSH_TO, light.rift, strengthIn(shot.rush, ms, 110) * 0.55, calm ? 0 : darkAt(shot, ms), seconds, shape);
    },
  };
}
