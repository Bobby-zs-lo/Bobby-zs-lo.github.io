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
import { createRider } from '../src/rider/scene/world.ts';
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
const WORLDS = [{ name: 'castle', make: createCastle, zipped: 750_000 }, { name: 'hoard', make: createHoard, zipped: 1_400_000 }, { name: 'larder', make: createLarder, zipped: 1_400_000 }, { name: 'dive', make: createDive, zipped: 1_950_000 }, { name: 'magpie', make: createMagpie, zipped: 1_700_000 }, { name: 'star', make: createStar, zipped: 1_550_000 }, { name: 'duel', make: createDuel, zipped: 1_150_000 }, { name: 'angel', make: createAngel, zipped: 800_000 }, { name: 'rider', make: createRider, zipped: 1_650_000 }];
const WITH_PICTURES = ['dive', 'magpie', 'star', 'duel', 'angel', 'rider'], MINUTES_5 = 300_000;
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

/** What art/glb.py does with `packed`: steps from point to point, low bytes first, and corners as steps back from the newest point. */
function packed(points: readonly (readonly number[])[], ways: readonly (readonly number[])[], corners: readonly number[]): ArrayBuffer {
  const steps = (rows: readonly (readonly number[])[]): readonly number[] => [0, 1, 2].flatMap(k => rows.map((r, i) => r[k]! - (rows[i - 1]?.[k] ?? 0)));
  const words = (all: readonly number[]): readonly number[] => [...all.map(v => v & 255), ...all.map(v => (v >> 8) & 255)];
  let newest = 0; const back = corners.map(c => { const b = newest - c; if (!b) newest++; return b; });
  const parts = [words(steps(points)), steps(ways).map(v => v & 255), points.flatMap(() => [255, 255, 255, 255]), words(back)].map(p => [...p, ...Array.from({ length: -p.length & 3 }, () => 0)]), sizes = [points.length * 6, points.length * 3, points.length * 4, corners.length * 2];
  let at = 0; const views = parts.map((p, i) => { const view = { byteOffset: at, byteLength: sizes[i]! }; at += p.length; return view; });
  const doc = JSON.stringify({ extensionsRequired: ['PIXELTIMER_packed'], nodes: [{ name: 'a', mesh: 0, translation: [0, 0, 0], scale: [32767, 32767, 32767] }], meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1, COLOR_0: 2 }, indices: 3 }] }], accessors: views.map((_, bufferView) => ({ bufferView, componentType: 5121, count: 1 })), bufferViews: views });
  const json = new TextEncoder().encode(doc + ' '.repeat(-doc.length & 3)), file = new Uint8Array(28 + json.length + at), head = new DataView(file.buffer);
  head.setUint32(0, 0x46546c67, true); head.setUint32(12, json.length, true); file.set(json, 20); file.set(parts.flat(), 28 + json.length);
  return file.buffer;
}
test('a packed file gives back every point, way and corner: falling, across the whole range, and far back', () => {
  const MANY = 700, points = [[-32767, 32767, 0], [32767, -32767, -1], [-32767, 300, 255], ...Array.from({ length: MANY }, (_, i) => [(i * 7_919) % 65_535 - 32_767, -i * 40, i % 3 - 1])], ways = points.map((_, i) => [i % 2 ? 127 : -127, (i * 37) % 255 - 127, 0]);
  const corners = [0, 1, 2, ...Array.from({ length: MANY }, (_, i) => [i + 3, i, 0]).flat()], m = readModels(packed(points, ways, corners)).get('a')!;
  points.forEach((p, v) => p.forEach((want, k) => assert.ok(Math.abs(m.position[v * 3 + k]! - want) < 0.01, `point ${v}: ${m.position[v * 3 + k]} is not ${want}`)));
  ways.forEach((w, v) => w.forEach((want, k) => assert.equal(m.normal[v * 4 + k], want)));
  assert.deepEqual([...m.index], corners);
});
