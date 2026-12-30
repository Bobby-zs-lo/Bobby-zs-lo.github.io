import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { Mesh, PerspectiveCamera, ShaderMaterial, Texture } from 'three';
import { BEATS, FILM_MS } from '../src/hall/film.ts';
import { createHall } from '../src/hall/scene/world.ts';
import { ENTER_MS, type HallView } from '../src/hall/visit.ts';
import { viewFor } from '../src/render/camera.ts';
import { free } from '../src/render/free.ts';
import { readModels } from '../src/render/glb.ts';
import type { Moment } from '../src/render/stage.ts';
import { WORLDS } from '../src/worlds.ts';

const file = readFileSync(new URL('../public/hall.glb', import.meta.url)), bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength) as ArrayBuffer;
const IN_THE_HALL: HallView = { where: 'hall', sinceMs: 0, waitedMs: 0, filmMs: FILM_MS, place: 0, speed: 0, first: 0, enterMs: 0 };
const moment: Moment = { phase: 'ready', progress: 0, durationMs: 300_000, elapsedMs: 0, ambientMs: 5_000, finaleMs: 0, settleMs: 0, stoodAtMs: 0, calm: false };

function setUp() {
  let at = IN_THE_HALL;
  const pictures = { glass: new Texture(), door: new Texture(), doorForm: new Texture() };
  const scenery = createHall(bytes, { visit: () => at, worlds: WORLDS.map(w => w.id), pictures }), camera = new PerspectiveCamera(), shape = 390 / 844;
  const show = (change: Partial<HallView>): void => {
    at = { ...IN_THE_HALL, ...change };
    const view = scenery.look!(moment, viewFor(scenery.views, 390, 844), shape), a = view.azimuth * Math.PI / 180, e = view.elevation * Math.PI / 180;
    camera.position.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(view.distance).add({ x: view.target[0], y: view.target[1], z: view.target[2] });
    camera.lookAt(...view.target);
    scenery.update(moment, { shape, view, camera });
  };
  return { scenery, pictures, show };
}
const VISITS: readonly Partial<HallView>[] = [
  { where: 'door', filmMs: 0, waitedMs: 0 }, { where: 'door', filmMs: 0, waitedMs: 60_000 }, ...[0, ...Object.values(BEATS).flat(), FILM_MS - 1].map(filmMs => ({ where: 'film' as const, filmMs })),
  {}, { place: 3.4, speed: 2 }, { place: -11, first: 5 }, { where: 'entering', enterMs: 400 }, { where: 'entering', enterMs: ENTER_MS },
];

test('the model file is whole, and holds the light that was worked out beforehand', () => {
  const models = readModels(bytes);
  for (const [part, m] of models) {
    const points = m.position.length / 3;
    assert.ok(points > 0 && m.normal.length === points * 4 && m.color.length === points * 4, part);
    assert.ok(m.index.every(i => i < points) && m.position.every(Number.isFinite), part);
    if (m.light) assert.equal(m.light.length, points * 4, part);
  }
  for (const part of ['low', 'post', 'high', 'middle', 'front']) assert.ok(models.get(part)!.light!.some(v => v > 40), `${part} is lit`);
});
test('there is a window for every world, and all pictures are there', () => {
  const models = readModels(bytes);
  for (const { id } of WORLDS) assert.ok(models.has(`${id}-window`), id);
  for (const name of ['hall-glass', 'hall-windows', 'hall-door', 'hall-door-form']) assert.ok(existsSync(new URL(`../public/${name}.webp`, import.meta.url)), name);
});
test('every moment of a visit can be drawn, and nothing new hangs in the scene afterwards', () => {
  const { scenery, show } = setUp(), shapes = (): Set<unknown> => { const all = new Set<unknown>(); scenery.scene.traverse(item => { if (item instanceof Mesh) all.add(item.geometry); }); return all; };
  show({});
  const known = shapes();
  for (const visit of VISITS) { show(visit); for (const shape of shapes()) assert.ok(known.has(shape), JSON.stringify(visit)); }
});
test('everything that comes later is drawn once before, and then the visit is where it was', () => {
  const { scenery, show } = setUp(), seen: string[] = [];
  show({ where: 'door', filmMs: 0 });
  const draw = (): void => { const { target, distance } = scenery.look!(moment, viewFor(scenery.views, 390, 844), 390 / 844); seen.push([...target, distance].map(v => v.toFixed(1)).join()); };
  draw(); scenery.rehearse!(draw); draw();
  assert.equal(new Set(seen).size, 5); assert.equal(seen.at(-1), seen[0]);
  show({}); seen.length = 0; scenery.rehearse!(draw);
  assert.equal(seen.length, 2, 'without the doors there is no film to come');
});
test('before the doors the hall is not drawn, and in the hall the yard is not', () => {
  const { scenery, show } = setUp(), drawn = (): number => { let sum = 0; scenery.scene.traverseVisible(item => { if (item instanceof Mesh) sum += 1; }); return sum; };
  show({ where: 'door', filmMs: 0 }); const outside = drawn();
  show({ where: 'film', filmMs: BEATS.wide }); const between = drawn();
  show({}); const inside = drawn();
  assert.ok(outside < between && inside < between, `${outside} ${between} ${inside}`);
});
test('when somebody leaves, every picture is given back, and can be used again on the next visit', () => {
  const { scenery, pictures } = setUp(), back = new Set<Texture>(), all = new Set<Texture>();
  scenery.scene.traverse(item => { if (item instanceof Mesh && item.material instanceof ShaderMaterial) for (const { value } of Object.values(item.material.uniforms)) if (value instanceof Texture) all.add(value); });
  for (const picture of all) picture.addEventListener('dispose', () => back.add(picture));
  free(scenery.scene);
  assert.equal(back.size, all.size);
  for (const picture of Object.values(pictures)) assert.ok(all.has(picture));
});
test('the hall stays within its share of the download', () => { assert.ok(gzipSync(file).length < 2_750_000, `${gzipSync(file).length} bytes`); });
