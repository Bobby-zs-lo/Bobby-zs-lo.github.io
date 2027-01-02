// The one renderer on the page, shared by all worlds: screen size, camera,
// shadows and level of detail. A world only says what stands on the stage.
import { PCFShadowMap, PerspectiveCamera, Vector3, WebGLRenderer, type DirectionalLight, type Scene } from 'three';
import type { Phase } from '../app/play.ts';
import { viewFor, type View, type Views } from './camera.ts';
import { free } from './free.ts';
import { LEVELS, type Level } from './quality.ts';

/** One moment. The same moment always gives the same picture. */
export interface Moment {
  readonly phase: Phase;
  readonly progress: number;
  readonly durationMs: number;
  readonly elapsedMs: number;
  /** Time for everything that moves by itself. */
  readonly ambientMs: number;
  readonly finaleMs: number;
  /** Lets things that are in the air come down when the timer is paused. */
  readonly settleMs: number;
  /** What the timer showed when it was last stopped. */
  readonly stoodAtMs: number;
  /** The same moment for what has weight (core/travel.ts). Without it everything rides exactly with the clock. */
  readonly rideMs?: number; readonly strideMs?: number; readonly pace?: number;
  /** Reduced motion. */
  readonly calm: boolean;
}
export interface Frame { readonly shape: number; readonly view: View; readonly camera: PerspectiveCamera }

export interface Scenery {
  readonly scene: Scene;
  readonly views: Views;
  /** The light that throws the shadows. */
  readonly sun: DirectionalLight;
  /** How much the camera moves by itself; 1 is the castle. */
  readonly sway?: number;
  /** Nearest and furthest distance that is drawn, for a world that is not as big as the castle. */
  readonly clip?: readonly [near: number, far: number];
  /** Moves the camera: gets the view of this screen and says how it is seen at this moment. */
  look?(moment: Moment, view: View, shape: number): View;
  update(moment: Moment, frame: Frame): void;
  /** Calls `draw` once for every part that only comes later, so that no picture has to wait for it then. Nobody sees these. */
  rehearse?(draw: () => void): void;
}

export interface Stage {
  show(scenery: Scenery): void;
  /** Takes the present world off the stage and gives its memory back. */
  clear(): void;
  resize(width: number, height: number, screenPixels: number): void;
  setLevel(level: number): void;
  render(moment: Moment): void;
  facts(): { readonly calls: number; readonly triangles: number };
}

const RAD = Math.PI / 180;
const REHEARSAL: Moment = { phase: 'ready', progress: 0, durationMs: 1, elapsedMs: 0, ambientMs: 0, finaleMs: 0, settleMs: 0, stoodAtMs: 0, calm: false };
const CLIP = [8, 220] as const;

function aim(camera: PerspectiveCamera, view: View, seconds: number, sway: number): void {
  const a = (view.azimuth + sway * Math.sin(seconds * 0.11) * 1.1) * RAD, e = (view.elevation + sway * Math.sin(seconds * 0.083 + 1) * 0.45) * RAD;
  const target = new Vector3(...view.target);
  if (camera.fov !== view.fov) { camera.fov = view.fov; camera.updateProjectionMatrix(); }
  camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(view.distance).add(target);
  camera.lookAt(target);
  if (view.roll) camera.rotateZ(view.roll * RAD);
}

export function createStage(canvas: HTMLCanvasElement): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.info.autoReset = false;
  const camera = new PerspectiveCamera(40, 1, ...CLIP);
  let size = { width: 1, height: 1, screenPixels: 1 }, level: Level = LEVELS[0]!, frame = 0;
  let on: { readonly scenery: Scenery; view: View } | null = null;

  function fit(): void {
    renderer.setPixelRatio(Math.min(size.screenPixels, level.pixels));
    renderer.setSize(size.width, size.height, false);
    if (!on) return;
    on.view = viewFor(on.scenery.views, size.width, size.height);
    camera.fov = on.view.fov; camera.aspect = size.width / size.height;
    [camera.near, camera.far] = on.scenery.clip ?? CLIP;
    camera.updateProjectionMatrix();
    const { shadow } = on.scenery.sun;
    if (shadow.mapSize.x === level.shadow) return;
    shadow.mapSize.setScalar(level.shadow);
    shadow.map?.dispose();
    shadow.map = null;
  }

  function render(moment: Moment): void {
    if (!on) return;
    const { scenery } = on, shape = size.width / size.height, view = scenery.look?.(moment, on.view, shape) ?? on.view;
    aim(camera, view, moment.calm ? 0 : moment.ambientMs / 1000, moment.calm ? 0 : scenery.sway ?? 1);
    scenery.update(moment, { shape, view, camera });
    renderer.shadowMap.needsUpdate = frame++ % level.shadowEvery === 0;
    renderer.info.reset();
    renderer.render(scenery.scene, camera);
  }

  return {
    show(scenery) {
      canvas.hidden = false; on = { scenery, view: viewFor(scenery.views, size.width, size.height) }; frame = 0; fit();
      scenery.rehearse?.(() => render(REHEARSAL));
    },
    clear() {
      if (!on) return;
      free(on.scenery.scene);
      on.scenery.sun.shadow.map?.dispose();
      on = null;
      canvas.hidden = true;                                    // or it would go on showing its last picture
    },
    resize(width, height, screenPixels) { size = { width: Math.max(1, width), height: Math.max(1, height), screenPixels }; fit(); },
    setLevel(index) { level = LEVELS[index] ?? level; fit(); },
    render,
    facts: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  };
}
