// Flags on the roofs, lamps along the walls, and every warm light at night.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, Group, IcosahedronGeometry, Matrix4, Mesh, TubeGeometry, Vector3, type InstancedMesh, type Material } from 'three';
import { smoothstep, VIEW_ANGLE } from '../ground.ts';
import { hex, type Rgb } from '../palette.ts';
import { LAMP_STRINGS, onString, type CastlePlan, type Flag } from '../plan.ts';
import { createGlow } from '../../render/glow.ts';
import { painted } from './machinery.ts';
import { LAMP_COUNT, rgb, toyMaterial, type Shared } from './materials.ts';
import { place, placeMany } from '../../render/models.ts';

const POLE = hex('#b9722f'), ROPE = hex('#5b4a55');
const TORCH = hex('#ffae55'), INDOORS = hex('#ffb25e'), PARTY_LIGHT = hex('#ffc58a');
const FLAG_STEPS = 9;
const FLAG_UNFURL_MS = 900;
/** Lights inside the gate, the keep and the hall, and how strong they are at night. */
const INNER: readonly (readonly [number, number, number])[] = [[0, 1.6, 6], [-0.7, 1.6, 2.6], [2.4, 1.6, 0.4]];
const TORCH_STRENGTH = 1.2, INNER_STRENGTH = 4.6, PARTY_STRENGTH = 15;
const PARTY_AT = [3.5, 4.2, 13.5] as const;

const FLAG_SHAPE = /* glsl */`
{
  float open = clamp(((uProgress - aWhen) * uDuration + uSettle) / ${FLAG_UNFURL_MS}.0, 0.0, 1.0);
  open = open * open * (3.0 - 2.0 * open);
  float t = aCloth.x, wave = uTime * 3.4 * uMotion + aAt.x;
  vec2 along = vec2(${Math.cos(VIEW_ANGLE).toFixed(5)}, ${(-Math.sin(VIEW_ANGLE)).toFixed(5)});
  vec2 across = vec2(${(-Math.sin(VIEW_ANGLE)).toFixed(5)}, ${(-Math.cos(VIEW_ANGLE)).toFixed(5)});
  float bend = sin(t * 6.0 - wave) * 0.13 * t + sin(t * 3.0 - wave * 0.6) * 0.07 * t;
  float y = 0.9 - 0.20 * t - (1.0 - t) * 0.55 * aCloth.y + 0.05 * t * sin(wave * 0.8);
  vec2 flat2 = along * t * 1.15 * open + across * bend * open;
  transformed = aAt + vec3(flat2.x, y * open, flat2.y) * aSize * step(0.001, open);
  vFold = cos(t * 6.0 - wave) * t;
}
`;

function flagGeometry(flags: readonly Flag[]): BufferGeometry {
  const at: number[] = [], when: number[] = [], size: number[] = [], cloth: number[] = [], color: number[] = [], index: number[] = [];
  flags.forEach((f, k) => {
    for (let i = 0; i < FLAG_STEPS; i++) for (const low of [0, 1]) {
      at.push(...f.at); when.push(f.birth); size.push(f.scale); cloth.push(i / (FLAG_STEPS - 1), low); color.push(...f.color, 0);
    }
    const first = k * FLAG_STEPS * 2;
    for (let i = 0; i < FLAG_STEPS - 1; i++) { const v = first + i * 2; index.push(v, v + 1, v + 3, v, v + 3, v + 2); }
  });
  const g = new BufferGeometry();
  const put = (name: string, list: readonly number[], n: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(list), n));
  put('position', at, 3); put('aAt', at, 3); put('aWhen', when, 1); put('aSize', size, 1); put('aCloth', cloth, 2); put('color', color, 4);
  put('normal', at.map((_, i) => [Math.sin(VIEW_ANGLE), 0.3, Math.cos(VIEW_ANGLE)][i % 3]!), 3);
  g.setIndex(index);
  return g;
}

interface Timed { readonly mesh: Mesh; readonly birth: number }

function createPoles(plan: CastlePlan, material: Material): Timed[] {
  return plan.flags.map(f => {
    const height = 0.95 * f.scale + 0.3;
    const mesh = place(painted(new CylinderGeometry(0.03, 0.035, height, 8).translate(0, height / 2 - 0.3, 0), POLE), material, { casts: true });
    mesh.position.set(...f.at);
    return { mesh, birth: f.birth };
  });
}

/** A string appears with the first of its lamps. */
function createRopes(plan: CastlePlan, material: Material): Timed[] {
  return LAMP_STRINGS.map(line => {
    const points = Array.from({ length: 13 }, (_, i) => new Vector3(...onString(line, i / 12))), middle = onString(line, 0.5);
    const near = plan.lamps.filter(l => Math.hypot(l.at[0] - middle[0], l.at[2] - middle[2]) < 2.2);
    return { mesh: place(painted(new TubeGeometry(new CatmullRomCurve3(points), 24, 0.018, 5), ROPE), material), birth: Math.min(...near.map(l => l.birth)) };
  });
}

function createBulbs(plan: CastlePlan, shared: Shared): InstancedMesh {
  const material = toyMaterial(shared, { name: 'bulb', color: '#ifdef USE_INSTANCING_COLOR\n diffuseColor.rgb = vColor.rgb;\n#endif', glow: 'totalEmissiveRadiance += diffuseColor.rgb * 1.1;' }, { vertexColors: false });
  const bulbs = placeMany(new IcosahedronGeometry(0.125, 2), material, plan.lamps.length), matrix = new Matrix4();
  plan.lamps.forEach((l, i) => { bulbs.setMatrixAt(i, matrix.makeTranslation(...l.at)); bulbs.setColorAt(i, rgb(l.color)); });
  bulbs.count = 0;
  return bulbs;
}

export function createFestive(plan: CastlePlan, shared: Shared) {
  const group = new Group();
  const plain = toyMaterial(shared, { name: 'plain' });
  const cloth = toyMaterial(shared, {
    name: 'flag', vertexTop: 'attribute vec3 aAt; attribute float aWhen, aSize; attribute vec2 aCloth; varying float vFold;', shape: FLAG_SHAPE,
    fragmentTop: 'varying float vFold;', color: 'diffuseColor.rgb *= 1.0 + 0.16 * vFold;', glow: 'totalEmissiveRadiance += diffuseColor.rgb * mix(0.10, 0.55, uNight);',
  }, { side: DoubleSide });
  const flags = place(flagGeometry(plan.flags), cloth);
  flags.frustumCulled = false;
  group.add(flags);

  const poles = createPoles(plan, plain), ropes = createRopes(plan, plain), bulbs = createBulbs(plan, shared);
  group.add(...poles.map(p => p.mesh), ...ropes.map(r => r.mesh), bulbs);

  const glow = createGlow(plan.lamps.length + plan.torches.length + INNER.length, 'halo');
  group.add(glow.mesh);
  const torchBirths = plan.torches.map(t => plan.stones.find(s => s.kind === 'flame' && Math.hypot(s.at[0] - t[0], s.at[1] - t[1], s.at[2] - t[2]) < 0.4)?.birth ?? 1);

  function setLamp(i: number, x: number, y: number, z: number, color: Rgb, strength: number): void {
    shared.uLampAt.value[i]!.set(x, y, z, strength);
    shared.uLampColor.value[i]!.set(...color);
  }

  return {
    group,
    update(progress: number, durationMs: number, seconds: number, night: number, finaleMs: number, partyOn: boolean): void {
      flags.visible = progress >= (plan.flags[0]?.birth ?? 1);
      for (const { mesh, birth } of [...poles, ...ropes]) mesh.visible = progress >= birth;
      bulbs.count = plan.lamps.filter(l => l.birth <= progress).length;
      bulbs.visible = bulbs.count > 0;

      glow.begin();
      const flicker = (i: number) => 1 + 0.07 * Math.sin(seconds * 9.1 + i * 2.3) + 0.05 * Math.sin(seconds * 14.7 + i * 4.1);
      plan.torches.forEach(([x, y, z], i) => {
        const lit = smoothstep(0, 1, (progress - torchBirths[i]!) * durationMs / 600);
        const strength = lit * night * flicker(i);
        setLamp(i, x, y + 0.45, z + 0.3, TORCH, strength * TORCH_STRENGTH);
        glow.add(x, y + 0.1, z, 1.3, TORCH, strength * 0.5);
      });
      INNER.forEach(([x, y, z], i) => setLamp(plan.torches.length + i, x, y, z, INDOORS, night * INNER_STRENGTH * smoothstep(0.2, 0.6, progress)));
      setLamp(LAMP_COUNT - 1, ...PARTY_AT, PARTY_LIGHT, partyOn ? PARTY_STRENGTH * smoothstep(0, 2_600, finaleMs) : 0);
      plan.lamps.slice(0, bulbs.count).forEach((l, i) => {
        const fresh = Math.max(0, 1 - ((progress - l.birth) * durationMs + finaleMs) / 500);
        glow.add(l.at[0], l.at[1], l.at[2], 0.44 + fresh * 0.2, l.color, 0.32 + fresh * 0.12 + 0.05 * Math.sin(seconds * 2.2 + i));
      });
      glow.end();
    },
  };
}
