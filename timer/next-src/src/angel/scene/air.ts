// What hangs in the cold air: glittering ice dust, light around everything that
// shines, the strings of the wings, and feathers that fall once they have opened.
import { Group, Mesh } from 'three';
import { smoothstep } from '../../core/ease.ts';
import type { Vec3 } from '../../core/place.ts';
import { pointOf, turned, type Joint } from '../../core/rig.ts';
import { randomAt } from '../../core/rng.ts';
import { mix, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import { place, toGeometry } from '../../render/models.ts';
import { FEATHERS_MS } from '../finale.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { STANDS } from '../place.ts';
import { stringsAt, type Feather } from '../wings.ts';
import type { Shared } from './materials.ts';
import { createFeathers, featherMaterial } from './mech.ts';

const DUST = 70, FALLING = 34, WARM: Rgb = [1, 0.66, 0.24], SONG: Rgb = [1, 0.82, 0.45], WHITE: Rgb = [1, 1, 1];
const STILL: Joint = { at: [0, 0, 0], way: turned(0), scale: 1 };

/** Large white feathers sail down from where the wings opened. */
function falling(life: Life): readonly Feather[] {
  const t = (life.finaleMs - FEATHERS_MS) / 1_000;
  if (t <= 0) return [];
  return Array.from({ length: FALLING }, (_, k) => {
    const r = (n: number): number => randomAt(61 + n, k), late = r(1) * 1.2, s = Math.max(0, t - late), takes = 9 + 7 * r(2), run = (s % takes) / takes, first = s < takes, out = first ? 1 - Math.exp(-s * 1.8) : 1;
    const a = r(3) * 2 * Math.PI, far = 1.2 + 4.6 * r(4) * out, sail = 0.55 * Math.sin(s * (0.7 + 0.5 * r(5)) + k), at: Vec3 = [STANDS[0] + Math.sin(a) * far * 1.05 + sail, 0.05 + (6 + 5 * r(6)) * (1 - run), STANDS[2] + 1.5 + Math.cos(a) * far * 0.8 + 0.3 * sail];
    const turn = turned(0.5 * Math.sin(s * 0.9 + k) + 1.1, s * 0.35 * (r(7) - 0.5) * 3 + k, 0.9 * Math.cos(s * 0.8 + k)), size = (0.55 + 0.5 * r(8)) * smoothstep(0, 0.25, s) * smoothstep(0, 0.05, 1 - run) * smoothstep(0, 0.02, first ? 1 : run);
    return { root: at, way: turn[1], face: turn[2], long: Math.max(1e-3, size), wide: Math.max(1e-3, size * 0.15), bow: 0.22, layer: 0 };
  });
}
export interface Shines { readonly heart: Vec3; readonly heartPower: number; readonly violin: Vec3; readonly violinPower: number; readonly line: number; readonly linePower: number; readonly jewels: readonly { readonly at: Rgb; readonly lit: number }[]; readonly jewel: Rgb; readonly open: number; readonly chest: Joint; readonly quiet: number }
export function createAir(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), halos = createGlow(24, 'halo'), dust = createGlow(DUST, 'spark'), strings = createStreaks(40), feathers = createFeathers(toGeometry(models.get('feather')!), FALLING), { material } = featherMaterial(shared, feathers.uTrunk), fall: Mesh = place(feathers.geometry, material);
  fall.frustumCulled = false; group.add(halos.mesh, dust.mesh, strings.mesh, fall);
  function glitter({ seconds, finaleMs }: Life, light: Light, quiet: number): void {
    dust.begin();
    for (let k = 0; k < DUST; k++) {
      const r = (n: number): number => randomAt(31 + n, k), rise = (r(1) + seconds * (0.006 + 0.010 * r(2))) % 1, a = r(3) * 2 * Math.PI + seconds * 0.02, far = 1.5 + 6 * r(4), twinkle = 0.55 + 0.45 * Math.sin(seconds * (0.7 + r(5)) + k * 2.1);
      dust.add(STANDS[0] + Math.sin(a) * far, 0.2 + 11 * rise, STANDS[2] + 2 + Math.cos(a) * far * 0.9, 0.020 + 0.030 * r(6), mix(light.glow, finaleMs > 0 ? SONG : WHITE, 0.5), 0.75 * twinkle * smoothstep(0, 0.1, rise) * smoothstep(0, 0.1, 1 - rise) * quiet);
    }
    dust.end();
  }
  return {
    group,
    update(life: Life, light: Light, s: Shines): void {
      halos.begin();
      halos.add(...s.heart, 2.2, WARM, 0.32 * s.heartPower * s.quiet); halos.add(...s.heart, 0.75, SONG, 0.55 * s.heartPower * s.quiet);
      halos.add(...s.violin, 0.60, WARM, 0.42 * s.violinPower);
      if (s.linePower > 0) halos.add(STANDS[0], s.line, STANDS[2], 3.0, SONG, 0.24 * s.linePower);
      for (const { at, lit } of s.jewels) if (lit > 0) halos.add(...at, 0.62, s.jewel, 0.55 * lit * s.quiet);
      halos.end(); glitter(life, light, s.quiet);
      strings.begin();
      for (const { from, to, power } of stringsAt(s.open)) for (const side of [1, -1]) { const a = pointOf(s.chest, [from[0] * side, from[1], from[2]]), b = pointOf(s.chest, [to[0] * side, to[1], to[2]]); strings.add(a, 0.012, b, 0.007, SONG, 0.85 * power); }
      strings.end();
      const down = falling(life); fall.visible = down.length > 0;
      feathers.set(down, STILL);
    },
  };
}
