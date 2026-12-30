// Every leaf and every blossom of the tree: 3600 places. Each lets go at a time
// of its own, sails down, lies on the paving, and disappears under the snow.
import { DoubleSide, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, Vector2, Vector3 } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import type { Vec3 } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import type { Life } from '../life.ts';
import { bloomAt, FALL, greenAt, LEAVES, PETALS, turnedAt, youngAt } from '../tree.ts';
import { BED_R } from './bed.ts';
import { SWAY, type Branch } from './branches.ts';
import { starMaterial, starShadow, type Dress, type Shared } from './materials.ts';
import { MIDDLE, TERRACE_R } from './terrace.ts';
import type { TreeSize } from './tree.ts';

const SEED = 8_101, JITTER = 0.062;
/** Which part of the places sits on twigs that have divided so often. */
const SHARES = [[0.07, 2, 3], [0.20, 4, 4], [0.50, 5, 5], [1, 6, 6]] as const;
const TOP = /* glsl */`
attribute vec3 aAt, aRoot, aLand; attribute vec4 aOwn; attribute vec2 aBorn;
uniform vec4 uClock;             // seconds: now, the lead of a pause, when it was paused, the whole timer
uniform vec2 uFall; uniform float uFalls, uGrown, uLies, uBig; uniform vec3 uTreeAt;
mat3 leafTurn; vec3 leafAt; float leafSize, leafGone;
void leaf() {
  float e = grown(aBorn.x), lets = mix(uFall.x, uFall.y, aBorn.y) * uClock.w, since = uClock.x - lets + (lets <= uClock.z ? uClock.y : 0.0);
  vec3 on = mix(aRoot, aAt, e) * uSize; on += sway(on);
  float away = distance(aLand.xy + uTreeAt.xz, vec2(${MIDDLE[0].toFixed(2)}, ${MIDDLE[2].toFixed(2)})), near = length(aLand.xy);
  bool past = away > ${(TERRACE_R - 0.36).toFixed(2)};                                                    // over the kerb and down into the clouds
  float t = uFalls * clamp(since / ((3.6 + 2.8 * aOwn.z) * (past ? 1.8 : 1.0)), 0.0, 1.0);
  vec3 ground = vec3(aLand.x, past ? -8.0 : near < ${BED_R.toFixed(2)} ? 0.24 - 0.12 * near : 0.012 + 0.02 * aOwn.z, aLand.y);
  float air = sin(3.14159 * min(1.0, t * 1.02)), w = aOwn.x * 40.0;
  leafAt = mix(on, ground, vec3(t, pow(t, 1.25), t)) + air * vec3(0.26 * sin(t * 13.0 + w), 0.07 * sin(t * 26.0 + w), 0.20 * cos(t * 11.0 + w));
  float a = aOwn.x * 6.2831853, f = aLand.z + air * 5.0 * (aOwn.y - 0.5) * t * 4.0;
  vec3 up = normalize(vec3(cos(a) * 0.95, 0.30 + aOwn.y, 0.55 + sin(a) * 0.95)), flat_ = vec3(0.22 * sin(w), 1.0, 0.22 * cos(w)), tumbles = vec3(sin(t * 17.0 + w), cos(t * 14.0 + w * 1.3), sin(t * 12.0 + w * 0.7));
  up = normalize(mix(mix(up, tumbles, smoothstep(0.0, 0.12, t)), flat_, smoothstep(0.86, 1.0, t)) + vec3(0.0, 0.0, 0.05 * sin(uTime * 2.2 + w) * (1.0 - t)));
  vec3 side = normalize(cross(vec3(sin(f), -0.4 * (1.0 - t), cos(f)), up)); leafTurn = mat3(side, up, cross(side, up));
  leafSize = uBig * (0.68 + 0.58 * aOwn.w) * smoothstep(aOwn.w * 0.45, aOwn.w * 0.45 + 0.55, uGrown) * smoothstep(0.55, 1.0, e) * (t >= 1.0 ? uLies : 1.0); leafGone = t;
}
`;
const PLACED = { normal: 'leaf(); objectNormal = leafTurn * objectNormal; vTint = vec3(aOwn.y, aOwn.z, fract(aOwn.x * 7.0)); vGone = leafGone;', shape: 'leaf(); transformed = leafAt + leafTurn * position * leafSize;' } as const;
const LEAF: Dress = {
  ...PLACED, name: 'leaf', vertexTop: `varying vec3 vTint; varying float vGone;${SWAY}${TOP}`,
  fragmentTop: 'uniform float uGreen, uTurned, uWither; varying vec3 vTint; varying float vGone;',
  /** Young green, the green of summer, then each turns in its own time to one of five colours of autumn. */
  color: /* glsl */`{
    vec3 young = mix(vec3(0.275, 0.745, 0.352), vec3(0.578, 0.914, 0.434), vTint.x), green = mix(vec3(0.075, 0.300, 0.070), vec3(0.360, 0.590, 0.105), vTint.x);
    float pick = vTint.y * 5.0;
    vec3 fall = pick < 1.0 ? vec3(0.807, 0.089, 0.013) : pick < 2.0 ? vec3(1.0, 0.407, 0.037) : pick < 3.0 ? vec3(0.539, 0.028, 0.023) : pick < 4.0 ? vec3(1.0, 0.645, 0.112) : vec3(0.888, 0.195, 0.021);
    vec3 c = mix(mix(young, green, uGreen), fall, smoothstep(vTint.z * 0.62, vTint.z * 0.62 + 0.38, uTurned));
    c = mix(c, vec3(0.196, 0.050, 0.040), uWither * vGone * 0.8);
    diffuseColor.rgb = c * vColor.r; own += diffuseColor.rgb * (0.06 + uGlowing * 0.85) * (1.0 - 0.6 * vGone); }`,
};
const BLOSSOM: Dress = {
  ...PLACED, name: 'blossom', vertexTop: `varying vec3 vTint; varying float vGone;${SWAY}${TOP}`,
  fragmentTop: 'uniform float uAgain; varying vec3 vTint; varying float vGone;',
  color: /* glsl */`{
    float pick = vTint.y * 4.0;
    vec3 c = pick < 1.0 ? vec3(1.0, 0.552, 0.730) : pick < 2.0 ? vec3(1.0, 0.807, 0.888) : pick < 3.0 ? vec3(0.931, 0.287, 0.509) : vec3(1.0, 0.672, 0.791);
    vec3 pale = pick < 1.0 ? vec3(1.0) : pick < 2.0 ? vec3(1.0, 0.694, 0.838) : pick < 3.0 ? vec3(1.0, 0.445, 0.672) : vec3(0.760, 0.896, 1.0);
    diffuseColor.rgb = mix(c, pale, uAgain) * mix(vec3(0.86, 0.45, 0.60), vec3(1.0), smoothstep(0.62, 1.0, vColor.r)); own += diffuseColor.rgb * (0.08 + uGlowing * 0.42) * (1.0 - 0.6 * vGone); }`,
};
/** Where every place sits in the tree, and where what falls from it comes to lie. */
function places(branches: readonly Branch[]): readonly InstancedBufferAttribute[] {
  const at = new Float32Array(LEAVES * 3), root = new Float32Array(LEAVES * 3), land = new Float32Array(LEAVES * 3), own = new Float32Array(LEAVES * 4), born = new Float32Array(LEAVES * 2), p = new Vector3();
  const sets = SHARES.map(([, low, high]) => branches.filter(b => b.depth >= low && b.depth <= high));
  for (let k = 0; k < LEAVES; k++) {
    const n = (i: number): number => randomAt(SEED + i, k), set = sets[SHARES.findIndex(([share]) => n(0) < share)]!, { line, depth } = set[Math.floor(n(1) * set.length)]!, along = (0.15 + 0.85 * n(2)) * (line.length - 1), i = Math.min(line.length - 2, Math.floor(along));
    p.lerpVectors(line[i]!, line[i + 1]!, along - i); at.set([p.x + (n(3) + n(4) - 1) * JITTER * 1.6, p.y + (n(5) + n(6) - 1) * JITTER * 1.6, p.z + (n(7) + n(8) - 1) * JITTER * 1.6], k * 3); root.set(line[0]!.toArray(), k * 3);
    const a = n(9) * Math.PI * 2, far = Math.abs(Math.sqrt(-2 * Math.log(1 - n(10) * 0.999)) * Math.cos(n(11) * 6.2832)) * 2.1 + 0.15;                // thickest under the tree, and the wind blows to the left
    land.set([Math.sin(a) * far - 0.7 - 0.5 * far * n(12), Math.cos(a) * far * 0.85 + 0.75, n(13) * 6.2832], k * 3); own.set([n(14), n(15), n(16), n(17)], k * 4); born.set([depth, (k + 0.5) / LEAVES], k * 2);
  }
  return [new InstancedBufferAttribute(at, 3), new InstancedBufferAttribute(root, 3), new InstancedBufferAttribute(land, 3), new InstancedBufferAttribute(own, 4), new InstancedBufferAttribute(born, 2)];
}
const NAMES = ['aAt', 'aRoot', 'aLand', 'aOwn', 'aBorn'] as const;

export function createLeaves(models: ReadonlyMap<string, Model>, branches: readonly Branch[], shared: Shared, size: TreeSize) {
  const spots = places(branches), common = { ...size, uClock: { value: [0, 0, 0, 1] }, uTreeAt: { value: new Vector3() } };
  const kind = (name: string, dress: Dress, { from, to }: { readonly from: number; readonly to: number }, big: number) => {
    const u = { uGrown: { value: 0 }, uFalls: { value: 1 }, uLies: { value: 1 }, uFall: { value: new Vector2(from, to) }, uBig: { value: big }, uGreen: { value: 0 }, uTurned: { value: 0 }, uWither: { value: 0 }, uAgain: { value: 0 } }, own = { ...dress, uniforms: { ...common, ...u } };
    const one = toGeometry(models.get(name)!), geometry = new InstancedBufferGeometry(); geometry.instanceCount = LEAVES; geometry.setIndex(one.index);
    for (const [key, attribute] of Object.entries(one.attributes)) geometry.setAttribute(key, attribute);
    NAMES.forEach((key, i) => geometry.setAttribute(key, spots[i]!));
    const mesh: Mesh = place(geometry, starMaterial(shared, own, { side: DoubleSide }), { casts: true, receives: true, shape: starShadow(shared, own) }); mesh.frustumCulled = false;
    return { mesh, u };
  };
  const leaves = kind('leaf', LEAF, FALL, 0.098), blossoms = kind('blossom', BLOSSOM, PETALS, 0.088);
  return {
    meshes: [leaves.mesh, blossoms.mesh],
    update(life: Life, treeAt: Vec3): void {
      const over = life.finaleMs > 0, { progress } = life, green = greenAt(life), young = youngAt(life);
      common.uClock.value = [life.elapsedMs, life.settleMs, life.stoodAtMs, life.durationMs].map(ms => ms / 1_000); common.uTreeAt.value.set(...treeAt);
      const l = leaves.u, b = blossoms.u;
      l.uGrown.value = Math.max(green, young); l.uGreen.value = green; l.uTurned.value = turnedAt(life); l.uWither.value = smoothstep(0.80, 0.92, progress); l.uLies.value = over ? 0 : 1 - smoothstep(0.88, 0.95, progress);
      b.uGrown.value = bloomAt(life); b.uFalls.value = over ? 0 : 1; b.uAgain.value = over ? 1 : 0; b.uLies.value = 1 - smoothstep(0.50, 0.60, progress);
      leaves.mesh.visible = !over && l.uGrown.value > 0 && progress < 0.95; blossoms.mesh.visible = b.uGrown.value > 0 && (over || progress < 0.60);
    },
  };
}
