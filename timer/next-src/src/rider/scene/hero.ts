// The Hour Rider himself: eighteen stiff parts on joints, the plume of starlight, and
// a cape that is one cloth, bent along a line that streams behind his shoulders.
import { BufferAttribute, BufferGeometry, DoubleSide, Group, Vector3, type Mesh } from 'three';
import { clamp01, lerp, smoothstep } from '../../core/ease.ts';
import { mix3, type Vec3 } from '../../core/place.ts';
import { along, basis, cross3, plus, scale3, unit3, type Joint, type Way } from '../../core/rig.ts';
import { hangParts, mirrored } from '../../render/bones.ts';
import type { Model } from '../../render/glb.ts';
import { place } from '../../render/models.ts';
import { createSkinBones, stiff } from '../../render/skin.ts';
import { RIDER_BONES, type RiderJoints } from '../figure.ts';
import type { Pose } from '../poses.ts';
import { TALL } from '../seat.ts';
import { bodyUniforms, placeBody } from './body.ts';
import { riderMaterial, riderShadow, type Dress, type Shared } from './materials.ts';

const PAIRED = /_(left|right)$/, ZERO: Vec3 = [0, 0, 0];
/** `_left` is how a part was drawn, `_right` its mirror image. */
function partsOf(models: ReadonlyMap<string, Model>): ReadonlyMap<string, Model> {
  return new Map(RIDER_BONES.map(bone => { const name = `knight-${bone.replace(PAIRED, '')}`, m = models.get(name); if (!m) throw new Error(`There is no part "${name}"`); return [bone, bone.endsWith('_right') ? mirrored(m) : m] as const; }));
}

// ── the cape ────────────────────────────────────────────────────────────────
/** Points of the line through its middle; rows and columns of the cloth. */
const LINE = 12, ROWS = 40, COLUMNS = 26;
/** Without wind it lies over the back of the mount and hangs down behind. */
const LYING: Pose['cape'] = [[0, -1, -0.45], [0, -0.62, -0.80], [0.03, -0.42, -0.95], [0, -0.60, -0.80], [-0.03, -0.90, -0.55]];
function cloth(): BufferGeometry {
  const at: number[] = [], index: number[] = [];
  for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= COLUMNS; c++) at.push(c / COLUMNS * 2 - 1, r / ROWS, 0);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) { const a = r * (COLUMNS + 1) + c, b = a + COLUMNS + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new BufferGeometry(), n = at.length / 3;
  g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3).fill(0).map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('color', new BufferAttribute(new Uint8Array(n * 4).map((_, i) => i % 4 === 3 ? 20 : 255), 4, true));
  g.setIndex(index);
  return g;
}
const CAPE_TOP = /* glsl */`
uniform vec3 uLine[${LINE}], uSide[${LINE}]; uniform float uWind; varying vec2 vCloth;
/** A soft curve through the middle of the points. */
vec3 on(vec3 p[${LINE}], float t) {
  float x = clamp(t, 0.0, 1.0) * float(${LINE - 2}) + 0.5, k = min(floor(x), float(${LINE - 2})); int i = int(k); float f = x - k;
  vec3 a = p[max(i - 1, 0)], b = p[i], c = p[min(i + 1, ${LINE - 1})];
  return 0.5 * (1.0 - f) * (1.0 - f) * a + (0.75 - (f - 0.5) * (f - 0.5)) * b + 0.5 * f * f * c;
}
/** Folds run down the cloth and travel across it; the hem moves most. */
vec3 capeAt(vec2 q) {
  vec3 m = on(uLine, q.y), s = on(uSide, q.y), d = on(uLine, q.y + 0.03) - on(uLine, q.y - 0.03), n = normalize(cross(s, d));
  float loose = smoothstep(0.02, 0.9, q.y), fold = 0.030 * (1.0 - 0.5 * q.y) * cos(q.x * 9.0) + loose * uWind * (0.052 * sin(q.x * 6.2 + q.y * 3.4 - uTime * 5.2) + 0.030 * sin(q.x * 3.1 - q.y * 7.0 + uTime * 7.3)) + loose * (1.0 - uWind) * 0.030 * sin(q.x * 5.0 + q.y * 3.0 - uTime * 0.9);
  float curl = 0.16 * q.x * q.x * (0.35 + loose);
  return m + s * q.x * (1.0 - 0.05 * cos(q.x * 9.0)) + n * (fold - curl * length(s));
}
`;
const CAPE_NORMAL = 'vCloth = position.xy; { vec3 a = capeAt(position.xy + vec2(0.03, 0.0)) - capeAt(position.xy - vec2(0.03, 0.0)), b = capeAt(position.xy + vec2(0.0, 0.02)) - capeAt(position.xy - vec2(0.0, 0.02)); objectNormal = normalize(cross(a, b)); }';
/** Deep blue that runs into teal, a golden border with the hours of a clock, and a lining of night sky. */
const CAPE_PAINT = /* glsl */`
{
  float tongue = 0.055 * (1.0 + cos(vCloth.x * 12.566)) * 0.5, left = 1.0 - tongue - vCloth.y, side = 1.0 - abs(vCloth.x); if (left < 0.0) discard;
  float in_ = min(left * 1.5, side * 0.42), line = smoothstep(0.040, 0.034, in_) + smoothstep(0.010, 0.006, abs(in_ - 0.062)), weave = tile(vCloth * vec2(9.0, 22.0)).b;
  vec2 q = vec2(fract(vCloth.x * 3.0) - 0.5, (left - 0.145) * 5.0); float mark = smoothstep(0.17, 0.13, abs(q.x) * 1.7 + abs(q.y)) + smoothstep(0.022, 0.012, abs(length(q) - 0.25));
  vec3 outer = mix(vec3(0.012, 0.030, 0.230), vec3(0.004, 0.330, 0.400), smoothstep(0.1, 0.95, vCloth.y + 0.20 * (weave - 0.5))), inner = mix(vec3(0.035, 0.010, 0.130), vec3(0.100, 0.030, 0.330), tile(vCloth * vec2(1.3, 3.0)).b);
  bool isOut = gl_FrontFacing; diffuseColor.rgb = (isOut ? outer : inner) * (0.86 + 0.28 * weave); gloss = isOut ? 0.34 : 0.12;
  float gold = clamp(line + (isOut ? mark : 0.0), 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.56, 0.16), gold); gloss = mix(gloss, 0.92, gold);
  own += rimmed() * 0.5 + (isOut ? vec3(0.0) : inner * 0.25);
}
`;
const CUT = { top: 'varying vec2 vCloth;', cut: 'if (1.0 - 0.0275 * (1.0 + cos(vCloth.x * 12.566)) - vCloth.y < 0.0) discard;' };

/** Where the line of the cape runs: its own direction at every part, blown by the wind, with slow waves that run along it. */
function capeLine(hang: Joint, road: Way, pose: Pose, wind: number, seconds: number): readonly { readonly at: Vec3; readonly side: Vec3 }[] {
  const step = pose.long * TALL / (LINE - 1), out: { at: Vec3; side: Vec3 }[] = [];
  let at = hang.at;
  for (let i = 0; i < LINE; i++) {
    const t = i / (LINE - 1), x = t * 4, k = Math.min(3, Math.floor(x)), f = smoothstep(0, 1, x - k), flow = mix3(LYING[k as 0]!, LYING[k + 1 as 1]!, f), blown = mix3(pose.cape[k as 0]!, pose.cape[k + 1 as 1]!, f), loose = clamp01(t * 1.6);
    const sway = loose * (wind * 0.26 * Math.sin(t * 5.2 - seconds * 6.4) + (1 - wind) * 0.06 * Math.sin(t * 3.2 - seconds * 1.4)), lift = wind * 0.22 * loose * Math.sin(t * 6.1 - seconds * 6.1 + 1.1);
    const d = unit3(plus(mix3(flow, blown, wind), [sway, lift, 0], 1)), way = along(road, d), across = unit3(plus(along(road, [1, 0, 0]), way, 0)), roll = (0.10 + 0.24 * wind) * loose * Math.sin(t * 4.0 - seconds * 4.3 + 0.6), up = cross3(way, across);
    const wide = lerp(pose.wide[0], pose.wide[1], smoothstep(0, 1, t ** 0.8)) * TALL;
    out.push({ at, side: scale3(unit3(plus(across, up, roll)), wide) });
    at = plus(at, way, step);
  }
  return out;
}

export function createHero(models: ReadonlyMap<string, Model>, shared: Shared) {
  const rows = createSkinBones(), uniforms = bodyUniforms({ high: 3, soft: 0.5 }), group = new Group();
  const figure = placeBody(stiff(hangParts(partsOf(models), RIDER_BONES.map((b, i) => [b, i] as const))), shared, uniforms, rows.uniform);
  const uLine = { value: Array.from({ length: LINE }, () => new Vector3()) }, uSide = { value: Array.from({ length: LINE }, () => new Vector3()) }, uWind = { value: 1 };
  const dress: Dress = { name: 'cape', uniforms: { uLine, uSide, uWind }, vertexTop: CAPE_TOP, normal: CAPE_NORMAL, shape: 'vCloth = position.xy; transformed = capeAt(position.xy);', fragmentTop: 'varying vec2 vCloth;', color: CAPE_PAINT, holes: CUT };
  const cape: Mesh = place(cloth(), riderMaterial(shared, dress, { side: DoubleSide }), { casts: true, receives: true, shape: riderShadow(shared, dress) });
  cape.frustumCulled = false; group.add(figure, cape);
  return {
    group,
    update({ parts, cape: hang }: RiderJoints, pose: Pose, saddle: Joint, wind: number, seconds: number): void {
      RIDER_BONES.forEach((b, i) => rows.set(i, parts[b], ZERO)); uniforms.uWind.value = Math.max(0.25, wind);
      capeLine(hang, basis([0, 1, 0], saddle.way[2]), pose, wind, seconds).forEach(({ at, side }, i) => { uLine.value[i]!.set(...at); uSide.value[i]!.set(...side); });
    },
  };
}
