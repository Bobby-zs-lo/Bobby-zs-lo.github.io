// Aurivane: thirty-four rigid parts on joints in one drawing, a hundred and
// seventy feathers in another, and the pictures of light that stay behind it.
import { DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, type BufferGeometry } from 'three';
import type { Joint } from '../../core/rig.ts';
import { BONES_NORMAL, bonesTop, createBones, hangParts, mirrored } from '../../render/bones.ts';
import type { Rgb } from '../../render/color.ts';
import { GHOST_FRAGMENT, ghostUniforms, ghostVertex } from '../../render/ghosts.ts';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import { OVER } from '../../render/over.ts';
import { bendOf, MECH_BONES, mechJoints, type Body, type MechBone, type MechJoints } from '../mech.ts';
import { FEATHERS, feathersAt, type Feather } from '../wings.ts';
import { angelMaterial, angelShadow, figure, KINDS, tell, type Dress, type Shared } from './materials.ts';

const BONES = MECH_BONES.length, bone = (name: MechBone): number => MECH_BONES.indexOf(name);
/** The part of `art/angel/` that hangs on each joint; what is on the right is the mirror picture of the left. */
function partsOf(models: ReadonlyMap<string, Model>, prefix: string, leaveOut: readonly string[] = []): BufferGeometry {
  const all = new Map<string, Model>(), list: [string, number][] = [];
  MECH_BONES.forEach((name, i) => {
    const [part, side] = name.split('_') as [string, string | undefined], from = models.get(`${prefix}-${part}`);
    if (leaveOut.includes(part)) return;
    if (!from) throw new Error(`There is no model "${prefix}-${part}"`);
    all.set(name, side === 'right' ? mirrored(from) : from); list.push([name, i]);
  });
  return hangParts(all, list);
}

// ── body ────────────────────────────────────────────────────────────────────
/** The blades are straight in the model. Here they bend towards their edges, as src/angel/mech.ts says. */
const BLADES = /* glsl */`
uniform float uBend;
vec3 bent(vec3 p) { int b = int(aBone + 0.5); if (b != ${bone('sword_left')} && b != ${bone('sword_right')}) return p; float k = clamp((-p.y - 0.72) / 5.30, 0.0, 1.0); return p + vec3((b == ${bone('sword_left')} ? 1.0 : -1.0) * uBend * k * k, 0.0, 0.0); }
`;
const HANG = 'transformed = bent(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);';
const BODY: Dress = {
  name: 'mech', vertexTop: `${bonesTop(BONES)}${BLADES}`, normal: BONES_NORMAL, shape: HANG, fragmentTop: `${figure('(vKind > 0.5 ? own * (isKind(EDGE) ? 1.0 + 1.6 * uNight : 0.8) : vec3(0.0))', '0.8 * smoothstep(0.66, 0.94, 1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))))')}${KINDS}uniform vec4 uAwake; uniform float uBreak;`,
  /** uAwake: eyes, core, light of the song, blades. */
  color: /* glsl */`{
    float free = smoothstep(uBreak - 0.20, uBreak + 0.20, vWorld.y); vec3 lamp = diffuseColor.rgb;
    if (vKind > 0.5) { glow = 0.0; diffuseColor.rgb *= 0.12; }
    if (isKind(SONG)) own += lamp * free * uAwake.z * 1.5;
    if (isKind(GEM)) own += lamp * (0.06 + 0.45 * free);
    if (isKind(EYE)) own += lamp * uAwake.x * 1.6;
    if (isKind(HEART)) own += lamp * (0.25 + uAwake.y);
    if (isKind(EDGE)) own += lamp * (0.08 + 0.50 * free) * uAwake.w;
    own += rimmed() * 0.75 + (vKind < 0.5 ? diffuseColor.rgb * 0.07 : vec3(0.0));
  }`,
};

// ── feathers ────────────────────────────────────────────────────────────────
const FEATHER = /* glsl */`
attribute vec3 aRoot, aWay, aFace; attribute vec4 aSize;     // length, width, bow, layer
uniform vec4 uTrunk[3];
varying vec2 vOn;
vec3 carried(vec3 p, float w) { vec4 q = vec4(p, w); return vec3(dot(uTrunk[0], q), dot(uTrunk[1], q), dot(uTrunk[2], q)); }
vec3 featherLooks(vec3 n) { return normalize(carried(cross(aFace, aWay) * n.x / aSize.y + aWay * n.y / aSize.x + aFace * n.z / aSize.y, 0.0)); }
vec3 featherAt(vec3 p) {
  float t = p.y;
  return carried(aRoot + aWay * (t * aSize.x * (1.0 - 0.5 * abs(aSize.z) * t)) + cross(aFace, aWay) * (p.x * aSize.y + aSize.z * aSize.x * pow(max(t, 0.0), 2.2)) + aFace * (p.z * aSize.y), 1.0);
}
`;
const PLUMAGE: Dress = {
  name: 'feather', vertexTop: FEATHER, normal: 'objectNormal = featherLooks(objectNormal);', shape: 'vOn = vec2(position.y, aSize.w); transformed = featherAt(transformed);', fragmentTop: `${figure('vec3(0.0)', '0.16 * smoothstep(0.55, 1.0, vOn.x)')}varying vec2 vOn;`,
  /** Blue in the shadow of the feathers above, white at the tip; light falls through them. */
  color: /* glsl */`{
    vec3 root = vOn.y > 1.5 ? vec3(0.485, 0.565, 0.792) : vec3(0.275, 0.456, 0.871);
    diffuseColor.rgb *= mix(root, vec3(1.0), clamp(vOn.x * 2.2, 0.0, 1.0)); own += diffuseColor.rgb * (0.20 + uRim * 0.16) + rimmed() * 0.35;
  }`,
};
/** Feathers whose places are told anew every frame. */
export function createFeathers(shape: BufferGeometry, most: number) {
  const g = new InstancedBufferGeometry(), rows = new Float32Array(12);
  g.setIndex(shape.getIndex()); for (const key of ['position', 'normal', 'color'] as const) g.setAttribute(key, shape.getAttribute(key));
  const row = (name: string, size: number): InstancedBufferAttribute => { const a = new InstancedBufferAttribute(new Float32Array(most * size), size).setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; };
  const root = row('aRoot', 3), way = row('aWay', 3), face = row('aFace', 3), size = row('aSize', 4);
  return {
    geometry: g, uTrunk: { value: rows },
    set(list: readonly Feather[], { at, way: [x, y, z], scale: s }: Joint): void {
      list.forEach((f, i) => { root.setXYZ(i, ...f.root); way.setXYZ(i, ...f.way); face.setXYZ(i, ...f.face); size.setXYZW(i, f.long, f.wide, f.bow, f.layer); });
      for (let r = 0; r < 3; r++) rows.set([x[r]! * s, y[r]! * s, z[r]! * s, at[r]!], r * 4);
      g.instanceCount = list.length; root.needsUpdate = way.needsUpdate = face.needsUpdate = size.needsUpdate = true;
    },
  };
}
export const featherMaterial = (shared: Shared, uTrunk: { readonly value: Float32Array }) => { const dress: Dress = { ...PLUMAGE, uniforms: { uTrunk } }; return { material: angelMaterial(shared, dress, { side: DoubleSide }), shadow: angelShadow(shared, dress) }; };

// ── pictures that stay behind ───────────────────────────────────────────────
export interface Ghost { readonly body: Body; readonly strength: number; readonly hue: Rgb }
export const MOST_GHOSTS = 4;
/** Only the longest feathers are seen in them. */
const LONGEST = 0;
function createFigure(shape: BufferGeometry, feather: BufferGeometry) {
  const bones = createBones(BONES), plumes = createFeathers(feather, FEATHERS), own = ghostUniforms(), uBend = { value: 0 }, plain = (top: string): string => top.replace('varying vec3 vLocal, vTurn; varying float vKind;', '').replace('varying vec2 vOn;', '');
  const body = new Mesh(shape, new ShaderMaterial({ ...OVER, uniforms: { uBones: bones.uniform, uBend, ...own }, fragmentShader: GHOST_FRAGMENT, vertexShader: ghostVertex(plain(`${bonesTop(BONES)}${BLADES}`), 'hung(bent(position), 1.0); looks = hung(normal, 0.0)') }));
  const wings = new Mesh(plumes.geometry, new ShaderMaterial({ ...OVER, side: DoubleSide, uniforms: { uTrunk: plumes.uTrunk, ...own }, fragmentShader: GHOST_FRAGMENT, vertexShader: ghostVertex(plain(FEATHER), 'featherAt(position); looks = featherLooks(normal)') }));
  for (const m of [body, wings]) { m.frustumCulled = false; m.renderOrder = 14; m.visible = false; }
  return {
    meshes: [body, wings],
    show(ghost: Ghost | undefined): void {
      body.visible = wings.visible = ghost !== undefined && ghost.strength > 0.01;
      if (!ghost || !body.visible) return;
      const joints = mechJoints(ghost.body);
      MECH_BONES.forEach((b, i) => bones.set(i, joints[b])); plumes.set(feathersAt(ghost.body.pose.open, 0).filter(f => f.layer === LONGEST), joints.trunk);
      uBend.value = bendOf(ghost.body.pose.apart); own.uHue.value.set(...ghost.hue); own.uStrength.value = ghost.strength; own.uDeep.value = 1;
    },
  };
}

/** How brightly the mech burns: 0 dark, 1 awake. */
export interface Awake { readonly heart: number; readonly song: number; readonly blade: number }
export function createMech(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), bones = createBones(BONES), uBend = { value: 0 }, uAwake = { value: [0, 0, 0, 0] }, dress: Dress = { ...BODY, uniforms: { uBones: bones.uniform, uBend, uAwake } };
  const body = place(partsOf(models, 'mech'), angelMaterial(shared, dress), { casts: true, receives: true, shape: angelShadow(shared, dress) });
  const feather = toGeometry(models.get('feather')!), plumes = createFeathers(feather, FEATHERS), { material, shadow } = featherMaterial(shared, plumes.uTrunk), wings = place(plumes.geometry, material, { casts: true, receives: true, shape: shadow });
  body.frustumCulled = wings.frustumCulled = false;
  // these have no picture for a ghost: they are small, or hidden behind the feathers
  const thin = partsOf(models, 'ghost', ['string', 'link', 'inner', 'outer', 'middle', 'hip']), figures = Array.from({ length: MOST_GHOSTS }, () => createFigure(thin, feather));
  group.add(body, wings, ...figures.flatMap(f => f.meshes));
  return {
    group, ghosts: figures.flatMap(f => f.meshes),
    update(now: Body, seconds: number, ghosts: readonly Ghost[], rim: Rgb, { heart, song, blade }: Awake): MechJoints {
      const joints = mechJoints(now);
      MECH_BONES.forEach((b, i) => bones.set(i, joints[b])); plumes.set(feathersAt(now.pose.open, seconds), joints.trunk);
      uBend.value = bendOf(now.pose.apart); uAwake.value = [now.pose.eyes, heart, song, blade]; tell(shared.uRim, rim);
      figures.forEach((f, i) => f.show(ghosts[i]));
      return joints;
    },
  };
}
