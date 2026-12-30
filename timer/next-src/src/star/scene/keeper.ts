// The keeper of the star. The model knows five ages with the same points in the
// same order; between two of them every point is on its way, so nobody sees a
// change, only that time has passed. The cape's border and stars are painted.
import { DoubleSide, Group, type BufferAttribute, type BufferGeometry, type InterleavedBufferAttribute, type Mesh } from 'three';
import type { Vec3 } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import { AGES, CAPE_STARS, capeStarLit, keeperAt, sparkAt } from '../keeper.ts';
import type { Life } from '../life.ts';
import { STANDS } from '../views.ts';
import { starMaterial, starShadow, type Dress, type Shared } from './materials.ts';

const AGING = 'attribute vec3 aNext, aNextNormal; attribute vec4 aNextColor; uniform float uBlend; float hairSways = 0.0;\n';
const AGED = 'objectNormal = normalize(mix(objectNormal, aNextNormal, uBlend)); vColor = mix(vColor, aNextColor, uBlend);';
/** The fourth channel of hair, as art/build_star.py writes it. */
const HAIR = 'abs(vColor.a - 46.0 / 255.0) < 0.002';
const BODY: Dress = {
  name: 'keeper', vertexTop: AGING, normal: `${AGED} if (${HAIR}) hairSways = 1.0;`,
  shape: '{ transformed = mix(position, aNext, uBlend); float hang = clamp((0.92 - transformed.y) * 2.2, 0.0, 1.0); transformed.x += hairSways * hang * hang * (0.020 * sin(uTime * 1.3 + transformed.y * 5.0) + 0.006 * sin(uTime * 3.1 + transformed.y * 11.0)); transformed.z -= hairSways * hang * 0.004; }',
  /** Light falls through hair and cloth, most at their edges. */
  color: 'own += diffuseColor.rgb * uGlowing * (gloss > 0.30 && gloss < 0.42 ? 0.42 : 0.05);',
};
const CAPE: Dress = {
  name: 'cape', vertexTop: `${AGING}varying vec2 vOn;`, normal: `${AGED} vOn = uv;`,
  /** The wind lifts it; what lies on the ground stays. */
  shape: '{ transformed = mix(position, aNext, uBlend); float free = uv.y * uv.y * smoothstep(0.02, 0.30, transformed.y); transformed.x += free * (0.030 * sin(uTime * 1.25 - uv.y * 4.0 + uv.x * 1.6) + 0.010 * sin(uTime * 2.9 - uv.y * 8.0)); transformed.z -= free * (0.014 + 0.014 * sin(uTime * 1.05 - uv.y * 3.0 + uv.x * 3.0)); }',
  fragmentTop: `uniform float uLongCape, uSewn[${CAPE_STARS}]; varying vec2 vOn;
    /** A small embroidered star with eight points. */
    float sewn(vec2 p) { float a = atan(p.x, p.y), reach = max(0.34 / (abs(sin(a * 2.0)) + 0.34), 0.186 / (abs(cos(a * 2.0)) + 0.30)); return clamp((reach - length(p)) * 9.0, 0.0, 1.0); }`,
  color: /* glsl */`{
    float u = abs(vOn.x), t = vOn.y, l = uLongCape, phi = vOn.x * (1.95 - 0.55 * t), across = phi * 0.20 * (1.0 + t), down = t * l, pu = fwidth(vOn.x) + 0.0001, pt = fwidth(t) + 0.0001;
    float gold = max(smoothstep(0.945 - pu, 0.945 + pu, u), smoothstep(1.0 - 0.034 / l - pt, 1.0 - 0.034 / l + pt, t));
    gold = max(gold, max(smoothstep(0.895 - pu, 0.895 + pu, u) * smoothstep(0.914 + pu, 0.914 - pu, u), smoothstep(1.0 - 0.064 / l - pt, 1.0 - 0.064 / l + pt, t) * smoothstep(1.0 - 0.050 / l + pt, 1.0 - 0.050 / l - pt, t)));
    float glows = 0.0, high = min(1.25, max(0.62, l));
    for (int i = 0; i < ${CAPE_STARS}; i++) {
      int k = i - 1; float row = i == 0 ? 0.30 : 0.44 + 0.16 * float(k / 3), col = i == 0 ? 0.0 : (float(k - (k / 3) * 3) - 1.0) * 0.115 * (1.0 + row * 0.6);
      float s = sewn((vec2(across, down) - vec2(col, row * high)) / ((col == 0.0 ? 0.062 : 0.045) * (0.6 + 0.4 * uSewn[i]))) * uSewn[i];
      gold = max(gold, s); glows = max(glows, s);
    }
    vec2 cell = vec2(phi * 13.0, down * 46.0); float dust = step(0.945, fract(sin(dot(floor(cell), vec2(127.1, 311.7))) * 43758.5453)) * smoothstep(0.30, 0.12, length(fract(cell) - 0.5));
    vec3 cloth = gl_FrontFacing ? mix(vec3(0.0070, 0.0116, 0.0931), vec3(0.033, 0.061, 0.392), vColor.r) : mix(vec3(0.045, 0.008, 0.040), vec3(0.235, 0.046, 0.150), vColor.r);
    diffuseColor.rgb = mix(mix(cloth, vec3(1.0, 0.90, 0.68), dust * 0.8), vec3(0.871, 0.479, 0.080), gold); gloss = mix(0.30, 0.93, gold);
    own += vec3(1.0, 0.66, 0.24) * glows * 0.35 + dust * 0.10; }`,
};
type Attribute = BufferAttribute | InterleavedBufferAttribute;
/** One geometry per pair of ages, all made of the same five sets of points. */
function pairs(models: ReadonlyMap<string, Model>, name: string): readonly BufferGeometry[] {
  const ages = AGES.map((_, k) => toGeometry(models.get(`${name}-${k}`)!));
  return ages.slice(0, -1).map((g, k) => {
    const next = ages[k + 1]!, both = g.clone();
    for (const key of ['position', 'normal', 'color'] as const) both.setAttribute(key, g.getAttribute(key) as Attribute);
    both.setAttribute('aNext', next.getAttribute('position') as Attribute); both.setAttribute('aNextNormal', next.getAttribute('normal') as Attribute); both.setAttribute('aNextColor', next.getAttribute('color') as Attribute);
    return both;
  });
}
/** Where a child holds the spark, where the staff stands and where its ring is, one unit being the height of the keeper. */
const HANDS = [0, 1.215, 0.175] as const, STAFF_X = 0.243, STAFF_RING = 1.14;
/** How far the staff stands in front, at every age: whoever is bent holds it further ahead. */
const STAFF_Z = [0.20, 0.20, 0.228, 0.273, 0.20] as const;

export interface Held { readonly at: Vec3; /** 0 dark, 1 the light of a small star. */ readonly shine: number; readonly high: number; /** 0 over the hands of a child, 1 in the ring of the staff. */ readonly inStaff: number }
export function createKeeper(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), part = (name: string, dress: Dress, options = {}) => {
    const uBlend = { value: 0 }, own = { ...dress, uniforms: { ...dress.uniforms, uBlend } }, surface = starMaterial(shared, own, options), shape = starShadow(shared, own);
    // all of them hang in the scene, one is shown: what is not in the scene is never given back
    const steps = pairs(models, name).map(pair => { const mesh = place(pair, surface, { casts: true, receives: true, shape }); mesh.frustumCulled = false; return mesh; });
    group.add(...steps);
    return (age: number): void => { const now = Math.min(steps.length - 1, Math.floor(age)); steps.forEach((mesh, k) => { mesh.visible = k === now; }); uBlend.value = age - now; };
  };
  const cape = { uLongCape: { value: 1 }, uSewn: { value: new Float32Array(CAPE_STARS) } }, body = part('body', BODY), arms = part('arms', BODY), cloth = part('cape', { ...CAPE, uniforms: cape }, { side: DoubleSide });
  const staff: Mesh = place(toGeometry(models.get('staff')!), starMaterial(shared, { name: 'plain' }), { casts: true }); group.add(staff);
  return {
    group,
    update(life: Life): Held {
      const now = keeperAt(life), k = Math.min(STAFF_Z.length - 2, Math.floor(now.body)), z = STAFF_Z[k]! + (STAFF_Z[k + 1]! - STAFF_Z[k]!) * (now.body - k), { high, yaw, staff: up } = now;
      body(now.body); arms(now.arms); cloth(now.body); cape.uLongCape.value = now.cape;
      for (let i = 0; i < CAPE_STARS; i++) cape.uSewn.value[i] = life.finaleMs > 0 ? 1 : capeStarLit(i, life);
      group.position.set(...STANDS); group.scale.setScalar(high); group.rotation.y = yaw;
      staff.visible = up > 0.01; staff.position.set(STAFF_X, 0, z); staff.scale.set(Math.min(1, up * 1.6), Math.max(0.01, up), Math.min(1, up * 1.6));
      const x = STAFF_X * up, y = HANDS[1] + (STAFF_RING - HANDS[1]) * up, ahead = HANDS[2] + (z - HANDS[2]) * up, c = Math.cos(yaw), s = Math.sin(yaw);
      return { at: [STANDS[0] + (c * x + s * ahead) * high, STANDS[1] + y * high, STANDS[2] + (c * ahead - s * x) * high], shine: Math.max(sparkAt(life), up), high, inStaff: up };
    },
  };
}
