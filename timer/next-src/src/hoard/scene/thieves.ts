// The Magpie Guild in 3D. Every part (hood, glove, boot) is drawn once for all
// thieves together; this file puts each part in the right place.
import { DoubleSide, Group, InstancedBufferAttribute, Matrix4, Vector3, type InstancedMesh, type Material } from 'three';
import { hex, mix, WHITE, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { bone } from '../../render/joints.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { Accent, Thief } from '../night.ts';
import { nightMaterial, type Shared } from './materials.ts';

export const ACCENT: Readonly<Record<Accent, Rgb>> = { crimson: hex('#ff3d5e'), amber: hex('#ffb02e'), violet: hex('#b266ff'), teal: hex('#2fe0c8'), ice: hex('#7fc8ff') };
const PARTS = ['torso', 'tails', 'head', 'eyes', 'cape', 'scarf', 'wing-0', 'wing-1', 'upper', 'fore', 'hand', 'thigh', 'shin', 'foot'] as const;
type Part = (typeof PARTS)[number];
const MOST = 10, PAIRED: readonly Part[] = ['upper', 'fore', 'hand', 'thigh', 'shin', 'foot'];
const NO_SHADOW: readonly Part[] = ['eyes', 'hand', 'foot'];

const TOP = 'attribute vec3 aAccent; varying vec3 vAccent;', PASS = 'vAccent = aAccent;', FRAGMENT = 'varying vec3 vAccent;';
/** Cloth that streams behind: the farther from the body, the more. */
const FLUTTER = `${PASS} { float far = max(0.0, -position.z - 0.10), way = uTime * 5.5 + instanceMatrix[3].x * 3.0;
  transformed.y += sin(way + position.z * 5.0) * 0.16 * far; transformed.x += sin(way * 0.8 + position.z * 4.0 + 1.0) * 0.12 * far; }`;

function clothes(shared: Shared): (part: Part) => Material {
  const dress = (name: string, shape: string, color: string, side = {}) => nightMaterial(shared, { name: `thief-${name}`, vertexTop: TOP, shape, fragmentTop: FRAGMENT, color }, side);
  const cloth = dress('cloth', PASS, 'glow = 0.12;'), open = dress('coat', FLUTTER, 'glow = 0.12;', { side: DoubleSide });
  const special: Partial<Record<Part, Material>> = {
    tails: open, cape: open, 'wing-0': open, 'wing-1': open, scarf: dress('scarf', FLUTTER, 'diffuseColor.rgb = vAccent * vColor.rgb; glow = 0.55; gloss = 0.0;', { side: DoubleSide }),
    eyes: dress('eyes', PASS, 'diffuseColor.rgb = vec3(0.0); own += mix(vAccent, vec3(1.0), 0.45) * 1.6; glow = 0.0;'),
  };
  return part => special[part] ?? cloth;
}

export function createThieves(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), wear = clothes(shared);
  const parts = new Map(PARTS.map(name => {
    const most = MOST * (PAIRED.includes(name) ? 2 : 1), geometry = toGeometry(models.get(`thief-${name}`)!), accent = new InstancedBufferAttribute(new Float32Array(most * 3), 3);
    geometry.setAttribute('aAccent', accent);
    const mesh: InstancedMesh = placeMany(geometry, wear(name), most, { casts: !NO_SHADOW.includes(name), receives: true });
    group.add(mesh);
    return [name, { mesh, accent, count: 0 }];
  }));
  const root = new Matrix4(), local = new Matrix4(), out = new Matrix4(), extra = new Matrix4();
  const hip = new Vector3(), chest = new Vector3(), axis = new Vector3(), a = new Vector3(), b = new Vector3(), c = new Vector3(), bend = new Vector3();

  function put(name: Part, frame: Matrix4, color: Rgb): void {
    const part = parts.get(name)!;
    part.mesh.setMatrixAt(part.count, out.multiplyMatrices(root, frame));
    part.accent.setXYZ(part.count, ...color);
    part.count++;
  }
  function drawBody({ pose }: Thief, color: Rgb): void {
    hip.set(...pose.hip); chest.set(...pose.chest); axis.subVectors(chest, hip).normalize();
    const behind = 0.9 * pose.wings;
    put('torso', bone(local, hip, chest, { at: hip, fits: 0.5 }), color);
    if (pose.wings < 0.5) put('cape', local, color);
    put('tails', local.makeRotationX(behind).setPosition(hip), color);
    put('scarf', local.makeTranslation(chest.x, chest.y - 0.5, chest.z), color);
    a.copy(chest).addScaledVector(axis, 0.33);
    local.makeRotationY(pose.look).multiply(extra.makeRotationX(pose.nod + Math.atan2(axis.z, axis.y) * 0.35)).setPosition(a.x, a.y + 0.03, a.z + 0.02);
    put('head', local, color); put('eyes', local, color);
  }
  function drawArm({ pose }: Thief, k: 0 | 1, color: Rgb): void {
    const s = k === 0 ? -1 : 1, loose = 1 - 0.8 * pose.wings;
    a.copy(chest).addScaledVector(axis, 0.06); a.x += s * 0.20;
    b.set(...pose.hands[k]);
    c.addVectors(a, b).multiplyScalar(0.5).add(bend.set(s * 0.16, -0.13, -0.09).multiplyScalar(loose));
    put('upper', bone(local, a, c, { at: a, fits: 1 }), color);
    put('fore', bone(local, c, b, { at: c, fits: 1 }), color);
    put('hand', bone(local, c, b, { at: b }), color);
    if (pose.wings < 0.03) return;
    const lift = Math.atan2(b.y - a.y, Math.abs(b.x - a.x) + 0.05) - 0.095;
    local.makeRotationZ(s * lift).multiply(extra.makeScale(0.35 + 0.65 * pose.wings, pose.wings, pose.wings)).setPosition(a);
    put(k === 0 ? 'wing-0' : 'wing-1', local, color);
  }
  function drawLeg({ pose }: Thief, k: 0 | 1, color: Rgb): void {
    const s = k === 0 ? -1 : 1;
    a.set(hip.x + s * 0.10, hip.y - 0.02, hip.z); b.set(...pose.feet[k]);
    const slack = Math.max(0, 0.50 - a.distanceTo(b) / 2) * 1.5;
    c.addVectors(a, b).multiplyScalar(0.5).add(bend.set(s * 0.10, 0.05, 1).normalize().multiplyScalar(slack)); c.y += 0.05; c.z += 0.03;
    put('thigh', bone(local, a, c, { at: a, fits: 1 }), color);
    put('foot', local.makeRotationY(s * 0.15).multiply(extra.makeRotationX(2.2 * pose.wings)).setPosition(b), color);
    b.y += 0.10; b.z -= 0.03;
    put('shin', bone(local, c, b, { at: c, fits: 1 }), color);
  }

  return {
    group,
    update(thieves: readonly Thief[]): void {
      for (const part of parts.values()) part.count = 0;
      for (const thief of thieves.slice(0, MOST)) {
        const color = ACCENT[thief.accent];
        toMatrix(root, thief.place);
        drawBody(thief, color);
        for (const k of [0, 1] as const) { drawArm(thief, k, color); drawLeg(thief, k, color); }
      }
      for (const { mesh, accent, count } of parts.values()) { mesh.count = count; mesh.visible = count > 0; mesh.instanceMatrix.needsUpdate = true; accent.needsUpdate = true; }
    },
  };
}
export const eyeGlow = (accent: Accent): Rgb => mix(ACCENT[accent], WHITE, 0.3);
