// The hollow oak with its shelves and beds, the clearing in front of it, and the small things that hang and stand there.
import { Color, DoubleSide, Group, IcosahedronGeometry, Matrix4, Quaternion, Vector3, type InstancedMesh } from 'three';
import { createRng } from '../../core/rng.ts';
import { hex, mix } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, placeMany, toGeometry } from '../../render/models.ts';
import { NOISE } from '../../render/noise.ts';
import { cushionSize } from '../barley.ts';
import type { Evening } from '../evening.ts';
import type { Party } from '../family.ts';
import { BED, type House } from '../house.ts';
import { KIN } from '../story.ts';
import { glassMaterial } from './food.ts';
import { glsl, softMaterial, type Shared } from './materials.ts';
import { CREAM, PATCH, sharesMaterial, withShares } from './mice.ts';

const INNER = hex('#b9794a'), DEEP = hex('#6d3f27'), PALE = hex('#f0c98f'), RING = hex('#c98d52'), CRUMB = [hex('#c07a34'), hex('#ffe6b4')] as const;
/** Upright boards with their grain. */
const BOARDS = /* glsl */`
{
  float across = vPoint.x / 0.62, board = floor(across), edge = abs(across - floor(across + 0.5));
  float tone = 0.28 + 0.45 * soft(vec2(vPoint.x * 5.0 + board * 9.0, vPoint.y * 0.5)) + 0.25 * fract(board * 0.37) + 0.12 * (soft(vec2(vPoint.x * 30.0, vPoint.y * 1.6)) - 0.5) + 0.8 * (1.0 - smoothstep(0.03, 0.06, edge));
  diffuseColor.rgb = vColor.rgb * mix(${glsl(INNER)}, ${glsl(DEEP)}, clamp(tone, 0.0, 1.0)); gloss = 0.10;
}`;
/** Year rings on the sawn edge: vPoint.x runs across it, vPoint.y along it. */
const RINGS = /* glsl */`
{
  float wave = sin(19.0 * pow(max(vPoint.x, 0.0), 1.4) + 5.0 * soft(vec2(vPoint.y * 0.55, vPoint.x * 1.5)));
  float line = 0.5 + 0.5 * wave;
  diffuseColor.rgb = vColor.rgb * mix(${glsl(PALE)}, ${glsl(RING)}, 0.8 * line * line * smoothstep(0.02, 0.10, vPoint.x)); gloss = 0.14;
}`;
const BLADES = 1_300, CRUMBS = 360, BED_FOOT = [2.04, 0.26, 0] as const, JAR_SIZE = 0.95, BASKET = 0.82, ROPE_FROM = 1.5 * BASKET;

/** Path of trodden earth, as in art/larder/oak.py: half width, and how much wider per step to the front. */
const PATHS = { tall: [2.6, 0.10], wide: [6.3, 0.06] } as const;

function createGrass(blade: Model, shared: Shared, kind: 'tall' | 'wide'): InstancedMesh {
  const { next: rng } = createRng(kind === 'tall' ? 7 : 8), [half, wider] = PATHS[kind], reach = kind === 'tall' ? 8.5 : 17, front = kind === 'tall' ? 17 : 12;
  const mesh = placeMany(toGeometry(blade), softMaterial(shared, { name: 'grass', shape: 'transformed.x += position.y * 0.16 * sin(uTime * 1.3 + instanceMatrix[3].x * 0.9 + instanceMatrix[3].z * 0.5);', normal: 'objectNormal = vec3(0.0, 1.0, 0.0);', color: 'gloss = 0.0;' }, { side: DoubleSide }), BLADES, { receives: true });
  const matrix = new Matrix4(), turn = new Quaternion(), up = new Vector3(0, 1, 0);
  for (let i = 0; i < BLADES; i++) {
    const z = 1.6 + (front - 1.6) * rng(), side = rng() < 0.5 ? -1 : 1, edge = half + wider * z + 0.5 * side * Math.sin(z * 0.35), from = Math.max(edge * (0.86 + 0.2 * rng()), z < 3.4 ? (kind === 'tall' ? 5 : 8.2) : 0);
    const x = side * (from + (reach - from) * rng() ** 1.3), size = (0.55 + 0.75 * rng()) * (0.8 + 0.3 * rng());
    mesh.setMatrixAt(i, matrix.compose(new Vector3(x, -0.02, z), turn.setFromAxisAngle(up, (rng() - 0.5) * 2.2), new Vector3(1.5 * size, size, size)));
  }
  return mesh;
}

/** One of the two houses with its clearing. */
function createOak(models: ReadonlyMap<string, Model>, shared: Shared, kind: 'tall' | 'wide'): Group {
  const group = new Group(), part = (name: string) => toGeometry(models.get(`${kind}-${name}`)!), both = { casts: true, receives: true };
  const point = (from: string) => ({ vertexTop: 'varying vec2 vPoint;', shape: `vPoint = ${from};`, fragmentTop: `varying vec2 vPoint;${NOISE}` });
  group.add(
    put(part('house'), softMaterial(shared, { name: 'plain' }), both), put(part('ground'), softMaterial(shared, { name: 'plain' }), { receives: true }),
    put(part('wall'), softMaterial(shared, { name: 'wall', ...point('position.xy'), color: BOARDS }), { receives: true }),
    put(part('cut'), softMaterial(shared, { name: 'cut', ...point('uv'), color: RINGS }), both), createGrass(models.get('blade')!, shared, kind),
  );
  return group;
}

/** Mattresses and quilts: a box becomes a bed when it is empty. */
function createBeds(models: ReadonlyMap<string, Model>, shared: Shared) {
  const pads = placeMany(toGeometry(models.get('mattress')!), softMaterial(shared, { name: 'plain' }), KIN.length, { casts: true, receives: true });
  const quilts = placeMany(toGeometry(models.get('quilt')!), sharesMaterial(shared, 'cloth', PATCH), KIN.length, { casts: true, receives: true }), paint = withShares(quilts, KIN.length);
  KIN.forEach(({ cloth }, k) => paint(k, hex(cloth), CREAM));
  const matrix = new Matrix4();
  return {
    meshes: [pads, quilts],
    update(house: House, { beds }: Party): void {
      beds.forEach(({ made, quilt }, k) => {
        const [x, y, z] = house.boxes[k]!, s = BED * Math.max(made, 0.0001), drawn = Math.max(quilt, 0.0001);
        pads.setMatrixAt(k, matrix.makeScale(BED * Math.max(0.0001, Math.min(1, made * 1.3)), s, BED).setPosition(x, y, z));
        quilts.setMatrixAt(k, matrix.makeScale(BED * drawn, BED * Math.min(1, 0.3 + drawn), BED * Math.min(1, drawn * 3)).setPosition(x + BED_FOOT[0] * BED, y + BED_FOOT[1] * BED, z + BED_FOOT[2]));
      });
      pads.instanceMatrix.needsUpdate = quilts.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Crumbs gather in front of Barley in the course of the evening. */
function createCrumbs(shared: Shared) {
  const mesh = placeMany(new IcosahedronGeometry(1, 0), softMaterial(shared, { name: 'crumb' }, { vertexColors: false }), CRUMBS, { receives: true });
  const { next: rng } = createRng(31), spots = Array.from({ length: CRUMBS }, () => ({ around: rng() * 2 * Math.PI, far: 0.4 + 2.1 * Math.sqrt(rng()), size: 0.045 + 0.050 * rng(), shade: rng() })), matrix = new Matrix4();
  spots.forEach(({ shade }, i) => mesh.setColorAt(i, new Color().setRGB(...mix(CRUMB[0], CRUMB[1], shade))));
  return {
    mesh,
    update({ progress }: Evening, house: House): void {
      const [x, , z] = house.barley.at;
      spots.forEach(({ around, far, size }, i) => mesh.setMatrixAt(i, matrix.makeScale(size, size * 0.8, size).setPosition(x + 0.9 + Math.sin(around) * far * 1.25, 0.03, z + 2.0 + Math.cos(around) * far * 0.75)));
      mesh.count = Math.floor(progress * CRUMBS); mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

/** Lanterns, ladder, the basket on its rope, and the cushion for the night. */
function createProps(models: ReadonlyMap<string, Model>, shared: Shared, daylight: { readonly value: number }) {
  const plain = softMaterial(shared, { name: 'plain' }), one = (name: string) => put(toGeometry(models.get(name)!), plain, { casts: true, receives: true });
  const ladder = one('ladder'), basket = one('basket'), rope = one('rope'), cushion = one('cushion'), jars = placeMany(toGeometry(models.get('jar')!), glassMaterial(hex('#ffe9b8'), 0.75, daylight), 2), matrix = new Matrix4();
  basket.scale.setScalar(BASKET); jars.renderOrder = 15;
  return {
    meshes: [ladder, basket, rope, cushion, jars],
    update(e: Evening, house: House, { basket: [x, y, z] }: Party): void {
      const size = cushionSize(e.finaleMs);
      ladder.position.set(...house.ladder); basket.position.set(x, y, z);
      rope.position.set(x, y + ROPE_FROM, z); rope.scale.set(1, Math.max(0.1, house.lift.ceiling - y - ROPE_FROM), 1);
      cushion.position.set(...house.cushion); cushion.scale.setScalar(Math.max(size, 0.0001)); cushion.visible = size > 0.001;
      house.jars.forEach((at, k) => jars.setMatrixAt(k, matrix.makeScale(JAR_SIZE, JAR_SIZE, JAR_SIZE).setPosition(...at)));
      jars.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createHouse(models: ReadonlyMap<string, Model>, shared: Shared, daylight: { readonly value: number }) {
  const group = new Group(), tall = createOak(models, shared, 'tall'), wide = createOak(models, shared, 'wide'), beds = createBeds(models, shared), crumbs = createCrumbs(shared), props = createProps(models, shared, daylight);
  group.add(tall, wide, ...beds.meshes, crumbs.mesh, ...props.meshes);
  return {
    group,
    update(e: Evening, house: House, party: Party): void {
      tall.visible = e.tall; wide.visible = !e.tall;
      beds.update(house, party); crumbs.update(e, house); props.update(e, house, party);
    },
  };
}
