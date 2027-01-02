// The road through time: a stone for every fifth part of a second, a star on every
// fifth, and golden gates. What he has ridden over comes loose and floats away.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, Matrix4, ShaderMaterial, Vector3 } from 'three';
import { clamp01, lerp, smoothstep } from '../../core/ease.ts';
import { mix3, type Vec3 } from '../../core/place.ts';
import { cross3, plus, unit3, type Way } from '../../core/rig.ts';
import { randomAt } from '../../core/rng.ts';
import type { Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { TILES } from '../../render/tiles.ts';
import type { Life } from '../life.ts';
import { LIGHTS, type Light } from '../light.ts';
import { AGES, endAhead, gatesBetween, metres, SPEED, STONE, STONES_PER_SECOND, tenthOf } from '../story.ts';
import { BEHIND, FAR, narrowed, risen, wayAt, wayOfRoad } from '../way.ts';
import { HAZE, riderMaterial, tell, type Dress, type Shared } from './materials.ts';

/** The line of the road, looked up instead of calculated for every stone. */
interface Spot { readonly at: Vec3; readonly way: Way }
const FINE = 2, SPOTS: readonly Spot[] = Array.from({ length: (FAR - BEHIND) * FINE + 1 }, (_, i) => { const s = BEHIND + i / FINE; return { at: wayAt(s), way: wayOfRoad(s) }; });
export function roadAt(s: number): Spot {
  const x = Math.min(SPOTS.length - 1.001, Math.max(0, (s - BEHIND) * FINE)), k = Math.floor(x), a = SPOTS[k]!, b = SPOTS[k + 1]!, t = x - k;
  return { at: mix3(a.at, b.at, t), way: [mix3(a.way[0], b.way[0], t), mix3(a.way[1], b.way[1], t), mix3(a.way[2], b.way[2], t)] };
}

// ── surfaces ────────────────────────────────────────────────────────────────
/** uv.x says what a point is made of: gold, stone in the colour of the age, light in the colour of the age. */
const PAINT = /* glsl */`
{
  float gone = vTold.y * 1.25 - 0.25 * tile(vLocal.xz * 1.1 + vLocal.y).b - 0.9 * tile(vLocal.xy * 0.9 + vLocal.z * 1.3).b * vTold.y; if (gone > 0.55) discard;
  float b = beyond(vWorld), far = smoothstep(30.0, 72.0, length(vViewPosition)); bool isBeyond = b > 0.0; vec3 stone = isBeyond ? uRoadBeyond : uRoadHere, edge = isBeyond ? uEdgeBeyond : uEdgeHere;
  if (vPart > 1.5) { own += edge * vColor.rgb * (1.15 + 2.2 * vTold.x); diffuseColor.rgb *= 0.0; glow = 0.0; }
  else if (vPart > 0.5) {
    vec2 q = vLocal.xz * vec2(0.9, 1.3) + vTold.z * 13.0; vec4 grain = tile(q); float vein = smoothstep(0.50, 0.72, tile(q * 0.8 + 3.0).g) * (1.0 - far);
    diffuseColor.rgb = stone * vColor.rgb * (0.78 + 0.46 * grain.b) * (0.90 + 0.20 * vTold.z) * (1.0 - 0.35 * vein); gloss = 0.42; own += stone * uRim * 0.05 + edge * vTold.x * 0.16;
  } else { diffuseColor.rgb = mix(diffuseColor.rgb, stone * 1.3, far * vFlat); gloss = mix(gloss, 0.45, far * vFlat); own += vec3(1.0, 0.63, 0.20) * vTold.x * 0.35; }
  own += waveLight(b) * 0.7 + edge * 2.4 * smoothstep(0.34, 0.55, gone) * step(0.001, vTold.y);
}
`;
const DRESS = (uniforms: NonNullable<Dress['uniforms']>): Dress => ({
  name: 'road', uniforms, vertexTop: 'attribute vec3 aTold; varying vec3 vTold, vLocal; varying float vPart, vFlat;', shape: 'vTold = aTold; vLocal = position; vPart = floor(uv.x * 4.0 + 0.5); vFlat = step(0.9, normal.y) * step(abs(position.y), 0.03);',
  fragmentTop: 'uniform vec3 uRoadHere, uRoadBeyond, uEdgeHere, uEdgeBeyond; varying vec3 vTold, vLocal; varying float vPart, vFlat;', color: PAINT,
});
/** Light stands in every gate like a thin veil; in a great one shimmers the age that lies behind it. Every gate brings its own colour, so that nothing changes when he rides through. */
const VEIL_VERTEX = /* glsl */`
attribute vec3 aTold, aHue; varying vec3 vTold, vHue, vAt; varying vec2 vDisc;
void main() { vTold = aTold; vHue = aHue; vDisc = position.xy; vec4 at = modelMatrix * instanceMatrix * vec4(position, 1.0); vAt = at.xyz; gl_Position = projectionMatrix * viewMatrix * at; }
`;
const VEIL = /* glsl */`
uniform float uTime; varying vec3 vTold, vHue, vAt; varying vec2 vDisc;
${TILES}${HAZE}
vec3 seen(vec3 c) { return sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb; }
void main() {
  float r = length(vDisc), a = atan(vDisc.x, vDisc.y), rim = smoothstep(0.40, 1.0, r), mist = tile(vec2(a * 2.546 + uTime * 0.25, r * 2.4 - uTime * 0.5)).b, whirl = tile(vec2(a * 1.273 + r * 2.0 - uTime * 0.35, r * 1.6)).b;
  vec3 c = seen(vHue * pow(rim, 2.2) * (0.25 + 0.75 * mist)) * mix(1.0, 0.35, vTold.x) + seen(vHue * (0.16 + 0.55 * smoothstep(0.42, 0.68, whirl) + 0.5 * pow(rim, 3.0))) * vTold.z;
  float fade = (1.0 - vTold.y) * (1.0 - thickAt(vAt)) * smoothstep(1.0, 0.97, r); gl_FragColor = vec4(min(c, vec3(1.0)) * fade * 0.62, 1.0);
}
`;
function disc(): BufferGeometry {
  const at = [0, 0, 0], index: number[] = [], RINGS = 48;
  for (let i = 0; i <= RINGS; i++) { const a = i / RINGS * 2 * Math.PI; at.push(Math.sin(a), Math.cos(a), 0); if (i) index.push(0, i, i + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setIndex(index);
  return g;
}

// ── where everything is ─────────────────────────────────────────────────────
/** Stones begin to come loose right behind the hind hooves, and are gone when they have left the picture. */
const LOOSE_FROM = -1.4, LOOSE_OVER = 7, GONE_FROM = -8, GONE_AT = -24;
/** Radius of a gate, how high its middle stands, and how much larger a great one is. */
const RING = 3.7, MIDDLE = 2.5, GREAT = 1.16, GATE_GONE_AT = -9;
const M = new Matrix4();
type Told = readonly [pulse: number, gone: number, own: number];
interface Row { readonly mesh: InstancedMesh; readonly told: InstancedBufferAttribute }
function write({ mesh, told }: Row, i: number, at: Vec3, [x, y, z]: Way, size: Vec3, [a, b, c]: Told): void {
  mesh.setMatrixAt(i, M.set(x[0] * size[0], y[0] * size[1], z[0] * size[2], at[0], x[1] * size[0], y[1] * size[1], z[1] * size[2], at[1], x[2] * size[0], y[2] * size[1], z[2] * size[2], at[2], 0, 0, 0, 1)); told.setXYZ(i, a, b, c);
}
function finish({ mesh, told }: Row, count: number): void { mesh.count = count; mesh.visible = count > 0; mesh.instanceMatrix.needsUpdate = true; told.needsUpdate = true; }

/** Where a stone is, `s` metres ahead. Loose stones rise, turn and drift, each in its own way. */
function stoneAt(n: number, s: number, seconds: number): { readonly at: Vec3; readonly way: Way; readonly wide: number; readonly told: Told } {
  const { at, way } = roadAt(s), loose = clamp01((LOOSE_FROM - s) / LOOSE_OVER) ** 1.4, r = (k: number): number => randomAt(4_111 + k, n) - 0.5, pulse = Math.exp(-((Math.max(0, s) / 2.2) ** 2)) * Math.exp(Math.min(0, s) / 5);
  const born = risen(s), low = -3 * (1 - born) ** 2, told: Told = [pulse, smoothstep(GONE_FROM, GONE_AT, s), r(5) + 0.5];
  if (loose <= 0) return { at: plus(at, way[1], low), way, wide: narrowed(s), told };
  const x = unit3(plus(plus(way[0], way[1], r(0) * 0.9 * loose), way[2], r(1) * 0.7 * loose)), z = unit3(plus(way[2], way[1], r(2) * 0.9 * loose)), y = unit3(cross3(z, x)), rise = loose * (0.15 + 2.6 * (r(3) + 0.5) ** 2) + 0.10 * loose * Math.sin(seconds * 1.1 + n);
  return { at: plus(plus(at, way[1], rise), way[0], r(4) * 1.6 * loose), way: [x, y, cross3(x, y)], wide: 1, told };
}
/** A gate that is in the picture, for lights and sparks around it. */
export interface Standing { readonly s: number; readonly at: Vec3; readonly way: Way; readonly radius: number; readonly age: number; /** What shimmers in it. */ readonly hue: Rgb }

export function createRoad(models: ReadonlyMap<string, Model>, shared: Shared) {
  const u = { uRoadHere: { value: new Vector3() }, uRoadBeyond: { value: new Vector3() }, uEdgeHere: { value: new Vector3() }, uEdgeBeyond: { value: new Vector3() } }, group = new Group(), material = riderMaterial(shared, DRESS(u), { side: DoubleSide });
  const row = (geometry: BufferGeometry, count: number, look = material): Row => {
    const told = new InstancedBufferAttribute(new Float32Array(count * 3), 3).setUsage(DynamicDrawUsage); geometry.setAttribute('aTold', told);
    const mesh = placeMany(geometry, look as typeof material, count, { receives: look === material }); mesh.instanceMatrix.setUsage(DynamicDrawUsage); group.add(mesh);
    return { mesh, told };
  };
  const part = (name: string): BufferGeometry => { const m = models.get(`road-${name}`); if (!m) throw new Error(`There is no model "road-${name}"`); return toGeometry(m); };
  const SEEN = Math.ceil((FAR - BEHIND) / STONE) + 2, GATES = 12, stones = row(part('stone'), SEEN), stars = row(part('starstone'), SEEN), gates = row(part('gate'), GATES), end = row(part('face'), 1);
  const veil = row(disc(), GATES, new ShaderMaterial({ vertexShader: VEIL_VERTEX, fragmentShader: VEIL, side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTime: shared.uTime, uTiles: shared.uTiles, uHaze: shared.uHaze, uThick: shared.uThick, uMist: shared.uMist, uMistHues: shared.uMistHues, uStar: shared.uStar, uStarHue: shared.uStarHue } }) as unknown as typeof material);
  veil.mesh.renderOrder = 16;
  const hues = new InstancedBufferAttribute(new Float32Array(GATES * 3), 3).setUsage(DynamicDrawUsage); veil.mesh.geometry.setAttribute('aHue', hues);

  function setStones(life: Life): void {
    const last = Math.round(life.durationMs / 1_000 * STONES_PER_SECOND) - 1, from = Math.ceil((life.behind + BEHIND) / STONE), to = Math.min(last, Math.floor((life.behind + FAR) / STONE));
    let plain = 0, star = 0;
    for (let n = from; n <= to; n++) { const isStar = n % STONES_PER_SECOND === 0, { at, way, wide, told } = stoneAt(n, n * STONE - life.behind, life.seconds); write(isStar ? stars : stones, isStar ? star++ : plain++, at, way, [wide, 1, 1], isStar ? told : [told[0] * 0.25, told[1], told[2]]); }
    finish(stones, plain); finish(stars, star);
  }
  function setGates(life: Life, size: number): readonly Standing[] {
    const MS = 1_000 / SPEED, standing = gatesBetween(life.durationMs, (life.behind + GATE_GONE_AT) * MS, (life.behind + FAR) * MS).slice(0, GATES).map(({ ms, age }): Standing => {
      const s = metres(ms) - life.behind, { at, way } = roadAt(s), big = size ** 0.8 * (age ? GREAT : 1);
      return { s, at: plus(at, way[1], MIDDLE * big), way, radius: RING * big, age, hue: age ? LIGHTS[age]!.sky0 : LIGHTS[Math.min(AGES - 1, Math.floor(ms / tenthOf(life)))]!.edge };
    });
    standing.forEach(({ s, at, way, radius, age, hue }, i) => {
      const k = radius / RING * risen(s), gone = smoothstep(-0.4, GATE_GONE_AT, s), veiled = lerp(1, 0.22, smoothstep(17, 3, s)), told: Told = [age ? 0.5 : 0.12, gone, age ? 1 : 0], near = lerp(1, 1.10, gone);
      write(gates, i, at, way, [k * near, k * near, k], told); write(veil, i, at, way, [RING * 0.86 * k, RING * 0.86 * k, k], [smoothstep(17, 3, s), gone, age ? veiled : 0]); hues.setXYZ(i, ...hue);
    });
    finish(gates, standing.length); finish(veil, standing.length); hues.needsUpdate = true;
    return standing;
  }
  return {
    group,
    /** Gives back the gates that stand on the road. `here` and `beyond`: the light on both sides of the wave. */
    update(life: Life, here: Light, beyond: Light, size: number): readonly Standing[] {
      tell(u.uRoadHere, here.road); tell(u.uRoadBeyond, beyond.road); tell(u.uEdgeHere, here.edge); tell(u.uEdgeBeyond, beyond.edge);
      setStones(life);
      const ahead = endAhead(life), shown = ahead < FAR - 2;
      if (shown) { const { at, way } = roadAt(ahead), k = 1.15 * risen(ahead); write(end, 0, at, way, [k, k, k], [0.25 * smoothstep(0, 700, life.finaleMs), 0, 0.5]); }
      finish(end, shown ? 1 : 0);
      return setGates(life, size);
    },
  };
}
