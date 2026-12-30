// Coins by the thousand. Each coin is placed by the graphics chip itself, so
// that a heap that shrinks all the time costs nothing on the main processor.
import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from 'three';
import { hex } from '../../render/color.ts';
import type { Coin } from '../heap.ts';
import { glsl, nightMaterial, type Dress, type Shared } from './materials.ts';

const GOLD = hex('#ffc53d'), PALE = hex('#ffe08a'), AMBER = hex('#e08a1e');
const SIDES = 8, THICK = 0.13, INNER = 0.82;

/** Raised rim, sunken middle: painted, so that a coin needs only a few triangles. */
export const COIN_FACE = /* glsl */`
{
  float r = length(vFace.xz), rim = smoothstep(0.66, 0.72, r), groove = smoothstep(0.58, 0.64, r) * (1.0 - rim);
  diffuseColor.rgb = mix(mix(${glsl(GOLD)}, ${glsl(PALE)}, rim), ${glsl(AMBER)}, max(groove, 0.8 * smoothstep(0.90, 1.0, r))) * vTone;
  gloss = 0.94;
  own += vec3(1.0, 0.86, 0.55) * pow(max(0.0, sin(uTime * 0.9 + vTone * 331.0)), 90.0) * 0.9;
}
`;

/** The upper half of a coin: all that is seen of one that lies on the heap. */
function coinTop(): BufferGeometry {
  const position: number[] = [], normal: number[] = [], index: number[] = [];
  const ring = (r: number, y: number, up: number) => {
    for (let i = 0; i < SIDES; i++) { const a = i / SIDES * 2 * Math.PI; position.push(Math.sin(a) * r, y, Math.cos(a) * r); normal.push(Math.sin(a) * (1 - up), up, Math.cos(a) * (1 - up)); }
  };
  ring(INNER, THICK, 1); ring(INNER, THICK, 0.55); ring(1, 0, 0.55);
  for (let i = 1; i < SIDES - 1; i++) index.push(0, i, i + 1);
  for (let i = 0; i < SIDES; i++) { const j = (i + 1) % SIDES; index.push(SIDES + i, 2 * SIDES + i, 2 * SIDES + j, SIDES + i, 2 * SIDES + j, SIDES + j); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(position), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3));
  g.setIndex(index);
  return g;
}

export interface Field {
  readonly name: string;
  readonly coins: readonly Coin[];
  /** GLSL functions `vec3 coinAt(vec2 at)` and `vec3 coinUp(vec2 at)` for places given as parts of the radius. */
  readonly ground: string;
  readonly uniforms?: Dress['uniforms'];
}
/** Loose coins that lie on something. `uShown`: the part of them that is still there. */
export function createCoins(shared: Shared, { name, coins, ground, uniforms = {} }: Field) {
  const top = coinTop(), geometry = new InstancedBufferGeometry(), uShown = { value: 1 };
  geometry.setAttribute('position', top.getAttribute('position')); geometry.setAttribute('normal', top.getAttribute('normal')); geometry.setIndex(top.getIndex());
  const each = (size: number, read: (c: Coin) => readonly number[]) => new InstancedBufferAttribute(new Float32Array(coins.flatMap(c => [...read(c)])), size);
  geometry.setAttribute('aAt', each(4, c => [...c.at, ...c.lean])); geometry.setAttribute('aCoin', each(4, c => [c.size, c.rank, c.spin, c.tone]));
  geometry.instanceCount = coins.length;
  const mesh = new Mesh(geometry, nightMaterial(shared, {
    name: `coins-${name}`, uniforms: { ...uniforms, uShown },
    vertexTop: `attribute vec4 aAt, aCoin; uniform float uShown; varying vec3 vFace; varying float vTone;\n${ground}`,
    normal: `vec3 coinY = normalize(coinUp(aAt.xy) + vec3(aAt.z, 0.0, aAt.w));
      vec3 coinX = normalize(cross(vec3(cos(aCoin.z), 0.0, sin(aCoin.z)), coinY)), coinZ = cross(coinX, coinY);
      mat3 coinTurn = mat3(coinX, coinY, coinZ);
      objectNormal = coinTurn * normal;`,
    shape: `vFace = position; vTone = aCoin.w;
      transformed = coinAt(aAt.xy) + coinTurn * position * aCoin.x * clamp((uShown - aCoin.y) * 260.0, 0.0, 1.0);`,
    fragmentTop: 'varying vec3 vFace; varying float vTone;', color: COIN_FACE,
  }, { vertexColors: false }));
  mesh.frustumCulled = false; mesh.receiveShadow = true;
  return { mesh, uShown };
}
