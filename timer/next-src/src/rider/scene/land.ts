// What stands on the land. Every kind of thing is one mesh that is drawn many times;
// only the ages that can be seen are placed, and the wave of time cuts each of them
// where it runs, so a tower turns into a chimney from its foot upwards.
import { DoubleSide, Group, InstancedBufferAttribute, DynamicDrawUsage, Matrix4, type InstancedMesh, type Mesh } from 'three';
import type { Model } from '../../render/glb.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import { CHANCE } from '../../render/noise.ts';
import type { Change } from '../flow.ts';
import { LAND, landmarkAt, LANDMARKS, stands, type Kind } from '../land.ts';
import type { Life } from '../life.ts';
import { AGES, tenthOf } from '../story.ts';
import { riderMaterial, type Dress, type Shared } from './materials.ts';

/** Kinds of surface; numbers as in art/rider/stock.py. */
const KINDS = /* glsl */`
const float WINDOWS = 1.0, BRICK = 2.0, LEAF = 3.0, FALL = 4.0, LAVA = 5.0, ICE = 6.0, CLOTH = 7.0, STONE = 8.0, TILE_ = 9.0, SMOKE = 10.0, JELLY = 11.0;
varying vec3 vLocal, vTurn; varying vec4 vTold; varying float vKind, vAlong, vAcross;
bool isKind(float k) { return abs(vKind - k) < 0.4; }
`;
/** Trees and weeds sway from their foot, wings beat, jellies breathe, smoke curls upwards. */
const MOVING = /* glsl */`
uniform vec4 uSway;              // metres at the top, height of the model, beating of wings, breathing
void told() { float x = uv.x * 12.0; vKind = floor(x + 0.5); vAcross = (x - vKind) / 0.3; vAlong = uv.y; vLocal = position; }
vec3 moving(vec3 p, float chance) {
  float high = clamp(p.y / uSway.y, 0.0, 1.0), a = chance * 40.0, bend = uSway.x * high * high;
  p.x += bend * sin(uTime * 1.1 + a + high * 1.6); p.z += bend * 0.6 * sin(uTime * 0.83 + a * 1.7 + high * 2.1);
  p.y += uSway.z * abs(p.x) * sin(uTime * 4.6 + a - abs(p.x) * 0.35);
  p.xz *= 1.0 + uSway.w * sin(uTime * 2.1 + a - p.y * 0.9);
  if (isKind(LEAF) || isKind(CLOTH)) p += vec3(0.05, 0.03, 0.05) * (isKind(CLOTH) ? 3.0 * vAlong : 1.0) * sin(uTime * vec3(2.3, 2.9, 1.9) + a + p.yzx * 1.7);
  if (isKind(SMOKE)) p.xz += vec2(0.35, 0.22) * vAlong * sin(uTime * vec2(0.7, 0.55) + a + vAlong * 5.0);
  return p;
}
`;
const PAINT_TOP = /* glsl */`
${KINDS}${CHANCE}
/** Lit windows in a grid; far away they melt into an even glow. */
vec3 windowsAt(vec3 p, vec3 turn, float seed) {
  vec2 q = vec2(abs(turn.x) > abs(turn.z) ? p.z : p.x, p.y) / vec2(0.86, 1.30), id = floor(q), f = abs(fract(q) - 0.5), w = fwidth(q); float one = chance(id + seed * 91.0), two = chance(id * 1.7 + seed * 37.0), blur = smoothstep(0.35, 1.0, max(w.x, w.y));
  vec3 hue = two < 0.45 ? vec3(0.145, 0.87, 1.0) : two < 0.78 ? vec3(1.0, 0.145, 0.58) : vec3(1.0, 0.69, 0.25);
  float pane = (1.0 - smoothstep(0.30 - w.x, 0.30 + w.x, f.x)) * (1.0 - smoothstep(0.26 - w.y, 0.26 + w.y, f.y)), lit = step(one, 0.46);
  return mix(hue * pane * lit, vec3(0.56, 0.52, 0.70) * 0.145, blur) * step(abs(turn.y), 0.5);
}
`;
const paint = (isMark: boolean): string => /* glsl */`
{
  ${isMark ? 'float b = uMark.y + 0.5 * (vLocal.y + 2.0) + (tile(vLocal.xy * 0.45).b - 0.5) * 9.0 - uFront;' : 'float b = beyond(vWorld);'}
  if ((b > 0.0) == (vTold.x > 0.5)) discard;
  float far = length(vViewPosition), near = 1.0 - smoothstep(30.0, 120.0, far); vec3 p = vLocal + vTold.y * 31.0;
  if (isKind(WINDOWS)) { own += windowsAt(vLocal, vTurn, vTold.y) * 1.5; diffuseColor.rgb *= 0.9 + 0.3 * vTold.y; }
  else if (isKind(BRICK)) { vec2 q = vec2((vLocal.x + vLocal.z) * 1.6, vLocal.y * 2.6); q.x += 0.5 * mod(floor(q.y), 2.0); vec2 f = abs(fract(q) - 0.5); float seam = smoothstep(0.44, 0.48, max(f.x, f.y)) * near; diffuseColor.rgb *= (1.0 - 0.35 * seam) * (0.82 + 0.34 * mix(0.5, chance(floor(q)), near)) * (0.8 + 0.4 * tile(p.xy * 0.4 + p.z * 0.3).b); }
  else if (isKind(LEAF)) { float half_ = vAlong < 0.42 ? vAlong / 0.42 : (1.0 - vAlong) / 0.58, a = vAlong, edge = abs(vAcross) - half_ * (0.62 + 0.38 * sqrt(clamp(4.0 * a * (1.0 - a), 0.0, 1.0))); if (edge > 0.0 && near > 0.3) discard; float vein = exp(-abs(vAcross) / 0.07) * near; diffuseColor.rgb *= (0.84 + 0.36 * vTold.y) * mix(0.50, 1.12, smoothstep(0.0, 0.75, a)) * (vAcross > 0.0 ? 1.06 : 0.90) * (1.0 + 0.40 * vein); own += diffuseColor.rgb * uStarHue * 0.12 * smoothstep(0.2, 1.0, a); }
  else if (isKind(FALL)) { float run = tile(vec2((vLocal.x + vLocal.z * 0.6) * 0.9, vAlong * 3.4 - uTime * 0.42)).b, fine = tile(vec2((vLocal.x - vLocal.z * 0.4) * 2.3, vAlong * 6.0 - uTime * 0.75)).g; diffuseColor.rgb *= 0.70 + 0.55 * run + 0.35 * fine; glow *= 0.7 + 0.5 * run; }
  else if (isKind(LAVA)) { vec2 q = vec2(p.x + p.z * 0.7, p.y * 0.9 + p.z * 0.3) * 0.42; float crack = smoothstep(0.37, 0.25, tile(q + 0.3 * tile(q * 0.6).b).r) * (0.65 + 0.35 * sin(uTime * 1.2 + vTold.y * 20.0 + vLocal.y * 0.3)); own += mix(vec3(0.9, 0.07, 0.01), vec3(1.0, 0.45, 0.10), crack) * crack * 1.2; diffuseColor.rgb *= 0.7 + 0.5 * tile(q * 2.3).b; }
  else if (isKind(ICE)) { float edge = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 2.0), in_ = tile(p.xy * 0.6 + p.z * 0.4).b; diffuseColor.rgb *= 0.80 + 0.35 * in_; own += diffuseColor.rgb * (0.10 + 0.50 * edge) + uStarHue * 0.12 * edge; }
  else if (isKind(CLOTH)) { diffuseColor.rgb *= 0.90 + 0.20 * sin(vLocal.x * 3.0 + vLocal.y * 2.0); own += diffuseColor.rgb * 0.10; }
  else if (isKind(STONE)) diffuseColor.rgb *= (0.76 + 0.44 * tile(p.xy * 0.33 + p.z * 0.41).b) * (1.0 - 0.18 * near * tile(p.xy * 1.7 + p.z * 1.3).g);
  else if (isKind(TILE_)) diffuseColor.rgb *= 0.80 + 0.28 * mix(0.6, abs(sin(vLocal.y * 7.0)), near);
  else if (isKind(SMOKE)) { float puff = tile(p.xy * 0.35 + vec2(0.0, -uTime * 0.16)).b, body = abs(dot(normalize(vNormal), normalize(vViewPosition))); if (body + 0.75 * (puff - 0.5) < 0.16 + 0.55 * vAlong * vAlong) discard; diffuseColor.rgb = mix(diffuseColor.rgb, uHaze, 0.35 + 0.4 * vAlong); own += diffuseColor.rgb * 0.18; }
  else if (isKind(JELLY)) { float edge = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.5); own += diffuseColor.rgb * (0.25 + 0.95 * edge) * (0.8 + 0.2 * sin(uTime * 2.1 + vTold.y * 40.0)); glow *= 0.4; }
  own += rimmed() * (isKind(LEAF) ? 0.10 : 0.30) + waveLight(b);
}
`;
const NORMAL = 'told(); vTurn = objectNormal;', BEND = 'if (!gl_FrontFacing && (isKind(LEAF) || isKind(CLOTH) || isKind(FALL))) normal = -normal;';
/** Many of a kind: every copy says whether it is new, and has a number of its own. */
const MANY = { name: 'land', vertexTop: `attribute vec2 aTold;\n${KINDS}${MOVING}`, normal: NORMAL, shape: 'vTold = vec4(aTold, 0.0, 0.0); transformed = moving(transformed, aTold.y);', fragmentTop: PAINT_TOP, color: paint(false), bend: BEND } as const;
const ONE = { name: 'mark', vertexTop: `uniform vec2 uMark;\n${KINDS}${MOVING}`, normal: NORMAL, shape: 'vTold = vec4(uMark.x, 0.37, 0.0, 0.0); transformed = moving(transformed, 0.37);', fragmentTop: `uniform vec2 uMark;${PAINT_TOP}`, color: paint(true), bend: BEND } as const;

/** Metres at the top, beating of wings, breathing. */
const SWAYS: Readonly<Record<string, readonly [top: number, beat: number, breath: number]>> = {
  tree: [0.35, 0, 0], bush: [0.12, 0, 0], cypress: [0.35, 0, 0], olive: [0.10, 0, 0], palm: [0.55, 0, 0], fir: [0.30, 0, 0], giant: [0.5, 0, 0], treefern: [0.4, 0, 0], fern: [0.16, 0, 0], flyer: [0, 0.34, 0], lily: [1.1, 0, 0.03], coral: [0.12, 0, 0], kelp: [2.2, 0, 0], jelly: [0.3, 0, 0.14], ship: [0.5, 0, 0],
};
interface Crowd { readonly kind: Kind; readonly slot: number; readonly age: number; readonly mesh: InstancedMesh; readonly told: InstancedBufferAttribute }
interface Mark { readonly mesh: Mesh; readonly uMark: { value: [number, number] } }

const M = new Matrix4();
function setAll({ kind, slot, mesh, told }: Crowd, isNew: number, behind: number, seconds: number): void {
  for (let i = 0; i < kind.count; i++) {
    const { at, turn, size, chance } = stands(kind, slot, i, behind, seconds), c = Math.cos(turn) * size, s = Math.sin(turn) * size;
    mesh.setMatrixAt(i, M.set(c, 0, s, at[0], 0, size, 0, at[1], -s, 0, c, at[2], 0, 0, 0, 1)); told.setXY(i, isNew, chance);
  }
  mesh.instanceMatrix.needsUpdate = true; told.needsUpdate = true;
}

export function createLand(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), model = (name: string): Model => { const m = models.get(name); if (!m) throw new Error(`There is no model "${name}"`); return m; };
  const dressed = (dress: Dress, name: string, high: number, more: Dress['uniforms'] = {}): Dress => { const [top, beat, breath] = SWAYS[name] ?? [0, 0, 0]; return { ...dress, uniforms: { uSway: { value: [top, high, beat, breath] }, ...more } }; };
  const crowds: readonly Crowd[] = LAND.flatMap((kinds, age) => kinds.map((kind, n): Crowd => {
    const geometry = toGeometry(model(`land-${kind.model}`)), told = new InstancedBufferAttribute(new Float32Array(kind.count * 2), 2).setUsage(DynamicDrawUsage);
    geometry.setAttribute('aTold', told);
    const mesh = placeMany(geometry, riderMaterial(shared, dressed(MANY, kind.model, kind.high), { side: DoubleSide }), kind.count); mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    return { kind, slot: age * 10 + n, age, mesh, told };
  }));
  const marks: readonly Mark[] = LANDMARKS.map((name): Mark => { const uMark = { value: [1, 0] as [number, number] }, mesh = place(toGeometry(model(`mark-${name}`)), riderMaterial(shared, dressed(ONE, name, 36, { uMark }), { side: DoubleSide })); mesh.frustumCulled = false; return { mesh, uMark }; });
  group.add(...crowds.map(c => c.mesh), ...marks.map(m => m.mesh));
  /** Where the wave is at the landmark: it is taken apart and built anew at the same moment, though the two stand at different places. */
  const MEETS = 128;
  function mark(age: number, share: number, isNew: number): void {
    const m = marks[age]; if (!m) return;
    const [x, y, z] = landmarkAt(share); m.mesh.visible = true; m.mesh.position.set(x, y, z); m.mesh.rotation.y = Math.atan2(-x, -z); m.uMark.value = [isNew, MEETS];
  }
  return {
    group,
    update(life: Life, { from, to }: Change): void {
      const at = life.rideMs / tenthOf(life), share = (age: number): number => Math.min(1, Math.max(0, at - age));
      for (const c of crowds) { c.mesh.visible = c.age === from || c.age === to; if (c.mesh.visible) setAll(c, c.age === to ? 1 : 0, life.behind, life.seconds); }
      for (const m of marks) m.mesh.visible = false;
      if (from !== to) mark(from, share(from), 0);
      if (to < AGES) mark(to, share(to), 1);
    },
  };
}
