// Outside: the night sky, the carved bronze doors, and the light that breaks through when they give way.
import { AdditiveBlending, BackSide, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3, type BufferGeometry } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { DOOR, FRONT } from '../place.ts';
import { PAINT, MIRRORED, type Pictures, type Shared } from './shared.ts';

const OPEN_WIDE = 86 * Math.PI / 180, SKY_FAR = 320;

const LEAF_VERTEX = /* glsl */`
attribute vec4 color; varying vec3 vAt, vNormal, vOut; varying vec2 vUv; varying float vPlain;
void main() { vUv = uv; vPlain = color.a; vOut = normal; vNormal = mat3(modelMatrix) * normal; vAt = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0); }
`;
const LEAF = /* glsl */`
uniform sampler2D uDoor, uForm; uniform float uOpen; uniform vec3 uLeafX; varying vec3 vAt, vNormal, vOut; varying vec2 vUv; varying float vPlain;
${PAINT}${MIRRORED}
vec3 fireLight(vec3 n, vec3 v, vec3 metal, float gloss) {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 2; i++) {
    vec3 to = vec3(i == 0 ? -5.1 : 5.1, 1.9, 24.6) - vAt; float far = length(to); to /= far; float falls = 26.0 / (far * far + 10.0);
    c += uFires[0] * falls * (metal * max(dot(n, to), 0.0) * 0.75 + metal * pow(max(dot(n, normalize(to + v)), 0.0), 26.0) * gloss * 1.6);
  }
  return c;
}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), n = normalize(vNormal), metal = texture2D(uDoor, vUv).rgb; float far = length(away), carved = step(vPlain, 0.004);
  if (carved > 0.5) { vec2 form = vec2(texture2D(uForm, vec2(vUv.x * 0.5, vUv.y)).r, texture2D(uForm, vec2(vUv.x * 0.5 + 0.5, vUv.y)).r) * 2.0 - 1.0; n = normalize(uLeafX * form.x * 1.5 + vec3(0.0, form.y * 1.5, 0.0) + n * sqrt(max(0.05, 1.0 - dot(form, form)))); }
  else metal = vec3(0.86, 0.50, 0.15) * mix(0.36, 1.0, step(0.9, abs(vOut.x)));      // the rings are darker than the gilded edges
  float gold = smoothstep(0.10, 0.55, metal.r), outside = step(${(FRONT - 1.0).toFixed(2)}, cameraPosition.z);
  vec3 moon = normalize(vec3(-0.55, 0.72, 0.50)), c = fireLight(n, v, metal, mix(0.45, 0.35 + gold, carved));
  c += uFires[2] * metal * (0.55 * max(dot(n, moon), 0.0) + 0.9 * gold * pow(max(dot(n, normalize(moon + v)), 0.0), 40.0));
  c += mix(mirrored(vAt, reflect(-v, n), vec3(0.6, 0.45, 0.7)), mirroredOutside(vAt, reflect(-v, n)), outside) * mix(vec3(0.10), metal, gold) * (0.18 + 0.42 * gold);
  c += metal * (uLamps[0] * 0.16 + uLamps[3] * caught(vAt.xz) * 0.18) * (1.0 - outside) + metal * vec3(0.018, 0.020, 0.045);
  // light through the gap runs along the edges that look at it
  c += uFires[1] * uOpen * metal * smoothstep(1.5, 0.0, abs(vAt.x)) * (mix(0.06, 0.45, carved) + 1.1 * max(0.0, -n.x * sign(vAt.x)));
  gl_FragColor = seen(c, far);
}
`;
const SKY_VERTEX = /* glsl */`varying vec3 vWay; void main() { vWay = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }`;
const SKY = /* glsl */`
varying vec3 vWay;
${PAINT}
float dots(vec2 p, float share, float size) { vec2 id = floor(p), f = fract(p) - 0.5; float r = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453), s = fract(r * 91.7); vec2 off = (vec2(fract(r * 17.3), fract(r * 53.9)) - 0.5) * 0.7; return step(1.0 - share, r) * smoothstep(size, 0.0, length(f - off)) * (0.35 + 0.65 * s) * (0.8 + 0.2 * sin(uTime * (0.6 + s * 1.4) + r * 90.0)); }
void main() {
  vec3 w = normalize(vWay); float a = atan(w.x, -w.z), e = asin(w.y), up = smoothstep(-0.05, 1.1, e);
  vec3 c = mix(vec3(0.042, 0.036, 0.130), vec3(0.005, 0.008, 0.040), pow(up, 0.6));
  float band = exp(-pow((e - 0.72 - a * 0.42) * 2.6, 2.0)), cloud = tile(vec2(a * 3.2, e * 3.6 + a) + 2.0).b;
  c += band * (vec3(0.055, 0.050, 0.16) + vec3(0.10, 0.055, 0.14) * smoothstep(0.45, 0.8, cloud)) * 0.8;
  vec2 p = vec2(a, e) * 26.0; c += vec3(0.80, 0.88, 1.0) * (dots(p, 0.16, 0.10) * 1.2 + dots(p * 2.1 + 7.0, 0.20 + 0.25 * band, 0.13) * 0.45) * smoothstep(0.0, 0.25, e);
  vec3 moon = normalize(vec3(0.125, 0.70, -0.71)); float d = acos(clamp(dot(w, moon), -1.0, 1.0));
  float disc = smoothstep(0.056, 0.054, d); vec2 q = vec2(a, e) * 5.0;
  c = mix(c, vec3(1.0, 0.94, 0.80) * (0.34 + 0.75 * smoothstep(0.25, 0.75, tile(q).b)), disc); c += vec3(0.42, 0.46, 0.80) * (0.17 * exp(-d * 11.0) + 0.045 * exp(-d * 2.6));
  float veil = smoothstep(0.50, 0.82, tile(vec2(a * 1.9 + uTime * 0.004, e * 5.0)).a * 0.6 + tile(vec2(a * 4.6 + uTime * 0.007, e * 11.0)).b * 0.5) * smoothstep(0.95, 0.10, e);
  c = mix(c, vec3(0.036, 0.036, 0.110) + vec3(0.20, 0.20, 0.33) * exp(-d * 4.0), veil * 0.6);
  gl_FragColor = seen(c, 0.0);
}
`;
const FLOOD_VERTEX = /* glsl */`varying vec2 vPlace; void main() { vPlace = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** Golden light in the gap; it floods out and then sinks back into the hall. */
const FLOOD = /* glsl */`
uniform float uOpen, uFlood; varying vec2 vPlace;
${PAINT}
void main() {
  float gap = 0.012 + uOpen * 0.42, high = smoothstep(1.0, 0.45, abs(vPlace.y + 0.12)), side = max(0.0, abs(vPlace.x) - gap), ray = 0.75 + 0.5 * tile(vec2(vPlace.y * 5.0 + vPlace.x * 1.5, uTime * 0.12)).b;
  float a = (exp(-side * side * 160.0) * 0.80 + exp(-side * 5.5) * 0.26 * ray) * high * smoothstep(1.0, 0.7, abs(vPlace.x));
  gl_FragColor = vec4(vec3(1.0, 0.74, 0.36) * a * uFlood, 1.0);
}
`;

export function createGate(leaves: readonly [left: BufferGeometry, right: BufferGeometry], shared: Shared, pictures: Pictures) {
  const doors = new Group(), uOpen = { value: 0 }, uFlood = { value: 0 };
  const hung = leaves.map((shape, k) => {
    const uLeafX = { value: new Vector3(1, 0, 0) }, leaf = new Mesh(shape, new ShaderMaterial({ vertexShader: LEAF_VERTEX, fragmentShader: LEAF, uniforms: { ...shared, uDoor: { value: pictures.door }, uForm: { value: pictures.doorForm }, uOpen, uLeafX }, side: DoubleSide }));
    leaf.position.set((k ? 1 : -1) * DOOR.wide / 2, 0, DOOR.z);
    doors.add(leaf);
    return { leaf, uLeafX, side: k ? 1 : -1 };
  });
  const sky = new Mesh(new SphereGeometry(SKY_FAR, 24, 16), new ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: SKY, uniforms: shared, side: BackSide, depthWrite: false }));
  sky.frustumCulled = false; sky.renderOrder = -5;
  const flood = new Mesh(new PlaneGeometry(9, 13), new ShaderMaterial({ vertexShader: FLOOD_VERTEX, fragmentShader: FLOOD, uniforms: { ...shared, uOpen, uFlood }, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  flood.position.set(0, 4.9, DOOR.z + 0.30); flood.renderOrder = 15;
  return {
    doors, sky, flood,
    /** `lamps`: how far the hall itself is lit by now. */
    update(open: number, lamps: number): void {
      for (const { leaf, uLeafX, side } of hung) { leaf.rotation.y = side * -1 * open * OPEN_WIDE; uLeafX.value.set(Math.cos(leaf.rotation.y), 0, -Math.sin(leaf.rotation.y)); }
      uOpen.value = open; uFlood.value = 0.85 * smoothstep(0.004, 0.10, open) * (1 - 0.6 * smoothstep(0.08, 0.40, open)) * (1 - smoothstep(0.35, 0.90, open)) * (1 - lamps);
      flood.visible = uFlood.value > 0.003;
    },
  };
}
