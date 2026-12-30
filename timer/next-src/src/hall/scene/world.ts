// The hall of windows with everything in it. Like the worlds it holds no clock of its own:
// it asks the visit where somebody is, and draws exactly that.
import { Color, DirectionalLight, Frustum, Matrix4, Mesh, Scene, Vector3, type PerspectiveCamera, type WebGLRenderer } from 'three';
import { lerp, smoothstep } from '../../core/ease.ts';
import { readModels } from '../../render/glb.ts';
import { createMirror } from '../../render/mirror.ts';
import { toGeometry } from '../../render/models.ts';
import type { Moment, Scenery } from '../../render/stage.ts';
import { createTiles } from '../../render/tiles.ts';
import { asView, menuCamera, openingAt, turnedBy, type Camera } from '../camera.ts';
import { BEATS, candlesAt, doorsAt, FILM_MS, lampAt, VISITOR_X, VISITOR_Z, visitorAt } from '../film.ts';
import { around, BAYS, CROWN, DOOR, DOOR_BAY, GALLERY, GROUND, RADIUS, STEP, windowIn, worldIn } from '../place.ts';
import { ENTER_MS, type HallView } from '../visit.ts';
import { floorMaterial, yardMaterial } from './floor.ts';
import { createGate } from './gate.ts';
import { createLights } from './lights.ts';
import { createShared, type Pictures } from './shared.ts';
import { createBays, stoneMaterial, type Bay } from './stone.ts';
import { createVisitor } from './visitor.ts';
import { createWindows } from './windows.ts';

const CLIP = [0.25, 420] as const;
/** Colour times strength when all is lit. */
const LAMPS = { chandelier: [0.62, 0.40, 0.22], windows: [1.05, 1.00, 1.12], moon: [0.20, 0.30, 0.68], candles: [1.50, 0.78, 0.30] } as const;
const FIRES = { bowls: [2.3, 0.94, 0.25], gate: [2.4, 1.50, 0.62], moon: [0.150, 0.215, 0.46], rose: [0.75, 0.50, 0.62] } as const;
const HAZE = { inside: [0.022, 0.018, 0.070, 0.0080], outside: [0.020, 0.024, 0.075, 0.0055] } as const;
const DARK = 0x04030a, NEAR_CROWN = 3;                         // the inner end of a bay, high up
const LOW_EYES = 3.6;                         // from here the floor mirrors nothing that is above the windows
const STROLL = 1.35;                          // metres that count as walked per metre when the visitor goes round

type Corner = readonly [x: number, y: number, z: number];
/** Around what each part of a bay takes up: to the sides in bays, then how far from the middle, and how high. */
const ROOM = { low: [[-0.55, 0, 0.55], [RADIUS - 3.4, RADIUS + 2.4], [0, GALLERY]], post: [[0.34, 0.5, 0.66], [RADIUS - 3.4, RADIUS + 1.8], [0, 21]], high: [[-0.62, 0, 0.62], [NEAR_CROWN, RADIUS + 3], [GALLERY - 1, CROWN]] } as const;
type Part = keyof typeof ROOM;

/** Which bays can be seen: all corners of the others lie outside of one side of the picture. The floor shows them upside down as well. */
function createLookout() {
  const frustum = new Frustum(), all = new Matrix4(), p = new Vector3();
  const corners = ([sides, reach, heights]: (typeof ROOM)[Part]): readonly (readonly Corner[])[] => Array.from({ length: BAYS }, (_, bay) => sides.flatMap(off => reach.flatMap(r => heights.map((y): Corner => { const [x, z] = around(bay + off, r); return [x, y, z]; }))));
  const rooms = { low: corners(ROOM.low), post: corners(ROOM.post), high: corners(ROOM.high) };
  const outside = (points: readonly Corner[], flip: number): boolean => frustum.planes.some(plane => points.every(([x, y, z]) => plane.distanceToPoint(p.set(x, y * flip, z)) < 0));
  return {
    turnTo(camera: PerspectiveCamera): void { camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(all.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); },
    sees: (part: Part, bay: number): boolean => { const points = rooms[part][bay]!; return !outside(points, 1) || !outside(points, -1); },
  };
}

export interface HallOptions { readonly visit: () => HallView; readonly worlds: readonly string[]; readonly pictures: Pictures }

/** One moment of every part of a visit. */
const REHEARSED: readonly Partial<HallView>[] = [{ where: 'film', filmMs: BEATS.swing + 700 }, { where: 'film', filmMs: BEATS.unseen[0] }, { where: 'hall' }, { where: 'entering', enterMs: ENTER_MS * 0.4 }];

export function createHall(file: ArrayBuffer, { visit: visitNow, worlds, pictures }: HallOptions): Scenery {
  let rehearsed: HallView | null = null;
  const visit = (): HallView => rehearsed ?? visitNow();
  const models = readModels(file), scene = new Scene(), sun = new DirectionalLight(), shape = (name: string) => toGeometry(models.get(name)!);
  const shared = createShared(pictures, createTiles()), inBays = stoneMaterial(shared, 'bays'), inside = stoneMaterial(shared, 'inside'), outside = stoneMaterial(shared, 'outside');
  const low = createBays(shape('low'), inBays), post = createBays(shape('post'), inBays), high = createBays(shape('high'), inBays), middle = new Mesh(shape('middle'), inside), doorWall = new Mesh(shape('door-wall'), inside), front = new Mesh(shape('front'), outside);
  const windows = createWindows(worlds.map(id => shape(`${id}-window`)), shared), lights = createLights(models, shared), visitor = createVisitor(models, shared), gate = createGate([shape('leaf--1'), shape('leaf-1')], shared, pictures);
  let mirrorAt = 0, tooHigh: readonly Mesh[] = [];                                 // the floor shows only what is low, except in the film
  const mirror = createMirror(() => [floor.mesh, yard, lights.dust, lights.rays, gate.flood, ...windows.blooms, ...tooHigh], { height: () => mirrorAt, soft: true });
  const material = floorMaterial(shared, mirror.uniforms), floor = createBays(shape('floor'), material), yard = new Mesh(shape('ground'), yardMaterial(shared, mirror.uniforms));
  // one picture for both: outside it is the yard's, later the floor's
  floor.mesh.onBeforeRender = (renderer, _, camera) => { if (mirrorAt === 0) mirror.draw(renderer as WebGLRenderer, scene, camera); };
  yard.onBeforeRender = (renderer, _, camera) => { if (mirrorAt === GROUND) mirror.draw(renderer as WebGLRenderer, scene, camera); };
  floor.mesh.renderOrder = yard.renderOrder = 1;
  front.frustumCulled = middle.frustumCulled = false;
  scene.background = new Color(DARK);
  scene.add(gate.sky, low.mesh, post.mesh, high.mesh, middle, doorWall, front, floor.mesh, yard, gate.doors, windows.group, visitor.mesh, gate.flood, ...lights.meshes);
  // the mirror's own picture is given back with the floor
  material.addEventListener('dispose', () => mirror.dispose());
  const lookout = createLookout(), out = [front, yard, gate.sky], doorsGone = (view: HallView): boolean => view.where !== 'door' && view.where !== 'film';

  function look(view: HallView, moment: Moment, screen: number): Camera {
    const on = view.place - view.first;
    if (!doorsGone(view)) return openingAt(view.filmMs, view.waitedMs, screen);
    const { eye, to, fov } = menuCamera(screen), t = moment.ambientMs / 1000, breath = moment.calm ? 0 : 1, goes = view.enterMs / ENTER_MS, deep = goes ** 2.2 * 17.5;
    const camera: Camera = { eye: [eye[0] + breath * 0.10 * Math.sin(t * 0.31), eye[1] + breath * 0.05 * Math.sin(t * 0.43 + 1) + 2.3 * smoothstep(0, 1, goes), eye[2] - deep], to: [to[0], to[1] + breath * 0.04 * Math.sin(t * 0.37), to[2] - deep], fov: fov + 9 * smoothstep(0.2, 1, goes) };
    return turnedBy(camera, on);
  }
  function light(view: HallView): number {
    const lit = lampAt(view.filmMs), open = doorsAt(view.filmMs), [chandelier, glass, moon, candles] = shared.uLamps.value, [bowls, gap, night, rose] = shared.uFires.value;
    chandelier!.set(...LAMPS.chandelier).multiplyScalar(lit); glass!.set(...LAMPS.windows); moon!.set(...LAMPS.moon).multiplyScalar(lerp(1.35, 1, lit)); candles!.set(...LAMPS.candles);
    const settled = smoothstep(0.25, 1, open);
    bowls!.set(...FIRES.bowls); gap!.set(...FIRES.gate).multiplyScalar(smoothstep(0.004, 0.12, open) * lerp(1, 0.35, settled)); night!.set(...FIRES.moon); rose!.set(...FIRES.rose);
    shared.uCaught.value = candlesAt(view.filmMs); shared.uSun.value = lit;
    gate.update(open, lit);
    return open;
  }
  function stands(view: HallView, open: number): void {
    const on = view.place - view.first, walker = visitorAt(view.filmMs), front = worldIn(Math.round(view.place), worlds.length), shine = 1;
    if (!doorsGone(view)) { visitor.update({ ...walker, yaw: 0, front, shine, outside: smoothstep(DOOR.z - 2.5, DOOR.z + 0.2, walker.z), gate: open > 0.004 ? 1 : 0 }); return; }
    const [x, z] = around(on + Math.atan2(VISITOR_X, -VISITOR_Z) / STEP, Math.hypot(VISITOR_X, VISITOR_Z)), hurry = Math.min(1, Math.abs(view.speed) * 1.6);
    visitor.update({ x, z, yaw: on * STEP + Math.sign(view.speed) * 0.95 * hurry, far: Math.abs(on) * STEP * -VISITOR_Z * STROLL, walking: hurry, pushing: 0, front, shine, outside: 0, gate: 0 });
  }

  return {
    scene, sun, clip: CLIP, sway: 0,
    rehearse(draw) {
      const now = visitNow();
      for (const part of REHEARSED) if (part.where !== 'film' || !doorsGone(now)) { rehearsed = { ...now, filmMs: FILM_MS, ...part }; draw(); }
      rehearsed = null;
    },
    views: [[1, asView(menuCamera(1))]],
    look: (moment, _, screen) => asView(look(visit(), moment, screen)),
    update(moment, { camera }) {
      const view = visit(), film = !doorsGone(view), on = view.place - view.first, z = camera.position.z, open = light(view), inTheHall = !film || view.filmMs > BEATS.push, under = film && z > DOOR.z - 0.4;
      shared.uTime.value = moment.calm ? 0 : moment.ambientMs / 1000;
      const out_ = film ? smoothstep(DOOR.z - 5, DOOR.z + 5, z) : 0;
      shared.uHaze.value.fromArray(HAZE.inside.map((v, k) => lerp(v, HAZE.outside[k]!, out_)));
      stands(view, open);
      visitor.mesh.visible = view.enterMs < ENTER_MS * 0.55;
      const every = Array.from({ length: BAYS }, (_, bay): Bay => {
        const n = windowIn(bay, on) + view.first, shineOf = (k: number): number => 0.74 + 0.36 * (1 - smoothstep(0, 1, Math.abs(k - view.place)));
        return { bay, tiles: [worldIn(n - 1, worlds.length), worldIn(n, worlds.length), worldIn(n + 1, worlds.length)], shine: [shineOf(n - 1), shineOf(n), shineOf(n + 1)] };
      });
      lookout.turnTo(camera);
      // from outside only the bays opposite the doors can be seen, and never a window where the doors are
      const seen = (part: Part): readonly Bay[] => !inTheHall ? [] : every.filter(({ bay }) => (!film || z < DOOR.z || Math.cos(bay * STEP) > 0.4) && (!film || part !== 'low' || bay !== DOOR_BAY) && lookout.sees(part, bay));
      low.show(seen('low')); post.show(seen('post')); high.show(seen('high')); floor.show(inTheHall ? every : []);
      windows.show(seen('low'), ((Math.round(on) % BAYS) + BAYS) % BAYS, view.speed, view.enterMs, ENTER_MS);
      doorWall.visible = film && inTheHall; middle.visible = inTheHall; gate.doors.visible = film;
      for (const part of out) part.visible = film && z > DOOR.z - 1.5;
      lights.withDoors(film); lights.rays.visible = lights.dust.visible = inTheHall && !under;
      tooHigh = !inTheHall ? [] : camera.position.y < LOW_EYES ? [high.mesh, middle, ...out] : out;
      mirrorAt = film && !inTheHall ? GROUND : 0;
    },
  };
}
