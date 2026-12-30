// The leaves of the crown, all in one mesh. Each leaf knows when it lets go and
// where it comes to rest; the graphics chip moves it there.
import { DoubleSide, type Mesh } from 'three';
import { hex, shade } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { perCopy, placeMany, toGeometry } from '../../render/models.ts';
import type { Evening } from '../evening.ts';
import { leafClock, leavesOf, TALL_CROWN, WIDE_CROWN } from '../leaves.ts';
import { softMaterial, type Shared } from './materials.ts';

const TINTS = ['#f2a02c', '#e87b28', '#f6c445', '#d9552f', '#b9b53c'].map(hex);
/** Where leaves come to rest: to the sides, and to the front. */
const GRASS = { tall: { reach: 5.6, front: 12.7 }, wide: { reach: 11, front: 10.6 } } as const, ON_GRASS = 0.74;
/** On the grass the leaves lean on each other a little, so that they are not seen edge on. */
const PROPPED = 0.34;

const TOP = /* glsl */`
attribute vec3 aAt, aOut, aGround, aTint; attribute vec3 aLook;    // turn, size, progress at which it falls
uniform float uNow, uLead, uStood, uLasts, uFall; varying vec3 vTint;
/** Turns the leaf, which is modelled facing +y, so that it faces 'up'. */
mat3 facingTo(vec3 up, float turn) {
  vec3 side = normalize(abs(up.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : cross(vec3(0.0, 1.0, 0.0), up)), along = cross(side, up);
  float c = cos(turn), s = sin(turn);
  return mat3(side * c + along * s, up, along * c - side * s);
}
/** fallenAt() in ../leaves.ts. */
float fallen() { float start = aLook.z * uLasts; return clamp((uNow - start + (start <= uStood ? uLead : 0.0)) / uFall, 0.0, 1.0); }
mat3 leafTurn(float t) {
  float air = smoothstep(0.0, 0.10, t) * (1.0 - smoothstep(0.88, 1.0, t)), own = aLook.x * 7.0;
  vec3 up = normalize(mix(normalize(aOut), vec3(0.25 * sin(own), 1.0, ${PROPPED.toFixed(2)} + 0.25 * cos(own)), smoothstep(0.0, 0.5, t)));
  up = normalize(up + 0.07 * (1.0 - t) * vec3(sin(uTime * 1.7 + own), 0.0, cos(uTime * 1.3 + own)) + air * vec3(0.8 * sin(t * 17.0 + own), 0.0, 0.6 * cos(t * 13.0 + own)));
  return facingTo(up, aLook.x + 5.0 * t * step(0.001, t));
}
`;
const SHAPE = /* glsl */`
{
  float t = fallen(), air = sin(3.14159 * t);
  vec3 at = vec3(mix(aAt.x, aGround.x, smoothstep(0.0, 1.0, t)), mix(aAt.y, aGround.y, t * (0.45 + 0.55 * t)), mix(aAt.z, aGround.z, 1.0 - (1.0 - t) * (1.0 - t)));
  at += air * vec3(0.75 * sin(t * 14.0 + aLook.x * 7.0), 0.0, 0.35 * cos(t * 11.0 + aLook.x * 5.0));
  transformed = leafTurn(t) * (transformed * aLook.y * mix(1.0, ${ON_GRASS.toFixed(2)}, smoothstep(0.1, 0.9, t))) + at;
  vTint = aTint;
}
`;

const createClock = () => ({ uNow: { value: 0 }, uLead: { value: 0 }, uStood: { value: 0 }, uLasts: { value: 1 }, uFall: { value: 1 } });
type Clock = ReturnType<typeof createClock>;

function createCrown(leaf: Model, shared: Shared, kind: 'tall' | 'wide', clock: Clock): Mesh {
  const leaves = leavesOf(kind === 'tall' ? TALL_CROWN : WIDE_CROWN, GRASS[kind].reach, GRASS[kind].front), geometry = toGeometry(leaf);
  geometry.setAttribute('aAt', perCopy(leaves, 3, l => l.at)); geometry.setAttribute('aOut', perCopy(leaves, 3, l => l.out)); geometry.setAttribute('aGround', perCopy(leaves, 3, l => l.ground));
  geometry.setAttribute('aTint', perCopy(leaves, 3, l => shade(TINTS[l.tint]!, l.shade))); geometry.setAttribute('aLook', perCopy(leaves, 3, l => [l.turn, l.size, l.falls]));
  const mesh = placeMany(geometry, softMaterial(shared, {
    name: 'leaf', uniforms: clock, vertexTop: TOP, normal: 'objectNormal = leafTurn(fallen()) * objectNormal;', shape: SHAPE, fragmentTop: 'varying vec3 vTint;', color: 'diffuseColor.rgb = vColor.rgb * vTint; gloss = 0.12; glow = 0.05;',
  }, { side: DoubleSide }), leaves.length, { receives: true });
  for (let i = 0; i < leaves.length; i++) mesh.instanceMatrix.array.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], i * 16);
  return mesh;
}

export function createLeaves(models: ReadonlyMap<string, Model>, shared: Shared) {
  const clock = createClock(), leaf = models.get('leaf')!, tall = createCrown(leaf, shared, 'tall', clock), wide = createCrown(leaf, shared, 'wide', clock);
  return {
    meshes: [tall, wide],
    update(e: Evening): void {
      const { nowMs, leadMs, stoodAtMs, lastsMs, fallMs } = leafClock(e);
      clock.uNow.value = nowMs; clock.uLead.value = leadMs; clock.uStood.value = stoodAtMs; clock.uLasts.value = lastsMs; clock.uFall.value = fallMs;
      tall.visible = e.tall; wide.visible = !e.tall;
    },
  };
}
