// What flies away from a cut: sharp splinters of ice, and sparks. All of it
// follows from the time since the cut, nothing is remembered.
import { BufferAttribute, DynamicDrawUsage, Matrix4, OctahedronGeometry, Vector3, type BufferGeometry, type Mesh } from 'three';
import { smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { long3, plus, sub3, turned as turnedWay, unit3, type Way } from '../../core/rig.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix, type Rgb } from '../../render/color.ts';
import { createStreaks } from '../../render/glow.ts';
import { placeMany } from '../../render/models.ts';
import { angelMaterial, type Shared } from './materials.ts';

const WHITE: Rgb = hex('#f4fbff'), ICE: Rgb = hex('#9fd8ff'), GOLD: Rgb = hex('#ffd27a');
export const SPLINTER_MS = 1_600;
const SPLINTERS = 300;

/** A sharp splinter with eight sides, each of its own brightness. */
function splinterShape(): BufferGeometry {
  const g = new OctahedronGeometry(0.5), points = g.getAttribute('position').count, colors = new Uint8Array(points * 4);
  for (let i = 0; i < points; i++) { const lit = 70 + Math.round(185 * randomAt(19, Math.floor(i / 3))); colors.set([lit, lit, lit, FINISH], i * 4); }
  g.setAttribute('color', new BufferAttribute(colors, 4, true)); g.deleteAttribute('uv');
  return g;
}
const FINISH = 200;

export function createSplinters(shared: Shared) {
  const shards = placeMany(splinterShape(), angelMaterial(shared, { name: 'splinter', color: 'diffuseColor.rgb = mix(vec3(0.06, 0.20, 0.52), vec3(0.55, 0.80, 1.0), vColor.g * vColor.g); gloss = 0.66; glow = 0.0; own += diffuseColor.rgb * 0.16 + rimmed() * 1.2;' }), SPLINTERS);
  shards.instanceMatrix.setUsage(DynamicDrawUsage);
  const matrix = new Matrix4(), x = new Vector3(), y = new Vector3(), z = new Vector3();
  let count = 0;
  function shard(at: Vec3, way: Way, long: number, wide: number): void {
    if (count >= SPLINTERS || long < 0.004) return;
    matrix.makeBasis(x.set(...way[0]).multiplyScalar(wide), y.set(...way[1]).multiplyScalar(long), z.set(...way[2]).multiplyScalar(wide)).setPosition(...at);
    shards.setMatrixAt(count++, matrix);
  }
  function fly(at: Vec3, way: Vec3, many: number, far: number, size: number, ms: number, seed: number, from: Vec3): void {
    if (ms < 0 || ms > SPLINTER_MS) return;
    const t = ms / 1_000;
    for (let i = 0; i < many; i++) {
      const r = (k: number): number => randomAt(seed, i * 7 + k), d = unit3(plus([r(0) * 2 - 1, r(1) * 2 - 1, r(2) * 2 - 1], way, 0.8)), p = plus(plus(at, d, far * (0.35 + r(3)) * (1 - Math.exp(-2.6 * t))), [0, 1, 0], far * 0.6 * r(4) * t - 7 * t * t), long = size * (0.4 + r(5)) * (1 - smoothstep(0.65, 1, ms / SPLINTER_MS));
      // what flies close past the eye grows small, or it would fill the picture
      const near = smoothstep(3.5, 8, long3(sub3(p, from)));
      if (p[1] > -0.1) shard(p, turnedWay(r(6) * 6 + t * 7 * (r(0) - 0.5), r(2) * 6 + t * 5 * (r(1) - 0.5), r(4) * 6), long * near, long * near * (0.22 + 0.16 * r(1)));
    }
  }
  return {
    mesh: shards as Mesh, fly,
    begin(): void { count = 0; },
    end(): void { shards.count = count; shards.visible = count > 0; shards.instanceMatrix.needsUpdate = count > 0; },
  };
}

export function createSparks() {
  const streaks = createStreaks(420);
  function fly(at: Vec3, way: Vec3, many: number, far: number, t: number, seed: number): void {
    for (let i = 0; i < many; i++) {
      const r = (k: number): number => randomAt(seed, i * 6 + k), d = unit3(plus([r(0) * 2 - 1, r(1) * 2 - 1, r(2) * 2 - 1], way, 0.45)), life = 0.45 + 0.55 * r(3), u = t / life;
      if (u >= 1 || t < 0.015) continue;
      const go = (v: number): Vec3 => plus(plus(at, d, far * (0.15 + 0.85 * r(4)) * (1 - (1 - v) ** 2.6)), [0, -1, 0], far * 0.4 * v * v), wide = far * (0.0025 + 0.004 * r(5)), tone = mix(WHITE, r(5) > 0.5 ? ICE : GOLD, smoothstep(0, 0.5, u)), neck = go(u - Math.min(u, 0.16) * 0.25);
      streaks.add(go(Math.max(0, u - 0.16)), wide * 0.15, neck, wide, tone, (1 - u) ** 0.7); streaks.add(neck, wide, go(u), wide * 0.2, tone, (1 - u) ** 0.7);
    }
  }
  return { mesh: streaks.mesh, fly, begin: streaks.begin, end: streaks.end };
}
