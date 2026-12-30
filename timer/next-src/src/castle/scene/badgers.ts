// The Badger Masons in 3D. Every part (paw, boot, head) is drawn once for all
// badgers together; this file puts each part in the right place.
import { Group, InstancedBufferAttribute, Matrix4, Vector3, type InstancedMesh, type Material } from 'three';
import type { Model } from '../../render/glb.ts';
import { CLOTH, type Cloth } from '../palette.ts';
import type { Pose } from '../poses.ts';
import { BADGER_PARTS, type BadgerPart } from './parts.ts';
import { toyMaterial, type Dress, type Shared } from './materials.ts';
import { bone } from '../../render/joints.ts';
import { placeMany, toGeometry } from '../../render/models.ts';

export interface Figure {
  readonly cloth: Cloth;
  readonly at: readonly [number, number, number];
  readonly turn: number;
  readonly scale: number;
  readonly pose: Pose;
}

const MOST_BADGERS = 11;
const HIPS = 0.36, NECK = [0, 1.165, 0.035] as const;
const CLOTH_TOP = 'attribute vec3 aCloth; varying vec3 vCloth; varying vec3 vLocal;';
const CLOTH_SHAPE = 'vCloth = aCloth; vLocal = position;';
const CLOTH_FRAGMENT = 'varying vec3 vCloth; varying vec3 vLocal;';
const WEAR = 'diffuseColor.rgb = vColor.rgb + vCloth * vColor.a;';
const rgbText = (r: number, g: number, b: number) => `vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)})`;

/** The badger's dark face stripes, painted from the shape of the head so that their edges stay sharp. */
const FACE = `${WEAR}
{
  vec3 u = vLocal / vec3(0.345, 0.30, 0.32);
  float x = abs(u.x);
  float centre = 0.37 - 0.07 * clamp(u.y, -1.0, 1.0);
  float edge = abs(x - centre) - (0.19 - 0.05 * clamp(u.y, 0.0, 1.0));
  float soft = fwidth(edge) + 0.004;
  float stripe = (1.0 - smoothstep(-soft, soft, edge)) * smoothstep(-0.38, -0.34, u.y) * smoothstep(-0.78, -0.74, u.z);
  float back = smoothstep(-0.70, -0.74, u.z);
  float shade = vColor.r / 0.9647;
  diffuseColor.rgb = mix(diffuseColor.rgb, ${rgbText(0.0685, 0.0513, 0.0844)} * shade, max(stripe, back));
}`;
/** Leather apron and a darker hem. */
const APRON = `
{
  vec3 u = vLocal - vec3(0.0, 0.24, 0.0); u /= vec3(0.335, 0.36, 0.30);
  float edge = max(max(0.52 - u.z, abs(u.x) - 0.52), u.y - 0.42);
  float soft = fwidth(edge) + 0.004;
  float shade = vColor.a;
  vec3 smock = vCloth * mix(1.0, 0.65, smoothstep(-0.76, -0.82, u.y));
  diffuseColor.rgb = mix(smock, ${rgbText(0.4621, 0.1651, 0.0497)}, 1.0 - smoothstep(-soft, soft, edge)) * shade;
}`;
const dress = (name: string, color: string): Dress => ({ name, vertexTop: CLOTH_TOP, shape: CLOTH_SHAPE, fragmentTop: CLOTH_FRAGMENT, color });

interface Part { readonly mesh: InstancedMesh; readonly cloth: InstancedBufferAttribute; count: number }

export function createBadgers(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group();
  const worn = toyMaterial(shared, dress('badger', WEAR));
  const materials: Partial<Record<BadgerPart, Material>> = { skull: toyMaterial(shared, dress('badger-face', FACE)), tunic: toyMaterial(shared, dress('badger-apron', APRON)) };
  const parts = new Map<BadgerPart, Part>(BADGER_PARTS.map(name => {
    const geometry = toGeometry(models.get(`badger-${name}`)!);
    const cloth = new InstancedBufferAttribute(new Float32Array(MOST_BADGERS * 2 * 3), 3);
    geometry.setAttribute('aCloth', cloth);
    const mesh = placeMany(geometry, materials[name] ?? worn, MOST_BADGERS * 2, { casts: name !== 'features' && name !== 'lids', receives: true });
    group.add(mesh);
    return [name, { mesh, cloth, count: 0 }];
  }));

  const root = new Matrix4(), body = new Matrix4(), head = new Matrix4(), local = new Matrix4(), out = new Matrix4();
  const bend = new Vector3(), a = new Vector3(), b = new Vector3(), elbow = new Vector3();

  function put(name: BadgerPart, frame: Matrix4, cloth: Cloth, offset: Matrix4 | null = null): void {
    const part = parts.get(name)!;
    part.mesh.setMatrixAt(part.count, offset ? out.multiplyMatrices(frame, offset) : frame);
    part.cloth.setXYZ(part.count, ...CLOTH[cloth]);
    part.count++;
  }

  function drawLegs({ cloth, pose }: Figure): void {
    pose.feet.forEach((foot, k) => {
      const s = k === 0 ? -1 : 1;
      a.set(s * 0.15, 0.34, 0); b.set(s * 0.16, 0.16 + foot.lift, foot.z);
      put('leg', root, cloth, bone(local, a, b, { at: a, fits: 1, sign: -1 }));
      put('boot', root, cloth, local.makeTranslation(s * 0.163, foot.lift, foot.z));
    });
  }

  function drawArms({ cloth, pose }: Figure): void {
    pose.hands.forEach((hand, k) => {
      const s = k === 0 ? -1 : 1;
      a.set(s * 0.27, 0.76, 0.02); b.set(...hand);
      elbow.addVectors(a, b).multiplyScalar(0.5).add(bend.set(s * 0.09, -0.07, -0.05));
      put('upper', body, cloth, bone(local, a, elbow, { at: a, fits: 1 }));
      put('joint', body, cloth, local.makeTranslation(elbow));
      put('joint', body, cloth, local.makeTranslation(a));
      put('fore', body, cloth, bone(local, elbow, b, { at: elbow, fits: 1 }));
      put('paw', body, cloth, bone(local, elbow, b, { at: b }));
    });
  }

  function drawProp({ cloth, pose }: Figure): void {
    const [left, right] = pose.hands;
    const middle = (k: 0 | 1 | 2) => (left[k] + right[k]) / 2;
    if (pose.prop === 'stone') put('prop-stone', body, cloth, local.makeTranslation(middle(0), middle(1) + 0.13, middle(2) + 0.06));
    if (pose.prop === 'plan') put('prop-plan', body, cloth, local.makeTranslation(middle(0), middle(1) + 0.04, middle(2) + 0.05));
    if (pose.prop === 'trowel') put('prop-trowel', body, cloth, local.makeTranslation(...right));
    if (pose.prop === 'hammer') put('prop-hammer', body, cloth, local.makeRotationX(0.15 + pose.swing).setPosition(...right));
  }

  function draw(figure: Figure): void {
    const { cloth, at, turn, scale, pose } = figure;
    root.makeRotationY(turn).scale(a.setScalar(scale)).setPosition(at[0], at[1] + pose.hop * scale, at[2]);
    body.copy(root).multiply(local.makeTranslation(0, HIPS, 0)).multiply(local.makeRotationX(pose.lean));
    put('tunic', body, cloth);
    put('trim', body, cloth);
    body.multiply(local.makeTranslation(0, -HIPS, 0));
    drawLegs(figure);
    drawArms(figure);
    drawProp(figure);
    head.copy(body).multiply(local.makeTranslation(...NECK)).multiply(local.makeRotationY(pose.look)).multiply(local.makeRotationX(pose.nod));
    put('skull', head, cloth);
    put('features', head, cloth);
    if (pose.blink) put('lids', head, cloth);
  }

  return {
    group,
    update(figures: readonly Figure[]): void {
      for (const part of parts.values()) part.count = 0;
      figures.slice(0, MOST_BADGERS).forEach(draw);
      for (const part of parts.values()) {
        part.mesh.count = part.count;
        part.mesh.visible = part.count > 0;
        part.mesh.instanceMatrix.needsUpdate = true;
        part.cloth.needsUpdate = true;
      }
    },
  };
}
