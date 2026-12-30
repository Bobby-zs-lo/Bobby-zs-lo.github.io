// The song itself: five golden lines that wind up around the crystal, and one
// more note on them for every ten seconds of a five-minute timer.
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, ShaderMaterial, Vector3 } from 'three';
import type { Vec3 } from '../../core/place.ts';
import { cross3, plus, sub3, unit3 } from '../../core/rig.ts';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { songBack, stormAt } from '../finale.ts';
import type { Life } from '../life.ts';
import { facing, LINES, notePlaces, openAt, ribbonFrom, STEP } from '../path.ts';
import { VIOLIN_AT } from '../player.ts';
import { noteCome, sungAt } from '../story.ts';
import { DIM, tell, type Shared } from './materials.ts';

const LINE_TOP = /* glsl */`
attribute vec3 aAhead, aUp; attribute vec4 aOn;     // share of the way, number of the line, side, how far the ribbon is open
uniform float uSung, uKeep, uTime, uWide, uPixel;
varying vec2 vOn; varying float vT;
void main() {
  float t = aOn.x, thin = 0.0135 * mix(0.42, 1.0, smoothstep(0.0, 0.16, t));
  // it unrolls from the violin, and its end is a point
  float grown = clamp((uSung - t) / 0.02, 0.0, 1.0), wave = 0.05 * sin(t * 46.0 + aOn.y * 0.35 - uTime * 1.6) * smoothstep(0.0, 0.05, t);
  vec3 at = position + aUp * ((aOn.y - 2.0) * ${STEP} * aOn.w * mix(0.25, 1.0, grown) + wave);
  vec4 seen = viewMatrix * vec4(at, 1.0); vec2 way = (viewMatrix * vec4(aAhead, 0.0)).xy; way = length(way) > 0.001 ? normalize(way) : vec2(1.0, 0.0);
  // never thinner than a pixel, or it would flicker
  float wide = max(thin, -seen.z * uPixel) * uWide * step(0.0001, grown) * mix(0.35, 1.0, grown) * uKeep;
  seen.xy += vec2(-way.y, way.x) * aOn.z * wide;
  vOn = vec2(aOn.z, grown); vT = t; gl_Position = grown <= 0.0 || uKeep < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * seen;
}
`;
const LINE = /* glsl */`
uniform vec3 uGoldTone, uPale; uniform float uSung, uTime; varying vec2 vOn; varying float vT;
${DIM}
void main() {
  // light runs along it, from the violin to the newest note
  float run = pow(0.5 + 0.5 * sin(vT * 34.0 - uTime * 2.2), 6.0), fresh = exp(-(uSung - vT) * 26.0);
  gl_FragColor = vec4(dimmed(mix(uGoldTone, uPale, clamp(0.35 + 0.5 * run + fresh, 0.0, 1.0)) * (0.92 + 0.35 * run + 0.5 * fresh)), 1.0);
  #include <colorspace_fragment>
}
`;
const SHINE = /* glsl */`
uniform vec3 uGoldTone; uniform float uSung, uTime, uDim; varying vec2 vOn; varying float vT;
void main() { float side = 1.0 - abs(vOn.x), fresh = exp(-(uSung - vT) * 26.0); gl_FragColor = vec4(uGoldTone * side * side * (0.11 + 0.25 * fresh) * (1.0 - 0.8 * uDim), 1.0); }
`;
const GOLD = hex('#ffcf6a'), PALE = hex('#ffe6b0'), NOTE = hex('#ffd98a');
const PIXEL = 0.00062, SHINE_WIDE = 9;

function ribbonShape(): BufferGeometry {
  const ribbon = ribbonFrom(VIOLIN_AT), points = ribbon.length * LINES * 2, g = new BufferGeometry(), index: number[] = [], rows = { position: new Float32Array(points * 3), aAhead: new Float32Array(points * 3), aUp: new Float32Array(points * 3), aOn: new Float32Array(points * 4) };
  for (let line = 0, k = 0; line < LINES; line++) ribbon.forEach(({ at, up, t }, i) => {
    const ahead = unit3(sub3(ribbon[Math.min(ribbon.length - 1, i + 1)]!.at, ribbon[Math.max(0, i - 1)]!.at));
    for (const side of [-1, 1]) { rows.position.set(at, k * 3); rows.aAhead.set(ahead, k * 3); rows.aUp.set(up, k * 3); rows.aOn.set([t, line, side, openAt(t)], k * 4); k++; }
    if (i > 0) index.push(k - 4, k - 3, k - 2, k - 3, k - 1, k - 2);
  });
  for (const [name, row] of Object.entries(rows)) g.setAttribute(name, new BufferAttribute(row, name === 'aOn' ? 4 : 3));
  g.setIndex(index);
  return g;
}

export function createSong(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), shape = ribbonShape(), uSung = { value: 0 }, uKeep = { value: 1 }, common = { uSung, uKeep, uTime: shared.uTime, uDim: shared.uDim, uPixel: { value: PIXEL }, uGoldTone: { value: new Vector3() }, uPale: { value: new Vector3() } };
  tell(common.uGoldTone, GOLD); tell(common.uPale, PALE);
  const lines = new Mesh(shape, new ShaderMaterial({ vertexShader: LINE_TOP, fragmentShader: LINE, uniforms: { ...common, uWide: { value: 1 } }, side: DoubleSide }));
  const shine = new Mesh(shape, new ShaderMaterial({ vertexShader: LINE_TOP, fragmentShader: SHINE, uniforms: { ...common, uWide: { value: SHINE_WIDE } }, side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  lines.frustumCulled = shine.frustumCulled = false; lines.renderOrder = 4; shine.renderOrder = 16;
  const places = notePlaces(ribbonFrom(VIOLIN_AT)), tone = new MeshBasicMaterial(), sets = (['note-one', 'note-two'] as const).map((name, pair) => {
    const list = places.map((p, k) => ({ ...p, k })).filter(p => p.pair === (pair === 1)), mesh = placeMany(toGeometry(models.get(name)!), tone, list.length);
    mesh.instanceMatrix.setUsage(DynamicDrawUsage); mesh.renderOrder = 4;
    return { list, mesh };
  });
  group.add(lines, shine, ...sets.map(s => s.mesh));
  const matrix = new Matrix4(), side = new Vector3(), top = new Vector3(), front = new Vector3();
  /** Turned to us, upright on the ribbon. */
  function put(mesh: InstancedMesh, i: number, at: Vec3, up: Vec3, size: number, eye: Vec3): void {
    const ahead = unit3(sub3(at, eye)), z = facing(up, unit3(cross3(ahead, up))), x = unit3(cross3(up, z)), way = z[2] * ahead[2] + z[0] * ahead[0] + z[1] * ahead[1] > 0 ? -1 : 1;
    matrix.makeBasis(side.set(...x).multiplyScalar(size * way), top.set(...up).multiplyScalar(size), front.set(...z).multiplyScalar(size * way)).setPosition(...at);
    mesh.setMatrixAt(i, matrix);
  }
  return {
    group,
    /** `keep`: 0 when the song is silent. */
    update(life: Life, eye: Vec3): void {
      const { finaleMs } = life, keep = 1 - stormAt(finaleMs) * (1 - songBack(finaleMs));
      uSung.value = finaleMs > 0 ? 1.05 : sungAt(life.progress) * 1.02; uKeep.value = keep; group.visible = keep > 0.01;
      if (!group.visible) return;
      tone.color.setRGB(...NOTE).multiplyScalar(1 - 0.7 * shared.uDim.value);
      for (const { list, mesh } of sets) {
        list.forEach(({ at, up, size, k }, i) => { const t = noteCome(k, life), pop = t * (1 + 0.45 * Math.sin(Math.min(1, t) * Math.PI)) * keep; put(mesh, i, plus(at, up, 0.03 * Math.sin(life.seconds * 1.3 + k)), up, Math.max(1e-4, size * pop), eye); });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
