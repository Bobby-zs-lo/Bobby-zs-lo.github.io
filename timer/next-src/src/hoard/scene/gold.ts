// The heap of gold with its gems, the loot on the ship, and the treasures.
import { Color, Group, InstancedMesh, Matrix4, RingGeometry, SphereGeometry, Vector4, type Mesh } from 'three';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, placeMany, toGeometry } from '../../render/models.ts';
import { coinsLeft, GEMS, HEAP_AT, HEAP_SHAPE, heapCoins, heapHeight, lootFor } from '../heap.ts';
import type { Cargo, Flying, Night } from '../night.ts';
import { place } from '../../core/place.ts';
import { TREASURES } from '../story.ts';
import { createCoins } from './coins.ts';
import { glsl, nightMaterial, type Shared } from './materials.ts';
import { toMatrix } from '../../render/place3.ts';

const HEAP_COINS = 2_000, LOOT_COINS = 420, IN_THE_AIR = 40, MOST_SACKS = 20, MOST_BIG = 5;
const GOLD = hex('#ffc53d'), AMBER = hex('#e08a1e'), GEM_COLORS = ['#ff3d6e', '#2fe0a0', '#4aa8ff'].map(hex);

/** Tightly packed coins, painted on the core that fills the gaps between the loose ones. */
const PACKED = /* glsl */`
{
  vec2 grid = vPacked * 4.6; grid.x += 0.5 * mod(floor(grid.y), 2.0);
  vec2 cell = floor(grid);
  float pick = fract(sin(dot(cell, vec2(41.3, 289.1))) * 43758.5453), disc = length(fract(grid) - 0.5);
  diffuseColor.rgb = mix(${glsl(AMBER)}, ${glsl(GOLD)}, 0.35 + 0.4 * pick) * mix(0.34, 0.95, smoothstep(0.52, 0.40, disc)) * (0.8 + 0.3 * pick);
  gloss = 0.72;
}
`;
const HEAP_GROUND = /* glsl */`${HEAP_SHAPE}
vec3 coinAt(vec2 at) {
  vec2 p = at * uHeap.x;
  return vec3(p.x, length(at) > 1.0 ? 0.03 : heapHeight(p) + 0.02, p.y);
}
vec3 coinUp(vec2 at) {
  vec2 p = at * uHeap.x; float e = 0.06, h = heapHeight(p);
  return length(at) > 1.0 ? vec3(0.0, 1.0, 0.0) : normalize(vec3(h - heapHeight(p + vec2(e, 0.0)), e, h - heapHeight(p + vec2(0.0, e))));
}
`;
const LOOT_GROUND = /* glsl */`
uniform vec4 uLoot;    // half length, half width, height, foot
vec3 coinAt(vec2 at) {
  vec2 p = at * 0.98; float r = min(1.0, dot(p, p));
  return vec3(0.2 + p.x * uLoot.x, uLoot.w + uLoot.z * sqrt(1.0 - r), p.y * uLoot.y);
}
vec3 coinUp(vec2 at) { return normalize(vec3(at.x, 0.7, at.y)); }
`;

function createHeap(shared: Shared): Mesh {
  const mesh = put(new RingGeometry(0.0001, 1, 72, 22).rotateX(-Math.PI / 2), nightMaterial(shared, {
    name: 'heap', vertexTop: `varying vec2 vPacked;\n${HEAP_GROUND}`, normal: 'objectNormal = coinUp(position.xz * 0.999);',
    shape: 'vPacked = position.xz * uHeap.x; transformed = vec3(vPacked.x, heapHeight(vPacked) - 0.07, vPacked.y);', fragmentTop: 'varying vec2 vPacked;', color: PACKED,
  }, { vertexColors: false }), { receives: true });
  mesh.frustumCulled = false;
  return mesh;
}

export function createGold(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), hoard = new Group(), loot = new Group(), matrix = new Matrix4();
  const metal = nightMaterial(shared, { name: 'gold' }), cloth = nightMaterial(shared, { name: 'stone' }), shape = (name: string) => toGeometry(models.get(name)!);
  const loose = createCoins(shared, { name: 'heap', coins: heapCoins(HEAP_COINS), ground: HEAP_GROUND });
  const gems = placeMany(shape('gem'), metal, GEMS.length);
  GEMS.forEach((gem, i) => gems.setColorAt(i, new Color().setRGB(...GEM_COLORS[gem.kind]!)));
  hoard.position.set(...HEAP_AT); hoard.add(createHeap(shared), loose.mesh, gems);

  const uLoot = { value: new Vector4(1, 1, 1, 0) }, spread = heapCoins(LOOT_COINS).map(c => ({ ...c, at: [c.at[0] / 1.05, c.at[1] / 1.05] as const, size: 0.21 }));
  const stowed = createCoins(shared, { name: 'loot', coins: spread, ground: LOOT_GROUND, uniforms: { uLoot } });
  const core = put(new SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), nightMaterial(shared, {
    name: 'loot', uniforms: { uLoot }, vertexTop: 'uniform vec4 uLoot; varying vec2 vPacked;', shape: 'vPacked = position.xz * uLoot.xy; transformed = vec3(0.2 + vPacked.x * 0.97, uLoot.w + uLoot.z * 0.94 * position.y, vPacked.y * 0.97);', fragmentTop: 'varying vec2 vPacked;', color: PACKED,
  }, { vertexColors: false }));
  core.frustumCulled = false; loot.add(core, stowed.mesh); loot.matrixAutoUpdate = false;

  const treasures = TREASURES.map(({ kind }) => { const mesh = put(shape(`treasure-${kind}`), metal, { casts: true, receives: true }); mesh.matrixAutoUpdate = false; return mesh; });
  const sacks = placeMany(shape('treasure-sack'), cloth, MOST_SACKS, { casts: true, receives: true }), big = placeMany(shape('big-coin'), metal, MOST_BIG, { casts: true }), flying = placeMany(shape('coin'), metal, IN_THE_AIR);
  group.add(hoard, loot, ...treasures, sacks, big, flying);

  function many(mesh: InstancedMesh, count: number, read: (i: number) => Matrix4): void {
    mesh.count = Math.min(count, mesh.instanceMatrix.count);
    for (let i = 0; i < mesh.count; i++) mesh.setMatrixAt(i, read(i));
    mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = true;
  }
  return {
    group,
    /** `left`: the part of the gold that is on the heap. */
    update(night: Night, left: number, cargo: readonly Cargo[], coins: readonly Flying[]): void {
      const { long, wide, high, foot } = lootFor(night.load), { heap } = night;
      uLoot.value.set(long, wide, high, foot); loose.uShown.value = coinsLeft(left); stowed.uShown.value = night.load > 0.004 ? 0.45 + 0.55 * night.load : 0;
      loot.visible = night.load > 0.004;
      loot.matrix.copy(toMatrix(matrix, night.ship)); loot.matrixWorldNeedsUpdate = true;
      many(gems, GEMS.length, i => {
        const { at, size, turn, gone } = GEMS[i]!, x = at[0] * heap.radius, z = at[1] * heap.radius;
        return toMatrix(matrix, place([x, heapHeight(x, z, heap) + 0.12, z], turn, night.progress >= gone ? 0.0001 : size, 0.4 * Math.sin(turn * 5)));
      });
      cargo.forEach((c, i) => { const mesh = treasures[i]; if (mesh) { toMatrix(mesh.matrix, c.place); mesh.matrixWorldNeedsUpdate = true; } });
      const bags = cargo.filter(c => c.kind === 'sack'), discs = cargo.filter(c => c.kind === 'big-coin');
      many(sacks, bags.length, i => toMatrix(matrix, bags[i]!.place));
      many(big, discs.length, i => toMatrix(matrix, discs[i]!.place));
      many(flying, coins.length, i => toMatrix(matrix, place(coins[i]!.at, coins[i]!.turn * 0.6, coins[i]!.size, coins[i]!.turn, 0.7)));
    },
  };
}
