// The fighter: sixteen rigid parts on joints, a coat and a scarf of cloth, and
// the pictures of light that stay behind when they are faster than the eye.
import { BufferAttribute, BufferGeometry, DoubleSide, Group, Mesh, ShaderMaterial, Vector3 } from 'three';
import { hex, mix as mixColor, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place } from '../../render/models.ts';
import { RIBBON_COUNT, RIBBON_POINTS, scarfOf, TAIL_POINTS, TAILS, tailsOf, type Air, type Strip } from '../cloth.ts';
import { FIGHTER_BONES, fighterJoints, type Body, type FighterJoints } from '../fighter.ts';
import { GHOST_FRAGMENT, ghostUniforms, ghostVertex } from '../../render/ghosts.ts';
import { BONES_NORMAL, BONES_SHAPE, bonesTop, createBones, hangParts } from '../../render/bones.ts';
import { duelMaterial, duelShadow, STAYS_BRIGHT, type Dress, type Shared, OVER, KINDS } from './materials.ts';

// ── cloth ───────────────────────────────────────────────────────────────────
const STRIPS = [...TAILS.map(() => TAIL_POINTS), ...Array.from({ length: RIBBON_COUNT }, () => RIBBON_POINTS)], CLOTH_POINTS = STRIPS.reduce((a, b) => a + b, 0);
const ACROSS = 8, ALONG = 22;
const IVORY = hex('#fbf6ff'), IVORY_DARK = hex('#a9a3d0'), LINING = hex('#1c8fb8'), GOLD = hex('#f2b84a'), SCARF = hex('#e0203c'), SCARF_DARK = hex('#7a0a2c');

/** What a point of the cloth looks like: outside, inside, and how much narrower the strip is there. */
function woven(ribbon: boolean, u: number, t: number, i: number): { readonly out: Rgb; readonly back: Rgb; readonly wide: number } {
  const fold = Math.min(1, Math.max(0, ribbon ? 0.6 + 0.5 * Math.sin(u * 4 + t * 9 + i) : 0.62 + 0.4 * Math.sin(u * 5 + t * 6 + i)));
  if (ribbon) { const c = t > 0.83 && t < 0.88 || t > 0.905 && t < 0.93 ? GOLD : mixColor(SCARF_DARK, SCARF, fold); return { out: c, back: [c[0] * 0.75, c[1] * 0.75, c[2] * 0.75], wide: Math.min(1, (1.03 - t) * 7) }; }
  const edge = Math.abs(u) > 0.85 || t > 0.955;
  return { out: edge ? GOLD : mixColor(IVORY_DARK, IVORY, fold), back: edge ? GOLD : mixColor([LINING[0] * 0.35, LINING[1] * 0.35, LINING[2] * 0.35], LINING, fold), wide: 1 };
}
function clothGeometry(): BufferGeometry {
  const on: number[] = [], out: number[] = [], back: number[] = [], index: number[] = [];
  let first = 0;
  STRIPS.forEach((count, i) => {
    const start = on.length / 4, ribbon = i >= TAILS.length;
    for (let a = 0; a <= ALONG; a++) for (let b = 0; b <= ACROSS; b++) {
      const u = b / ACROSS * 2 - 1, t = a / ALONG, w = woven(ribbon, u, t, i);
      on.push(u * w.wide, t, first, count); out.push(...w.out, 10 / 255); back.push(...w.back);
    }
    for (let a = 0; a < ALONG; a++) for (let b = 0; b < ACROSS; b++) { const p = start + a * (ACROSS + 1) + b, q = p + ACROSS + 1; index.push(p, q, q + 1, p, q + 1, p + 1); }
    first += count;
  });
  const points = on.length / 4, g = new BufferGeometry(), up = new Float32Array(points * 3);
  for (let i = 0; i < points; i++) up[i * 3 + 1] = 1;
  g.setAttribute('position', new BufferAttribute(new Float32Array(points * 3), 3)); g.setAttribute('normal', new BufferAttribute(up, 3));
  g.setAttribute('aOn', new BufferAttribute(new Float32Array(on), 4)); g.setAttribute('color', new BufferAttribute(new Float32Array(out), 4)); g.setAttribute('aBack', new BufferAttribute(new Float32Array(back), 3));
  g.setIndex(index);
  return g;
}
const CLOTH_TOP = /* glsl */`
attribute vec4 aOn; uniform vec3 uClothAt[${CLOTH_POINTS}], uClothSide[${CLOTH_POINTS}];
vec3 clothPoint(out vec3 looks) {
  int first = int(aOn.z + 0.5), last = first + int(aOn.w + 0.5) - 1;
  float q = aOn.y * (aOn.w - 1.0), k = min(floor(q), aOn.w - 2.0), f = q - k; int i = first + int(k + 0.5);
  vec3 a = uClothAt[max(first, i - 1)], b = uClothAt[i], c = uClothAt[i + 1], d = uClothAt[min(last, i + 2)];
  vec3 at = 0.5 * (2.0 * b + (c - a) * f + (2.0 * a - 5.0 * b + 4.0 * c - d) * f * f + (3.0 * b - a - 3.0 * c + d) * f * f * f);
  vec3 way = 0.5 * ((c - a) + 2.0 * (2.0 * a - 5.0 * b + 4.0 * c - d) * f + 3.0 * (3.0 * b - a - 3.0 * c + d) * f * f), side = mix(uClothSide[i], uClothSide[i + 1], f);
  vec3 up = normalize(cross(way, side)); float fold = aOn.x * 4.0 + aOn.y * 9.0;
  looks = normalize(up - normalize(side) * cos(fold) * 0.45 * aOn.y);
  return at + side * aOn.x + up * sin(fold) * 0.16 * length(side) * smoothstep(0.0, 0.2, aOn.y);
}
`;
function createClothUniforms() {
  const at = new Float32Array(CLOTH_POINTS * 3), side = new Float32Array(CLOTH_POINTS * 3);
  return {
    uniforms: { uClothAt: { value: at }, uClothSide: { value: side } },
    set(strips: readonly Strip[]): void { let k = 0; for (const s of strips) s.at.forEach((p, j) => { at.set(p, k); side.set(s.side[j]!, k); k += 3; }); },
  };
}

// ── the solid fighter ───────────────────────────────────────────────────────
const BONES = FIGHTER_BONES.length;
/** Light from the storm catches every edge, as in a drawing. */
const EDGE = 'own += uRim * pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.5) * 0.55 + diffuseColor.rgb * uRim * 0.13;';
const parts = (prefix: string): readonly (readonly [string, number])[] => FIGHTER_BONES.map((b, i) => [`${prefix}-${b}`, i] as const);

// ── pictures that stay behind ───────────────────────────────────────────────
export interface Ghost { readonly body: Body; readonly strength: number; readonly hue: Rgb; readonly air: Air; /** 1 is dark blue light, that may pass by often. */ readonly deep: number }
export const MOST_GHOSTS = 7;

function createFigure(bodyShape: BufferGeometry, clothShape: BufferGeometry) {
  const bones = createBones(BONES), cloth = createClothUniforms(), own = ghostUniforms(), common = OVER;
  const top = `${bonesTop(BONES)}`.replace('varying vec3 vLocal, vTurn; varying float vKind;', '');
  const solid = new Mesh(bodyShape, new ShaderMaterial({ ...common, uniforms: { uBones: bones.uniform, ...own }, fragmentShader: GHOST_FRAGMENT, vertexShader: ghostVertex(top, 'hung(position, 1.0); looks = hung(normal, 0.0)') }));
  const woven_ = new Mesh(clothShape, new ShaderMaterial({ ...common, side: DoubleSide, uniforms: { ...cloth.uniforms, ...own }, fragmentShader: GHOST_FRAGMENT, vertexShader: ghostVertex(CLOTH_TOP, 'clothPoint(looks)') }));
  for (const m of [solid, woven_]) { m.frustumCulled = false; m.renderOrder = 14; m.visible = false; }
  return {
    meshes: [solid, woven_],
    show(ghost: Ghost | undefined): void {
      solid.visible = woven_.visible = ghost !== undefined && ghost.strength > 0.01;
      if (!ghost || !solid.visible) return;
      const joints = fighterJoints(ghost.body);
      FIGHTER_BONES.forEach((b, i) => bones.set(i, joints[b])); cloth.set([...tailsOf(joints.skirt, ghost.air), ...scarfOf(joints, ghost.air)]);
      own.uHue.value.set(...ghost.hue); own.uStrength.value = ghost.strength; own.uDeep.value = ghost.deep;
    },
  };
}

export function createHero(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), bones = createBones(BONES), cloth = createClothUniforms(), uRim = { value: new Vector3() }, uGlow = { value: 1 };
  const bodyDress: Dress = {
    name: 'fighter', uniforms: { uBones: bones.uniform, uRim, uGlow }, vertexTop: bonesTop(BONES), normal: BONES_NORMAL, shape: BONES_SHAPE, fragmentTop: `${STAYS_BRIGHT}${KINDS}uniform vec3 uRim; uniform float uGlow;`,
    color: `${EDGE} if (isKind(BLADE)) { glow = 0.0; diffuseColor.rgb *= 0.2; own = mix(vec3(0.55, 0.92, 1.0), vec3(1.0), 0.45) * (0.85 + 0.75 * uGlow); }`,
  };
  const clothDress: Dress = {
    name: 'cloth', uniforms: { ...cloth.uniforms, uRim }, vertexTop: `${CLOTH_TOP}attribute vec3 aBack; varying vec3 vBack; vec3 clothAt;`, normal: 'clothAt = clothPoint(objectNormal); vBack = aBack;', shape: 'transformed = clothAt;',
    fragmentTop: `${STAYS_BRIGHT}varying vec3 vBack; uniform vec3 uRim;`, color: `if (!gl_FrontFacing) diffuseColor.rgb = vBack; own += diffuseColor.rgb * uRim * 0.16;`,
  };
  const body = place(hangParts(models, parts('hero')), duelMaterial(shared, bodyDress), { casts: true, receives: true, shape: duelShadow(shared, bodyDress) });
  const coat = place(clothGeometry(), duelMaterial(shared, clothDress, { side: DoubleSide }), { casts: true, receives: true, shape: duelShadow(shared, { ...clothDress, shape: 'vec3 unused; transformed = clothPoint(unused);' }) });
  body.frustumCulled = coat.frustumCulled = false;
  const thin = hangParts(models, parts('ghost')), figures = Array.from({ length: MOST_GHOSTS }, () => createFigure(thin, coat.geometry));
  group.add(body, coat, ...figures.flatMap(f => f.meshes));
  return {
    group,
    /** `charge` is how brightly the blade burns, 0 to 1. */
    update(now: Body, air: Air, ghosts: readonly Ghost[], rim: Rgb, charge: number): FighterJoints {
      const joints = fighterJoints(now);
      FIGHTER_BONES.forEach((b, i) => bones.set(i, joints[b]));
      cloth.set([...tailsOf(joints.skirt, air), ...scarfOf(joints, air)]);
      uRim.value.set(...rim); uGlow.value = charge;
      figures.forEach((f, i) => f.show(ghosts[i]));
      return joints;
    },
  };
}
