import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { Mesh, PerspectiveCamera, Points, ShaderLib, ShaderMaterial, Texture, type Material, type Scene } from 'three';
import { createAngel } from '../src/angel/scene/world.ts';
import { createCastle } from '../src/castle/scene/world.ts';
import { createDive } from '../src/dive/scene/world.ts';
import { createMagpie } from '../src/magpie/scene/world.ts';
import { createHoard } from '../src/hoard/scene/world.ts';
import { createLarder } from '../src/larder/scene/world.ts';
import { createDuel } from '../src/duel/scene/world.ts';
import { createStar } from '../src/star/scene/world.ts';
import { viewFor } from '../src/render/camera.ts';
import { free } from '../src/render/free.ts';
import { readModels } from '../src/render/glb.ts';
import type { Moment } from '../src/render/stage.ts';
import { directed } from '../src/duel/director.ts';
import type { Fight } from '../src/duel/story.ts';

function load(name: string): { file: Buffer; bytes: ArrayBuffer } {
  const file = readFileSync(new URL(`../public/${name}.glb`, import.meta.url));
  return { file, bytes: file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer };
}
const WORLDS = [{ name: 'castle', make: createCastle, zipped: 750_000 }, { name: 'hoard', make: createHoard, zipped: 1_400_000 }, { name: 'larder', make: createLarder, zipped: 1_400_000 }, { name: 'dive', make: createDive, zipped: 1_950_000 }, { name: 'magpie', make: createMagpie, zipped: 1_700_000 }, { name: 'star', make: createStar, zipped: 1_550_000 }, { name: 'duel', make: createDuel, zipped: 1_150_000 }, { name: 'angel', make: createAngel, zipped: 800_000 }];
const WITH_PICTURES = ['dive', 'magpie', 'star', 'duel', 'angel'], MINUTES_5 = 300_000;
const moment = (progress: number, finaleMs = 0): Moment => ({
  phase: finaleMs > 0 ? 'finale' : 'working', progress, durationMs: MINUTES_5, elapsedMs: progress * MINUTES_5, ambientMs: progress * MINUTES_5 + finaleMs, finaleMs, settleMs: 0, stoodAtMs: 0, calm: false,
});

const SHADERS: Readonly<Record<string, { vertexShader: string; fragmentShader: string }>> = { MeshLambertMaterial: ShaderLib.lambert, MeshDepthMaterial: ShaderLib.depth, MeshBasicMaterial: ShaderLib.basic, PointsMaterial: ShaderLib.points };
/** Every picture that a shader of the scene reads: it lets each material put its own shader together, as three.js does. */
function picturesIn(scene: Scene): Set<Texture> {
  const all = new Set<Texture>(), look = (uniforms: object): void => { for (const u of Object.values(uniforms)) if (u.value instanceof Texture) all.add(u.value); };
  scene.traverse(item => {
    if (!(item instanceof Mesh || item instanceof Points)) return;
    for (const material of [item.material, item.customDepthMaterial].flat() as (Material | undefined)[]) {
      if (!material) continue;
      if (material instanceof ShaderMaterial) { look(material.uniforms); continue; }
      const shader = { ...SHADERS[material.type]!, uniforms: {} };
      material.onBeforeCompile(shader as never, null as never);
      look(shader.uniforms);
    }
  });
  return all;
}

for (const { name, make, zipped } of WORLDS) {
  const { file, bytes } = load(name);

  test(`${name}: every triangle points at a real point`, () => {
    for (const [part, m] of readModels(bytes)) {
      const points = m.position.length / 3;
      assert.ok(points > 0 && m.index.length > 0, part);
      assert.equal(m.normal.length, points * 4, part);
      assert.equal(m.color.length, points * 4, part);
      if (m.uv) assert.equal(m.uv.length, points * 2, part);
      assert.ok(m.index.every(i => i < points), part);
      assert.ok(m.position.every(Number.isFinite), part);
    }
  });

  test(`${name}: the file holds every model the scene asks for, from the start to the end of the finale`, () => {
    const scenery = make(bytes), view = viewFor(scenery.views, 390, 844), frame = { shape: 390 / 844, view, camera: new PerspectiveCamera() };
    for (const m of [moment(0), moment(0.37), moment(0.72), moment(0.99), moment(1, 1_500), moment(1, 6_000), moment(1, 30_000)]) scenery.update(m, frame);
    assert.ok(scenery.scene.children.length > 3);
  });

  test(`${name}: every shape hangs in the scene from the start, so that all memory is given back when somebody leaves`, () => {
    const scenery = make(bytes), view = viewFor(scenery.views, 390, 844), frame = { shape: 390 / 844, view, camera: new PerspectiveCamera() };
    const shapes = (): Set<unknown> => { const all = new Set<unknown>(); scenery.scene.traverse(item => { if ('geometry' in item) all.add(item.geometry); }); return all; };
    scenery.update(moment(0), frame);
    const known = shapes();
    for (const m of [moment(0.2), moment(0.4), moment(0.6), moment(0.8), moment(1), moment(1, 4_000), moment(1, 20_000)]) { scenery.update(m, frame); for (const shape of shapes()) assert.ok(known.has(shape), `a new shape after ${m.progress} ${m.finaleMs}`); }
  });

  test(`${name}: every picture is given back when somebody leaves`, () => {
    const scenery = make(bytes), pictures = picturesIn(scenery.scene), back = new Set<Texture>();
    for (const picture of pictures) picture.addEventListener('dispose', () => back.add(picture));
    free(scenery.scene);
    assert.equal(back.size, pictures.size);
    if (WITH_PICTURES.includes(name)) assert.ok(pictures.size > 0, 'the check finds no picture at all');
  });

  test(`${name}: the file stays within its share of the download`, () => {
    assert.ok(gzipSync(file).length < zipped, `${gzipSync(file).length} bytes`);
  });
}

test('positions and second coordinates come back in their own units', () => {
  const castle = readModels(load('castle').bytes), xs = castle.get('island')!.position.filter((_, i) => i % 3 === 0);
  assert.ok(Math.max(...xs) > 9 && Math.max(...xs) < 14);
  const along = Math.max(...castle.get('water')!.uv!);
  assert.ok(along > 50 && along < 52, `the water is ${along} long`);
  const pane = readModels(load('hoard').bytes).get('glass')!.uv!.filter((_, i) => i % 2 === 0);
  assert.ok(pane.every(v => Math.abs(v - Math.round(v)) < 0.01), 'every pane of the window has a whole number');
});

test('duel: a pause ends the blow like slow motion, and with reduced motion it stops at once', () => {
  const seen: Fight[] = [], scenery = createDuel(load('duel').bytes, { direct: fight => { seen.push(fight); return directed(fight); } }), view = viewFor(scenery.views, 390, 844), frame = { shape: 390 / 844, view, camera: new PerspectiveCamera() };
  const paused: Moment = { ...moment(0.5), phase: 'paused', settleMs: 1_000 };
  scenery.update(paused, frame); scenery.update({ ...paused, calm: true }, frame); scenery.update({ ...moment(0), phase: 'ready' }, frame);
  assert.ok(seen[0]!.elapsedMs > 150_000 && seen[0]!.elapsedMs < 150_500, `${seen[0]!.elapsedMs}`);
  assert.equal(seen[1]!.elapsedMs, 150_000);
  assert.deepEqual(seen.map(f => f.started), [true, true, false]);
});

test('something that is not a model file is refused with a clear message', () => {
  assert.throws(() => readModels(new TextEncoder().encode('<!doctype html><html></html>').buffer as ArrayBuffer), /model file/);
});
