// The path of silk: three long ribbons from each shore, rolled out as the two
// walk, and two strings of small lamps below them. The magpies carry it, so it
// rises and falls with them.
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { mix, hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import type { createGlow } from '../../render/glow.ts';
import { place, toGeometry } from '../../render/models.ts';
import { apart, deck, pathEnd, rollSize, SHORE, SWAY, swayAt } from '../bridge.ts';
import type { Night } from '../night.ts';
import { createSilk, type Shared } from './materials.ts';

interface Ribbon { readonly drop: number; readonly half: number; readonly from: Rgb; readonly to: Rgb; readonly z: number; readonly seed: number }
const RIBBONS: readonly Ribbon[] = [
  { drop: -0.62, half: 0.30, from: hex('#7a3af0'), to: hex('#ff6ad0'), z: 0, seed: 0 },
  { drop: -0.30, half: 0.34, from: hex('#2ab8ff'), to: hex('#b0fff0'), z: 0.25, seed: 1.3 },
  { drop: 0, half: 0.26, from: hex('#ffb43a'), to: hex('#fff4a8'), z: 0.5, seed: 2.6 },
];
const WIRE = hex('#1d0f2e'), COLUMNS = 120, WIRE_HALF = 0.024;
/** position: distance from the middle, height above the path, depth. The side comes from the normal's place in the list. */
function silkGeometry(): BufferGeometry {
  const at: number[] = [], normal: number[] = [], color: number[] = [], side: number[] = [], index: number[] = [];
  const strip = (way: number, rows: readonly (readonly [dy: number, z: number, ny: number, tone: (share: number, d: number) => Rgb])[]): void => {
    const first = at.length / 3, wide = COLUMNS + 1;
    for (const [dy, z, ny, tone] of rows) for (let i = 0; i < wide; i++) {
      const d = SHORE * (1 - i / COLUMNS), c = tone(i / COLUMNS, d);
      at.push(d, dy, z); normal.push(0, ny, Math.sqrt(1 - ny * ny)); color.push(...c, 1); side.push(way);
    }
    for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < COLUMNS; i++) { const a = first + r * wide + i; index.push(a, a + 1, a + wide + 1, a, a + wide + 1, a + wide); }
  };
  for (const way of [-1, 1]) for (const { drop, half, from, to, z, seed } of RIBBONS) {
    const silk = (k: number) => (share: number, d: number): Rgb => { const c = mix(from, to, share), f = (0.80 + 0.30 * Math.sin(d * 1.25 + seed) ** 2) * (1.10 - 0.36 * Math.abs(k)); return [Math.min(1, c[0] * f), Math.min(1, c[1] * f), Math.min(1, c[2] * f)]; };
    strip(way, [-1, -0.5, 0, 0.5, 1].map(k => [drop + half * k, z + 0.10 * (1 - k * k), k * 0.55, silk(k)] as const));
    for (const k of [-1, 1]) strip(way, [-1, 1].map(w => [drop + half * k + w * WIRE_HALF, z + 0.02, 0, () => WIRE] as const));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); geometry.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(color), 4)); geometry.setAttribute('aSide', new BufferAttribute(new Float32Array(side), 1));
  geometry.setIndex(index);
  return geometry;
}
const waves = SWAY.map(([high, long, pace]) => `${high.toFixed(3)} * sin(x * ${long.toFixed(3)} + uTime * ${pace.toFixed(3)})`).join(' + ');
const LAID = /* glsl */`
  float x = aSide * max(position.x, uEnd), lift = uTime == 0.0 ? 0.0 : ${waves};
  p = vec3(x, -0.040 * x * x + lift + position.y + 0.03 * sin(x * 1.9 + position.z * 9.0 + uTime * 1.1), position.z + 0.10 * sin(x * 0.55 + position.z * 5.0));
  n = normalize(vec3(0.080 * x, normal.y, normal.z));
  vLocal = vec3(x, position.y, 0.0);
`;

const STRINGS = [{ drop: 0.95, shift: 0 }, { drop: 1.75, shift: 1 }] as const, GAP = 0.27, LAMP = hex('#ffe9a0'), LAMP_SIZE = 0.155, LAMP_Z = 0.7;
const ROLL = { radius: 0.66, z: 0.95, x: 0.05, y: -0.16 } as const;
export const PATH_LAMPS = 2 * STRINGS.length * Math.ceil(SHORE / GAP);

export function createPath(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), uniforms = { uEnd: { value: SHORE } }, plain = createSilk(shared), silk = new Mesh(silkGeometry(), createSilk(shared, { uniforms, head: 'attribute float aSide; uniform float uEnd;', bend: LAID }));
  silk.frustumCulled = false;
  const shape = toGeometry(models.get('roll')!), rolls = [-1, 1].map(side => { const mesh = place(shape, plain); mesh.scale.x = -side; mesh.frustumCulled = false; return { side, mesh }; });
  group.add(silk, ...rolls.map(({ mesh }) => mesh));
  return {
    group,
    update(night: Night, sparks: ReturnType<typeof createGlow>): void {
      const end = pathEnd(night), size = rollSize(night), { seconds } = night;
      uniforms.uEnd.value = end;
      for (const { side, mesh } of rolls) {
        const x = side * (end - ROLL.x);
        mesh.visible = size > 0.01; mesh.position.set(x, deck(x) + swayAt(x, seconds) + ROLL.y, ROLL.z);
        mesh.scale.set(-side * Math.max(0.01, size), Math.max(0.01, size), 1); mesh.rotation.z = side * apart(night) / ROLL.radius;
      }
      for (const { drop, shift } of STRINGS) for (let d = SHORE - GAP / 2; d > end; d -= GAP) for (const side of [-1, 1]) {
        const x = side * d, high = deck(x) + swayAt(x, seconds) - drop - 0.22 * Math.abs(Math.sin(x * 1.4 + shift)), alive = 0.86 + 0.14 * Math.sin(d * 9 + shift * 2 + seconds * 1.7);
        sparks.add(x, high, LAMP_Z, LAMP_SIZE, LAMP, alive * Math.min(1, (d - end) * 3));
      }
    },
  };
}
