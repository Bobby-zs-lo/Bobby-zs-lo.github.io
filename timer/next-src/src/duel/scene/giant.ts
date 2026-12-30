// The giant: charred stone with fire in its cracks, under armour that breaks
// piece by piece. Everything but the wings is one mesh.
import { Group, Vector3, type Mesh } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place } from '../../render/models.ts';
import { ashAt, flown, platesNow, woundNow, type Broken } from '../pieces.ts';
import { crackAt, PLATES, woundSince, type Fight, type Wound } from '../story.ts';
import { PLATE_ON, WARDEN_BONES, wardenJoints, type Warden, type WardenBone, type WardenJoints } from '../warden.ts';
import { BONES_NORMAL, BONES_SHAPE, bonesTop, createBones, hangParts } from '../../render/bones.ts';
import { duelMaterial, duelShadow, type Dress, type Shared, KINDS } from './materials.ts';
import { createWings } from './wings.ts';

/** Single pieces with a joint of their own: the plates, then what is lost with a wound. */
const LOST = [['horn_left', 'skull'], ['horn_right', 'skull'], ['cleaver_tip', 'cleaver']] as const satisfies readonly (readonly [string, WardenBone])[];
const PIECES: readonly (readonly [name: string, on: WardenBone])[] = [...PLATES.map(p => [p, PLATE_ON[p]] as const), ...LOST];
const FIRST_PIECE = WARDEN_BONES.length, SLOTS = FIRST_PIECE + PIECES.length, GONE = Math.ceil(SLOTS / 4);
const ASHES: readonly (readonly [WardenBone, Wound])[] = (['low_upper', 'low_fore', 'low_hand'] as const).flatMap(b => [[`${b}_left`, 'low_left'], [`${b}_right`, 'low_right']] as const);

const DRESS_VERTEX = /* glsl */`
${bonesTop(SLOTS)}uniform vec4 uGone[${GONE}], uCutWay; uniform vec3 uCutAt; uniform float uCutOpen; varying float vGone, vCut;
float goneNow() { int k = int(aBone + 0.5); return dot(uGone[k / 4], vec4(equal(ivec4(k % 4), ivec4(0, 1, 2, 3)))); }
/** The two halves come apart along the last cut. */
vec3 halves(vec3 p) { float d = dot(p - uCutAt, uCutWay.xyz); return p + uCutWay.xyz * uCutOpen * (d < 0.0 ? -1.0 : 1.0); }
`;
const SHAPE = `${BONES_SHAPE} vGone = goneNow(); vCut = dot(transformed - uCutAt, uCutWay.xyz); transformed = halves(transformed); if (vGone > 0.999) transformed = vec3(0.0, -900.0, 0.0);`;
/** The burning hair moves; its shadow may stand still. */
const HAIR = `
  if (isFire(uv.x * 6.0)) { float tip = smoothstep(0.05, 0.35, color.r); transformed += vec3(0.35, 0.8, 0.0) * tip * tip * sin(uTime * 5.0 + vLocal.x * 3.0 + vLocal.y * 2.0) * 1.1; }`;
/** Burns holes into whatever is lost; the edge of every hole glows. */
export const BURNS = /* glsl */`
float ashOf(vec3 p) { return clamp((tile(p.xy * 0.9 + p.z * vec2(0.5, 0.7)).b * 0.7 + tile(p.zy * 2.3 + p.x).b * 0.3 - 0.24) * 1.9, 0.02, 0.98); }
vec3 burnt(float ash, float gone) { return vec3(1.0, 0.34, 0.06) * smoothstep(gone + 0.13, gone, ash) * 2.2 + vec3(1.0, 0.8, 0.4) * smoothstep(gone + 0.04, gone, ash) * 1.6; }
`;
const COLOR = /* glsl */`
{
  float ash = ashOf(vLocal);
  if (vGone > 0.004) { if (ash < vGone) discard; own += burnt(ash, vGone); }
  if (uEnd > 0.0) {
    float torn = ash + 0.05 * abs(vCut) / 5.2 - 0.10;
    if (torn < uEnd || abs(vCut) < uCutOpen * 0.5) discard;
    own += (vec3(1.0, 0.72, 0.34) * smoothstep(uEnd + 0.22, uEnd, torn) + vec3(1.0, 0.85, 0.6) * exp(-max(0.0, abs(vCut) - uCutOpen * 0.5) * 0.9)) * 1.8;
  }
  if (isKind(FLESH)) own += burning(vLocal * 1.05, normalize(vTurn), 0.008 + 0.034 * uCrack) * (1.1 + 1.3 * uHeat) * (0.88 + 0.12 * sin(uTime * 2.2 + vLocal.y * 1.5 + vLocal.x));
  else if (isKind(FIRE)) { float hot = smoothstep(0.02, 0.45, vColor.r); glow = 0.0; own += mix(diffuseColor.rgb * 0.6, mix(vec3(1.0, 0.10, 0.02), vec3(1.0, 0.50, 0.08), uHeat), hot) * (0.35 + 0.9 * hot); }
  else if (isKind(CORE)) { diffuseColor.rgb *= 0.12; float beat = 0.85 + 0.15 * sin(uTime * 3.1), side = saturate(dot(normalize(vNormal), normalize(vViewPosition))); glow = 0.0; float swirl = tile(vLocal.xy * 1.3 + 0.35 * tile(vLocal.yx * 0.9 - uTime * 0.10).b + vec2(0.0, -uTime * 0.16)).a, hot = smoothstep(0.30, 0.95, swirl + 0.75 * side * side - 0.15); own += mix(vec3(1.0, 0.14, 0.01), mix(vec3(0.95, 0.30, 0.03), vec3(1.0, 0.84, 0.50), hot), side) * beat * (1.0 + 0.25 * uHeat); }
  else if (isKind(LIGHT)) { glow = 0.0; own += vec3(1.0, 0.66, 0.16) * (1.5 + uHeat); }
  else {
    float dent = tile(vLocal.xy * 3.0 + vLocal.z * 1.7).b * tile(vLocal.zy * 1.1).a; diffuseColor.rgb *= 0.72 + 0.75 * dent;
    if (uMask > 0.0 && vMask > 0.5) { float away = crackAway(vLocal.xy * vec2(1.3, 1.1) + 1.7); own += fireAt(away, 0.05 * uMask) * 1.6; }
    if (vBlade > 0.5 && uTorch > 0.0) { float lick = tile(vLocal.zy * 1.6 - vec2(0.0, uTime * 2.4)).a; own += mix(vec3(1.0, 0.12, 0.02), vec3(1.0, 0.72, 0.25), lick) * (0.6 + 1.6 * lick) * uTorch; diffuseColor.rgb *= 1.0 - 0.8 * uTorch; }
  }
  own += uRim * pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.0) * 0.30 * (isKind(FIRE) ? 0.0 : 1.0);
}
`;
export interface Cut { readonly at: Vec3; readonly way: Vec3; readonly open: number; /** How much has turned into light. */ readonly gone: number }
export const WHOLE: Cut = { at: [0, 0, 0], way: [1, 0, 0], open: 0, gone: 0 };

const middleOf = (m: Model): Vec3 => { const sum = [0, 0, 0], n = m.position.length / 3; for (let i = 0; i < m.position.length; i++) sum[i % 3]! += m.position[i]!; return [sum[0]! / n, sum[1]! / n, sum[2]! / n]; };

export function createGiant(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), bones = createBones(SLOTS), gone = new Float32Array(GONE * 4), centres = PIECES.map(([name]) => middleOf(models.get(`piece-${name}`)!));
  const cut = { uCutAt: { value: new Vector3() }, uCutWay: { value: [1, 0, 0, 0] }, uCutOpen: { value: 0 }, uEnd: { value: 0 } }, own = { uRim: { value: new Vector3() }, uMask: { value: 0 }, uTorch: { value: 0 } };
  const maskSlot = WARDEN_BONES.indexOf('skull'), tipSlot = SLOTS - 1;
  const dress: Dress = {
    name: 'warden', uniforms: { uBones: bones.uniform, uGone: { value: gone }, ...cut, ...own },
    vertexTop: `${DRESS_VERTEX}varying float vMask, vBlade; bool isFire(float k) { return abs(k - 2.0) < 0.4; }`, normal: `${BONES_NORMAL} vMask = abs(aBone - ${maskSlot}.0) < 0.5 ? 1.0 : 0.0; vBlade = abs(aBone - ${tipSlot}.0) < 0.5 ? 1.0 : 0.0;`, shape: SHAPE + HAIR,
    fragmentTop: `${KINDS}uniform vec3 uRim; uniform float uCutOpen, uEnd, uMask, uTorch; varying float vGone, vCut, vMask, vBlade;${BURNS}`, color: COLOR,
  };
  const names = [...WARDEN_BONES.filter(b => models.has(`bone-${b}`)).map(b => [`bone-${b}`, WARDEN_BONES.indexOf(b)] as const), ['piece-cleaver', WARDEN_BONES.indexOf('cleaver')] as const, ...PIECES.map(([name], i) => [`piece-${name}`, FIRST_PIECE + i] as const)];
  const body: Mesh = place(hangParts(models, names), duelMaterial(shared, dress), { casts: true, receives: true, shape: duelShadow(shared, { ...dress, shape: SHAPE }) }), wings = createWings(shared, cut);
  body.frustumCulled = false;
  group.add(body, wings.mesh);
  const tell = (slot: number, share: number): void => { gone[slot] = share; };

  function hangPieces({ bones: joints, places }: WardenJoints, fight: Fight): void {
    const broken: readonly Broken[] = [...platesNow(fight), ...LOST.map(([name]) => name === 'cleaver_tip' ? woundNow('cleaver', fight) : woundNow(name, fight))];
    PIECES.forEach(([, on], i) => {
      const { gone: share, sinceMs } = broken[i]!, slot = FIRST_PIECE + i;
      bones.set(slot, flown(joints[on], centres[i]!, places.core, sinceMs, 300 + i)); tell(slot, share);
    });
    // the end of the great blade grows again, as fire
    const since = woundSince('cleaver', fight), torch = fight.calm ? (since >= 0 ? 1 : 0) : Math.min(1, Math.max(0, (since - 2_600) / 900));
    own.uTorch.value = torch;
    if (torch > 0) { bones.set(tipSlot, joints.cleaver); tell(tipSlot, 0.45 * (1 - torch)); }
  }
  return {
    group,
    update(warden: Warden, fight: Fight, seconds: number, rim: Rgb, last: Cut): WardenJoints {
      const joints = wardenJoints(warden, seconds === 0 ? 0 : 0.10 * Math.sin(seconds * 1.3)), fist = warden.stance.fist > 0.5;
      gone.fill(0);
      WARDEN_BONES.forEach((b, i) => bones.set(i, joints.bones[b]));
      tell(WARDEN_BONES.indexOf(fist ? 'hand_left' : 'fist_left'), 1);
      for (const [bone, wound] of ASHES) tell(WARDEN_BONES.indexOf(bone), ashAt(wound, fight));
      hangPieces(joints, fight);
      shared.uCrack.value = crackAt(fight.progress); shared.uHeat.value = fight.progress;
      own.uRim.value.set(...rim); own.uMask.value = ashAt('mask', fight);
      cut.uCutAt.value.set(...last.at); cut.uCutWay.value = [...last.way, 0]; cut.uCutOpen.value = last.open; cut.uEnd.value = last.gone;
      wings.update(joints, [ashAt('wing_left', fight), ashAt('wing_right', fight)], rim);
      return joints;
    },
  };
}
