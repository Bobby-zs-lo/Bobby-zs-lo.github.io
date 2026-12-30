// All ten mice, drawn part by part: every part exists once and is placed for
// each mouse. Fur and cloth are painted with shares, so each copy brings its own colours.
import { Group, InstancedBufferAttribute, Matrix4, Vector3, type InstancedMesh, type Material } from 'three';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { bone } from '../../render/joints.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { Figure } from '../family.ts';
import { KIN, type Fur } from '../story.ts';
import { glsl, softMaterial, type Shared } from './materials.ts';

const FURS: Readonly<Record<Fur, readonly [Rgb, Rgb]>> = {
  barley: [hex('#c9803f'), hex('#fff0d8')], honey: [hex('#dba45c'), hex('#fff4e0')], cocoa: [hex('#8d6248'), hex('#f3dcc4')], ash: [hex('#a39a9c'), hex('#f6f0ee')], cream: [hex('#ecd2ac'), hex('#fffaf0')],
};
export const CREAM = hex('#f6e7bf'), PATCH = hex('#ffd877');
const PINK = hex('#f3a79c'), TEAL = hex('#2f9c8a');
/** Coat, belly and cloth of everybody; Barley first. */
const LOOKS = [{ fur: 'barley' as Fur, cloth: TEAL }, ...KIN.map(({ fur, cloth }) => ({ fur, cloth: hex(cloth) }))].map(({ fur, cloth }) => ({ fur: FURS[fur], cloth: [cloth, CREAM] as const }));

const FURRY = ['skull', 'torso', 'upper', 'fore', 'hand', 'foot', 'tail'] as const, CLOTH = ['scarf', 'cap'] as const, PLAIN = ['face', 'eyes-open', 'eyes-happy', 'eyes-shut', 'mouth-smile', 'mouth-open', 'cup'] as const;
type Part = (typeof FURRY)[number] | (typeof CLOTH)[number] | (typeof PLAIN)[number];
const PAIRED: readonly Part[] = ['upper', 'fore', 'hand', 'foot'], NO_SHADOW: readonly Part[] = [...PLAIN, 'hand', 'foot', 'tail'];
const MOST = LOOKS.length;

/** Colours of a copy: red is its first colour, green its second, blue is `third`. */
export function sharesMaterial(shared: Shared, name: string, third: Rgb, more = ''): Material {
  return softMaterial(shared, {
    name, vertexTop: 'attribute vec3 aFirst, aSecond; varying vec3 vFirst, vSecond;', shape: 'vFirst = aFirst; vSecond = aSecond;', fragmentTop: 'varying vec3 vFirst, vSecond;',
    color: `diffuseColor.rgb = vColor.r * vFirst + vColor.g * vSecond + vColor.b * ${glsl(third)};${more}`,
  });
}
export function withShares(mesh: InstancedMesh, most: number): (i: number, first: Rgb, second: Rgb) => void {
  const [first, second] = ['aFirst', 'aSecond'].map(name => {
    const attribute = new InstancedBufferAttribute(new Float32Array(most * 3), 3);
    mesh.geometry.setAttribute(name, attribute);
    return attribute;
  }) as [InstancedBufferAttribute, InstancedBufferAttribute];
  return (i, a, b) => { first.setXYZ(i, ...a); second.setXYZ(i, ...b); first.needsUpdate = second.needsUpdate = true; };
}

const SHOULDER = [0.40, 1.10, 0.06] as const, FOOT = [0.32, 0.09, 0.30] as const, TAIL = [0, 0.30, -0.42] as const, HIGH_HAND = 2.4;
const CAP_UP = 0.38;

type Put = (name: Part, frame: Matrix4, on: Matrix4, who: number) => void;
/** The parts, and a way to put one more copy of a part into the picture. */
function createParts(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), fur = sharesMaterial(shared, 'fur', PINK, ' glow = 0.03;'), cloth = sharesMaterial(shared, 'cloth', PATCH), plain = softMaterial(shared, { name: 'plain' }), out = new Matrix4();
  const build = (name: Part, material: Material) => {
    const most = MOST * (PAIRED.includes(name) ? 2 : 1), mesh = placeMany(toGeometry(models.get(`mouse-${name}`)!), material, most, { casts: !NO_SHADOW.includes(name), receives: true });
    group.add(mesh);
    return { mesh, paint: material === plain ? null : withShares(mesh, most), count: 0 };
  };
  const parts = new Map<Part, ReturnType<typeof build>>([...FURRY.map(n => [n, build(n, fur)] as const), ...CLOTH.map(n => [n, build(n, cloth)] as const), ...PLAIN.map(n => [n, build(n, plain)] as const)]);
  const put: Put = (name, frame, on, who) => {
    const part = parts.get(name)!, look = LOOKS[who]!;
    part.mesh.setMatrixAt(part.count, out.multiplyMatrices(frame, on));
    part.paint?.(part.count, ...(CLOTH.includes(name as 'cap') ? look.cloth : look.fur));
    part.count++;
  };
  return {
    group, put,
    begin(): void { for (const part of parts.values()) part.count = 0; },
    end(): void { for (const { mesh, count } of parts.values()) { mesh.count = count; mesh.visible = count > 0; mesh.instanceMatrix.needsUpdate = true; } },
  };
}

/** Puts one mouse together from its parts. */
function createDrawing(put: Put): (figure: Figure) => void {
  const root = new Matrix4(), body = new Matrix4(), head = new Matrix4(), local = new Matrix4(), size = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3();
  function drawHead({ who, pose, cap }: Figure): void {
    head.multiplyMatrices(body, toMatrix(local, pose.head));
    const full = 1 + (pose.cheeks - 1) * 0.6;
    put('skull', head, local.makeScale(full, 1, full), who);
    local.identity();
    put('face', head, local, who); put(`eyes-${pose.eyes}`, head, local, who); put(`mouth-${pose.mouth}`, head, local, who);
    if (who === 0) put('cup', head, local, who);
    else if (cap > 0.01) put('cap', head, local.makeScale(cap, cap, cap).setPosition(0, CAP_UP, 0), who);
  }
  function drawBody({ who, pose, tummy, sunk }: Figure): void {
    if (sunk > 0.98) return;
    const thin = 1 - sunk;
    put('torso', body, local.makeScale(tummy * thin, 1, tummy * thin), who);
    put('scarf', body, local.makeScale((1 + (tummy - 1) * 0.35) * thin, 1, (1 + (tummy - 1) * 0.7) * thin), who);
    put('tail', body, local.makeRotationY(pose.wag).scale(size.setScalar(thin)).setPosition(...TAIL), who);
    for (const k of [0, 1] as const) {
      const s = k === 0 ? -1 : 1, [x, y, z] = pose.feet[k];
      put('foot', root, local.makeRotationY(s * 0.16).scale(size.setScalar(thin)).setPosition(s * FOOT[0] + x, FOOT[1] + y, FOOT[2] + z), who);
    }
  }
  function drawArms({ who, pose, sunk }: Figure): void {
    for (const k of [0, 1] as const) {
      const s = k === 0 ? -1 : 1;
      a.set(s * SHOULDER[0], SHOULDER[1], SHOULDER[2]); b.set(...pose.hands[k]);
      const high = Math.min(1, Math.max(0, (b.y - 1.9) / (HIGH_HAND - 1.9)));
      c.addVectors(a, b).multiplyScalar(0.5).add(size.set(s * 0.13, -0.10, 0)).lerp(size.set(s * 1.02, 1.86, 0.42), high);
      if (sunk < 0.98) { put('upper', body, bone(local, a, c, { at: a, fits: 1 }), who); put('fore', body, bone(local, c, b, { at: c, fits: 1 }), who); }
      put('hand', body, local.makeTranslation(b.x, b.y, b.z), who);
    }
  }

  return figure => {
    const { pose, place } = figure, wide = 1 / Math.sqrt(pose.tall);
    toMatrix(root, place);
    body.multiplyMatrices(root, local.makeRotationX(pose.lean)).scale(size.set(wide, pose.tall, wide));
    drawBody(figure); drawArms(figure); drawHead(figure);
  };
}

export function createMice(models: ReadonlyMap<string, Model>, shared: Shared) {
  const { group, put, begin, end } = createParts(models, shared), draw = createDrawing(put);
  return { group, update(figures: readonly Figure[]): void { begin(); figures.forEach(draw); end(); } };
}
