// The food on the wall and in the paws, with its bites, and the great cheese under its dome.
import { DoubleSide, Group, InstancedBufferAttribute, Matrix4, ShaderMaterial, Vector3, Vector4, type Mesh } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { mix3, place, type Place } from '../../core/place.ts';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import type { Evening } from '../evening.ts';
import type { Morsel, Party } from '../family.ts';
import { CHEESE_CUT_MS, domeAway, domeUp, PIECES, goldAt } from '../finale.ts';
import { SHAPES } from '../food.ts';
import { TABLE, type House } from '../house.ts';
import { BITE_SPOTS, FOODS, IN_BOX, type Food } from '../story.ts';
import { shadowMaterial, softMaterial, type Shared } from './materials.ts';

/** Three on the wall, one with Barley, and a snack for everyone who is up. */
const MOST = IN_BOX + 10;
const FLESH: Partial<Record<Food, Rgb>> = { acorn: hex('#ffe6b4'), honey: hex('#ffb81f'), cupcake: hex('#f0bd74'), pie: hex('#c81f3c'), bun: hex('#f3cf94'), carrot: hex('#ffb057'), strawberry: hex('#ffb3a8'), corn: hex('#fff0c0') };
const PALE = hex('#fff0d8');

/** Everything above the line of bites is pressed down to it and drawn together, so that the food closes with a bitten edge. All foods share this shader. */
const BITES = {
  vertexTop: /* glsl */`
    attribute float aEaten; varying float vOver;
    uniform vec4 uBite;       // where the food ends and where the bites end; 1 eaten from below; 1 flat, like the pie
    float over(vec3 p) {
      bool flipped = uBite.z > 0.5, flat_ = uBite.w > 0.5;
      float along = flipped ? uBite.x - p.y : p.y, around = atan(p.x, flat_ ? 0.25 : p.z), turn = floor(aEaten * ${BITE_SPOTS.toFixed(1)} + 0.5) * 1.9;
      float line = mix(uBite.x, uBite.y, aEaten) + 0.055 - 0.13 * abs(sin(around * 2.0 + turn + (flat_ ? p.x * 4.0 : 0.0)));
      return aEaten > 0.001 ? along - line : -1.0;
    }`,
  normal: 'if (over(position) > 0.0) objectNormal = normalize(mix(objectNormal, vec3(0.0, uBite.z > 0.5 ? -1.0 : 1.0, 0.35), 0.8));',
  shape: /* glsl */`vOver = over(position);
    if (vOver > 0.0) {
      float inward = 1.0 / (1.0 + 3.2 * vOver);
      transformed.y += (uBite.z > 0.5 ? 1.0 : -1.0) * (vOver + 0.12 * smoothstep(0.0, 0.4, vOver));
      transformed.xz *= vec2(inward, uBite.w > 0.5 ? 1.0 : inward);
    }`,
  fragmentTop: 'varying float vOver; uniform vec3 uFlesh;',
  color: 'if (vOver > 0.0) { diffuseColor.rgb = uFlesh * (0.86 + 0.14 * smoothstep(0.0, 0.05, vOver)); gloss = 0.1; }',
} as const;

function createMorsels(models: ReadonlyMap<string, Model>, shared: Shared) {
  const matrix = new Matrix4(), kinds = new Map(FOODS.map(food => {
    const geometry = toGeometry(models.get(`food-${food}`)!), eaten = new InstancedBufferAttribute(new Float32Array(MOST), 1), { high, low, flip } = SHAPES[food];
    geometry.setAttribute('aEaten', eaten);
    const dress = { name: 'food', ...BITES, uniforms: { uBite: { value: new Vector4(high, low, flip ? 1 : 0, food === 'pie' ? 1 : 0) }, uFlesh: { value: new Vector3(...FLESH[food] ?? PALE) } } };
    return [food, { mesh: placeMany(geometry, softMaterial(shared, dress), MOST, { casts: true, receives: true, shape: shadowMaterial(shared, dress) }), eaten }];
  }));
  return {
    meshes: [...kinds.values()].map(k => k.mesh),
    update(morsels: readonly Morsel[]): void {
      for (const { mesh } of kinds.values()) mesh.count = 0;
      for (const m of morsels) {
        const { mesh, eaten } = kinds.get(m.food)!;
        if (mesh.count >= MOST) continue;
        eaten.setX(mesh.count, m.eaten);
        mesh.setMatrixAt(mesh.count++, toMatrix(matrix, m.place));
      }
      for (const { mesh, eaten } of kinds.values()) { mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = eaten.needsUpdate = true; }
    },
  };
}

/** Clear in the middle, bright at the edge. */
export function glassMaterial(tint: Rgb, strength: number, glow: { readonly value: number }): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { uTint: { value: new Vector3(...tint) }, uGlow: glow },
    vertexShader: `varying vec3 vNormal2, vEye;
      void main() {
        vec4 at = vec4(position, 1.0); vec3 n = normal;
        #ifdef USE_INSTANCING
          at = instanceMatrix * at; n = mat3(instanceMatrix) * n;
        #endif
        at = modelViewMatrix * at; vNormal2 = normalMatrix * n; vEye = -at.xyz; gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: `uniform vec3 uTint; uniform float uGlow; varying vec3 vNormal2, vEye;
      void main() {
        vec3 n = normalize(vNormal2), eye = normalize(vEye); n *= sign(dot(n, eye) + 0.0001);
        float edge = pow(1.0 - max(0.0, dot(n, eye)), 2.2), spot = smoothstep(0.955, 0.985, dot(n, normalize(vec3(-0.50, 0.55, 0.68))));
        float a = ${strength.toFixed(2)} * (0.10 + 0.75 * edge) + 0.55 * spot;
        gl_FragColor = vec4(mix(uTint, vec3(1.0), spot) * (0.55 + uGlow * 0.55), min(1.0, a));
        #include <colorspace_fragment>
      }`,
  });
}

const HANGS = [2.0, 3.6, 0.6] as const, TILT = -0.42, LIES = -1.45;
/** The dome lifts off the cheese, hangs in the air during the party and is laid on the grass. */
function domePlace(house: House, ms: number): Place {
  const [x, y, z] = house.table, up = domeUp(ms), away = domeAway(ms), wobble = 0.10 * Math.sin(ms / 700) * up * (1 - away);
  const air = mix3([x, y, z], [x + HANGS[0], y + HANGS[1] + wobble, z + HANGS[2]], up);
  return place(mix3(air, house.domeOnGrass, away), 0, TABLE, TILT * up + (LIES - TILT) * away + 0.04 * wobble);
}

export function createFeast(models: ReadonlyMap<string, Model>, shared: Shared, daylight: { readonly value: number }) {
  const group = new Group(), matrix = new Matrix4(), plain = softMaterial(shared, { name: 'plain' }), geometry = (name: string) => toGeometry(models.get(name)!);
  const morsels = createMorsels(models, shared), golden = { value: 0 }, wedges = placeMany(geometry('wedge'), plain, PIECES, { casts: true, receives: true });
  const rich = softMaterial(shared, { name: 'cheese', uniforms: { uGolden: golden }, fragmentTop: 'uniform float uGolden;', color: 'glow = 0.02 + 0.10 * uGolden;' });
  const table = put(geometry('table'), plain, { casts: true, receives: true }), whole = put(geometry('cheese'), rich, { casts: true, receives: true }), late = put(geometry('cheese-late'), rich, { casts: true, receives: true });
  const glass = put(geometry('dome'), glassMaterial(hex('#d8f4ff'), 0.62, daylight)), brass = put(geometry('dome-brass'), plain, { casts: true });
  glass.renderOrder = 15;
  const still: readonly Mesh[] = [table, whole, late], dome: readonly Mesh[] = [glass, brass];
  for (const mesh of [...still, ...dome]) mesh.matrixAutoUpdate = false;
  group.add(...morsels.meshes, wedges, ...still, ...dome);
  return {
    group,
    update(e: Evening, house: House, party: Party): void {
      const cut = e.finaleMs >= CHEESE_CUT_MS;
      morsels.update(party.morsels);
      party.wedges.forEach((p, i) => wedges.setMatrixAt(i, toMatrix(matrix, p)));
      wedges.count = party.wedges.length; wedges.visible = wedges.count > 0; wedges.instanceMatrix.needsUpdate = true;
      toMatrix(matrix, place(house.table, 0, TABLE)); whole.visible = !cut; late.visible = cut;
      for (const mesh of still) mesh.matrix.copy(matrix);
      toMatrix(matrix, domePlace(house, e.finaleMs));
      for (const mesh of dome) mesh.matrix.copy(matrix);
      golden.value = Math.max(goldAt(e), smoothstep(0.2, 1, domeUp(e.finaleMs)) * (1 - domeAway(e.finaleMs)));
    },
  };
}
