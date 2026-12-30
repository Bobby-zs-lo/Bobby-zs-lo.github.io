// Barcarole. The body is one straight model that the graphics chip lays along
// its road (dive/road.ts). Up to the seam it is alive; beyond it, it is stone
// with shells on it. At the end all of it swims forward along the same road.
import { DataTexture, DoubleSide, FloatType, Group, InstancedBufferAttribute, Matrix4, Mesh, NearestFilter, RGBAFormat, Vector3, type InstancedMesh } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { add3, place, type Vec3 } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { frontAt, LONG, onRoad, ROAD_LONG, ROCKS, ROCKS_FROM, ROCKS_FULL, SAMPLES, SEAL_AT, sealAt, TRAVEL, rocked } from '../road.ts';
import { awakeTo, heartAt, sealLight, SEALS } from '../story.ts';
import type { Tide } from '../tide.ts';
import { breathAt, freeAt, headOf, type Head } from '../wake.ts';
import { glsl, seaMaterial, seaShadow, type Dress, type Shared } from './materials.ts';

const f = (n: number): string => n.toFixed(4);

/** Place, direction and back of the road, one column per sample. */
function roadTexture(): DataTexture {
  const data = new Float32Array(SAMPLES * 3 * 4);
  for (let i = 0; i < SAMPLES; i++) {
    const { at, ahead, up } = onRoad(ROAD_LONG * i / (SAMPLES - 1));
    [at, ahead, up].forEach((v, row) => data.set(v, (row * SAMPLES + i) * 4));
  }
  const texture = new DataTexture(data, SAMPLES, 3, RGBAFormat, FloatType);
  texture.minFilter = texture.magFilter = NearestFilter; texture.needsUpdate = true;
  return texture;
}
/** `lay(q)` finds the frame of the body at `q` from the tip of the tail. */
const ON_ROAD = /* glsl */`
uniform sampler2D uRoad; uniform float uSwam, uFree, uFront, uBreath, uHurry;
varying float vAlong, vRise; varying vec3 vSkin;
bool laid = false; mat3 frame; vec3 spot;
vec3 roadRow(int row, int i, float t) { return mix(texelFetch(uRoad, ivec2(i, row), 0).xyz, texelFetch(uRoad, ivec2(i + 1, row), 0).xyz, t); }
void lay(float q) {
  if (laid) return;
  laid = true;
  float x = clamp((q + uSwam) / ${f(ROAD_LONG)}, 0.0, 1.0) * ${f(SAMPLES - 1)}; int i = min(int(x), ${SAMPLES - 2}); float t = x - float(i);
  spot = roadRow(0, i, t);
  vec3 ahead = normalize(roadRow(1, i, t)), up = roadRow(2, i, t); up = normalize(up - ahead * dot(up, ahead));
  frame = mat3(cross(up, ahead), up, ahead);
  spot += uFree * smoothstep(${f(ROCKS_FROM)}, ${f(ROCKS_FULL)}, spot.y) * vec3(${ROCKS.map(([far, fast, begin]) => `${f(far)} * sin(uTime * ${f(fast)} + ${f(begin)})`).join(', ')});
}
/** 1 where it lives. */
float lives(float q) { return smoothstep(uFront + 0.2, uFront - 0.5, q); }
`;
const NORMAL = 'lay(position.z); objectNormal = frame * objectNormal;';
/** `change` may bend `p`, the point as it was drawn. */
const laid = (change: string): string => `vAlong = position.z; vRise = uv.x; vSkin = position;
  { vec3 p = transformed; float q = position.z, life = lives(q); lay(q); ${change} transformed = spot + frame * vec3(p.xy, 0.0); }`;

/** Turns the colours of the living animal into old stone, with a bright line where the two meet. Needs `along`, `front` and `skin`. */
const STONE = /* glsl */`
{
  float torn = soft(vec2(skin.z * 2.2, atan(skin.x, skin.y) * 2.6)) - 0.5, off = along - front + torn * 0.9;
  float life = smoothstep(0.10, -0.10, off);
  float pale = dot(diffuseColor.rgb, vec3(0.30, 0.55, 0.15));
  vec3 stone = mix(vec3(0.060, 0.058, 0.090), vec3(0.50, 0.47, 0.51), pale) * (0.78 + 0.44 * soft(skin.xz * 5.0 + skin.y * 3.0));
  stone = mix(stone, vec3(0.13, 0.21, 0.17), 0.55 * smoothstep(0.52, 0.80, soft(skin.zx * 1.1 + 3.0)) * smoothstep(0.1, 0.8, vWorld.w));
  own += diffuseColor.rgb * life * (0.10 + 0.05 * sin(uTime * 1.3 - skin.z * 0.4) + uSong * 0.16) * (1.0 - 0.65 * uStirred);
  own += vec3(0.16, 0.78, 1.0) * uSeam * exp(-7.0 * abs(off)) * 1.6;
  diffuseColor.rgb = mix(stone, diffuseColor.rgb, life);
  gloss *= life; glow *= life;
}
`;
const FRAGMENT = 'uniform float uFront, uSeam, uSong; varying float vAlong, vRise; varying vec3 vSkin;\n';
const BODY_PAINT = `float along = vAlong, front = uFront; vec3 skin = vSkin;\n${STONE}`;
/** The webs of its fins turn rose towards the edge. */
const silk = (from: number, most: number): string => `diffuseColor.rgb = mix(diffuseColor.rgb, ${glsl([0.92, 0.42, 0.86])}, ${f(most)} * smoothstep(${f(from)}, 1.0, vRise));\n`;
const body = (name: string, change: string, silken = ''): Dress => ({ name: `leviathan-${name}`, vertexTop: ON_ROAD, normal: NORMAL, shape: laid(change), fragmentTop: FRAGMENT, color: silken + BODY_PAINT });
/** The neck gets slimmer where it goes into the head. */
const BODY = body('body', `p.xy *= (1.0 + 0.016 * life * uBreath) * mix(1.0, 0.52, smoothstep(${f(LONG - 1.5)}, ${f(LONG)}, q));`);
const SAIL = body('sail', `float h = uv.x; p.y -= h * (0.22 - 0.22 * life); p.x += life * h * (0.16 + 0.10 * uHurry) * sin(uTime * (1.5 + 3.0 * uHurry) - q * 0.55) + (1.0 - life) * h * 0.22;`, silk(0.25, 0.80));
const FLANKS = body('flanks', `float u = uv.x; vec2 root = vec2(sign(p.x) * 0.9, -0.42);
  p.xy = mix(p.xy, root, (1.0 - life) * 0.22 * u); p.y += life * u * u * 0.42 * sin(uTime * (1.2 + 2.0 * uHurry) - q * 0.3 - u * 1.6 + step(0.0, p.x) * 0.7); p.y += uHurry * u * 0.5;`, silk(0.45, 0.65));
/** Shells sink into the skin when it wakes. */
const CRUST = body('crust', 'p.xy *= mix(1.0, 0.42, smoothstep(uFront + 0.7, uFront - 0.1, q));');

const HEAD_FRAGMENT = 'uniform float uHead, uSeam, uSong; varying vec3 vSkin;\n';
/** The stone falls from the neck to the snout. */
const HEAD_PAINT = `float along = vSkin.z, front = mix(-6.0, 3.4, uHead); vec3 skin = vSkin;\n${STONE.replace('uSeam', '(uHead > 0.0 && uHead < 1.0 ? 1.0 : 0.0)')}`;
const head = (name: string, change = ''): Dress => ({ name: `leviathan-${name}`, vertexTop: 'varying vec3 vSkin;', fragmentTop: HEAD_FRAGMENT, shape: `vSkin = position; ${change}`, color: HEAD_PAINT });
const SKULL = head('skull');
const FAN = head('fan', 'vSkin.z -= 1.0; transformed.z += 0.10 * uv.x * uv.x * sin(uTime * 1.4 + position.y * 1.5); transformed.x += 0.06 * uv.x * sin(uTime * 1.1 + position.y);');
const BEARD = head('beard', '{ float u = uv.x; vec3 sway = vec3(sin(uTime * 0.9 + u * 2.0 + sign(position.x)), sin(uTime * 1.1 + u * 2.4), 0.0); transformed += sway * u * u * 0.14; }');
const EYE: Dress = { name: 'leviathan-eye', color: 'glow = 0.75;' };

const SEAL_TOP = 'attribute float aSeal; uniform float uSeal[10]; varying float vLit; varying float vPhase; varying vec2 vDisc;';
const SEAL_SHAPE = 'vLit = uSeal[int(aSeal)]; vPhase = (aSeal + 1.0) / 10.0; vDisc = position.xy;';
const OLD_STONE = 'vec3(0.34, 0.32, 0.36) * (0.8 + 0.4 * soft(vDisc * 5.0))';
const RING: Dress = {
  name: 'seal-ring', vertexTop: SEAL_TOP, shape: SEAL_SHAPE, fragmentTop: 'varying float vLit; varying vec2 vDisc;',
  color: `diffuseColor.rgb = mix(${OLD_STONE}, diffuseColor.rgb, vLit); gloss *= vLit; own += vec3(0.95, 0.62, 0.22) * vLit * 0.22 * (1.0 - 0.6 * uStirred);`,
};
/** A moon that grows from seal to seal, gold on midnight blue. At the end all are full. */
const DISC: Dress = {
  name: 'seal-disc', vertexTop: SEAL_TOP, shape: SEAL_SHAPE, fragmentTop: 'uniform float uFull, uHeart; varying float vLit; varying float vPhase; varying vec2 vDisc;',
  color: /* glsl */`
  float r = length(vDisc), wide = sqrt(max(0.0, 0.60 - vDisc.y * vDisc.y)), phase = max(vPhase, uFull), soften = fwidth(vDisc.x) * 1.2;
  float moon = smoothstep(-soften, soften, vDisc.x - wide * (1.0 - 2.0 * phase)) * smoothstep(0.775, 0.755, r);
  vec3 gold = mix(${glsl([1.0, 0.68, 0.12])}, ${glsl([1.0, 0.86, 0.36])}, soft(vDisc * 3.0 + 4.0));
  diffuseColor.rgb = mix(${OLD_STONE} * (0.62 + 0.36 * moon), mix(vec3(0.028, 0.034, 0.16), gold * 0.16, moon), vLit);
  gloss = 0.0;
  own += mix(vec3(0.030, 0.040, 0.17), gold * (0.92 + 0.30 * uHeart), moon) * vLit * (1.0 - 0.6 * uStirred);`,
};

/** The hinge of the jaw, the right eye and the right fan; art/dive/leviathan.py knows the first two. */
const JAW_AT: Vec3 = [0, -0.28, 0.22], EYE_AT: Vec3 = [0.565, 0.215, 0.70], FAN_AT: Vec3 = [0.62, 0.10, -0.25], BROW_AT: Vec3 = [0, 0.70, 0.22];
const EYE_TURN = 0.26, BROW_TILT = -0.50, BROW_SIZE = 0.27, FOLDED = 0.80, AWAKE = 0.02;

function solid(model: Model, shared: Shared, dress: Dress, thin = false): Mesh {
  const mesh = put(toGeometry(model), seaMaterial(shared, dress, thin ? { side: DoubleSide } : {}), { casts: true, receives: true, shape: seaShadow(shared, dress) });
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  return mesh;
}
const setTo = (mesh: Mesh, matrix: Matrix4): void => { mesh.matrix.copy(matrix); mesh.matrixWorldNeedsUpdate = true; };

function createHead(models: ReadonlyMap<string, Model>, shared: Shared, uniforms: NonNullable<Dress['uniforms']>) {
  const make = (name: string, dress: Dress, thin = false) => solid(models.get(name)!, shared, { ...dress, uniforms }, thin), group = new Group(), matrix = new Matrix4(), part = new Matrix4(), size = new Vector3();
  const skull = make('skull', SKULL), jaw = make('jaw', SKULL), lids = make('lids', SKULL), beard = make('beard', BEARD, true), fans = [make('ear', FAN, true), make('ear', FAN, true)], eyes = [make('eye', EYE), make('eye', EYE)];
  group.add(skull, jaw, lids, beard, ...fans, ...eyes);
  return {
    group,
    /** Returns where the seal on the brow is. */
    set({ place: at, eye, mouth, fans: spread }: Head): Matrix4 {
      setTo(skull, toMatrix(matrix, at)); setTo(beard, matrix); setTo(lids, matrix); lids.visible = eye <= AWAKE;
      setTo(jaw, part.multiplyMatrices(matrix, toMatrix(new Matrix4(), place(JAW_AT, 0, 1, 0, mouth))));
      [1, -1].forEach((s, k) => {
        toMatrix(part, place([FAN_AT[0] * s, FAN_AT[1], FAN_AT[2]], s * FOLDED * (1 - spread), 1, 0, 0)).scale(size.set(s, 0.72 + 0.28 * spread, 1));
        setTo(fans[k]!, part.premultiply(matrix));
        toMatrix(part, place([EYE_AT[0] * s, EYE_AT[1], EYE_AT[2]], -EYE_TURN * s, 1)).scale(size.set(s, 0.05 + 0.95 * eye, 1));
        setTo(eyes[k]!, part.premultiply(matrix)); eyes[k]!.visible = eye > AWAKE;
      });
      return toMatrix(part, place(BROW_AT, 0, BROW_SIZE, 0, BROW_TILT)).premultiply(matrix);
    },
  };
}
/** The seals stand clear of the scales by this much. */
const SEAL_LIFT = 0.10;
const right = new Vector3(), up = new Vector3(), out = new Vector3();
function sealMatrix(matrix: Matrix4, seal: number, tide: Tide, free: number): Vec3 {
  const { at, out: way, up: top, size } = sealAt(seal, tide.swam / TRAVEL), stands = rocked(at, tide.seconds, free);
  out.set(...way); up.set(...top); right.crossVectors(up, out);
  matrix.makeBasis(right, up, out).scale(new Vector3(size, size, size)).setPosition(...add3(stands, [way[0] * SEAL_LIFT, way[1] * SEAL_LIFT, way[2] * SEAL_LIFT]));
  return stands;
}

interface SealGlow { readonly at: Vec3; readonly light: number; readonly size: number }
/** What the lights in the water need to know about it. */
export interface Sleeper { readonly head: Head; readonly seals: readonly SealGlow[]; /** Where stone turns into life; null when it does not. */ readonly seam: Vec3 | null }

export function createLeviathan(models: ReadonlyMap<string, Model>, shared: Shared) {
  const own = {
    uRoad: { value: roadTexture() }, uSwam: { value: 0 }, uFree: { value: 0 }, uFront: { value: 0 }, uBreath: { value: 0 }, uHurry: { value: 0 }, uSeam: { value: 0 }, uSong: { value: 0 },
    uHead: { value: 0 }, uSeal: { value: Array.from({ length: SEALS }, () => 0) }, uFull: { value: 0 }, uHeart: { value: 0 },
  };
  const group = new Group(), make = (name: string, dress: Dress, thin = false) => solid(models.get(name)!, shared, { ...dress, uniforms: own }, thin);
  const crust = make('crust', CRUST), skull = createHead(models, shared, own);
  const many = (name: string, dress: Dress): InstancedMesh => {
    const geometry = toGeometry(models.get(name)!);
    geometry.setAttribute('aSeal', new InstancedBufferAttribute(Float32Array.from({ length: SEALS }, (_, k) => k), 1));
    return placeMany(geometry, seaMaterial(shared, { ...dress, uniforms: own }), SEALS, { receives: true });
  };
  const rings = many('seal-ring', RING), discs = many('seal-disc', DISC), matrix = new Matrix4();
  group.add(make('body', BODY), make('sail', SAIL, true), make('flanks', FLANKS, true), crust, skull.group, rings, discs);

  function setSeals(tide: Tide, free: number, brow: Matrix4): readonly SealGlow[] {
    return own.uSeal.value.map((light, k) => {
      const at: Vec3 = k < SEAL_AT.length ? sealMatrix(matrix, k, tide, free) : (matrix.copy(brow), [brow.elements[12]!, brow.elements[13]!, brow.elements[14]!]);
      rings.setMatrixAt(k, matrix); discs.setMatrixAt(k, matrix);
      return { at, light, size: k < SEAL_AT.length ? 1 : 0.8 };
    });
  }
  return {
    group,
    update(tide: Tide): Sleeper {
      const awake = awakeTo(tide), over = tide.finaleMs > 0, front = over ? LONG + 2 : awake < 0 ? -2 : frontAt(awake), free = freeAt(tide), head = headOf(tide), seam = !over && awake > 0 && awake < 1;
      own.uSwam.value = tide.swam; own.uFree.value = free; own.uFront.value = front; own.uBreath.value = breathAt(tide.seconds); own.uSeam.value = seam ? 1 : 0;
      own.uHurry.value = tide.calm ? 0 : smoothstep(0, 10, tide.swam) * (1 - smoothstep(TRAVEL - 12, TRAVEL, tide.swam)); own.uSong.value = smoothstep(4, TRAVEL, tide.swam);
      own.uHead.value = head.alive; own.uFull.value = over ? smoothstep(0, 1_400, tide.finaleMs) : 0; own.uHeart.value = heartAt(tide);
      own.uSeal.value.forEach((_, k) => { own.uSeal.value[k] = sealLight(k, tide); });
      crust.visible = !over || tide.finaleMs < 600;
      const seals = setSeals(tide, free, skull.set(head));
      rings.instanceMatrix.needsUpdate = discs.instanceMatrix.needsUpdate = true;
      return { head, seals, seam: seam ? onRoad(front).at : null };
    },
  };
}
