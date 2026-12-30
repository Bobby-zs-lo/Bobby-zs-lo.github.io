// What floats: the halo of the star over the things before it, the light in the
// keeper's hands, the glow of the gems, the snow, and the petals and sparks of the new morning.
import { BufferAttribute, BufferGeometry, DoubleSide, DynamicDrawUsage, Group, InstancedBufferAttribute, Mesh, Points, ShaderMaterial, Vector3 } from 'three';
import { lerp, smoothstep } from '../../core/ease.ts';
import { randomAt } from '../../core/rng.ts';
import { mix, WHITE, type Rgb } from '../../render/color.ts';
import { createGlow } from '../../render/glow.ts';
import { openAt, wreathAt } from '../finale.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { GEMS } from '../story.ts';
import { STANDS, type RingSpot } from '../views.ts';
import { sizeNow } from './heaven.ts';
import type { Held } from './keeper.ts';
import type { Shared } from './materials.ts';
import { LIGHTS, quads } from './night.ts';
import { GEM_COLORS } from './ring.ts';

const FLAKES = 520, PETALS = 230, GIFTS = 1_300;
/** A box of air before and around the terrace; what leaves it on one side comes in on the other. */
const BOX = 'const vec3 LOW = vec3(-1.0, 0.02, -7.0), WIDE = vec3(2.0, 6.2, 11.6); uniform float uTime, uHalf;\nvec3 inBox(vec3 own, vec3 drift) { vec3 p = LOW + fract(own + drift) * WIDE; p.x *= uHalf * (9.8 - p.z) + 0.6; return p; }\n';
const SNOW_VERTEX = /* glsl */`
uniform float uPixels, uMany; varying float vShown;
${BOX}
void main() {
  float own = float(gl_VertexID) / ${FLAKES}.0;
  vec3 p = inBox(position, vec3(-uTime * 0.018 * (0.6 + own), -uTime * (0.075 + 0.055 * fract(own * 17.0)), 0.0)); p.x += 0.12 * sin(uTime * 0.9 + own * 60.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
  vShown = step(own, uMany) * smoothstep(2.6, 5.0, gl_Position.w) * smoothstep(0.02, 0.4, p.y);
  gl_PointSize = clamp((0.013 + 0.020 * fract(own * 31.0)) * uPixels * projectionMatrix[1][1] / gl_Position.w, 2.0, 40.0);
}
`;
const SNOW = /* glsl */`
varying float vShown;
void main() { gl_FragColor = vec4(0.93, 0.96, 1.0, vShown * 0.92 * smoothstep(1.0, 0.45, length(gl_PointCoord * 2.0 - 1.0))); if (gl_FragColor.a < 0.01) discard; }
`;
const PETAL_VERTEX = /* glsl */`
attribute vec4 aOwn; uniform float uMany; varying vec3 vTint; varying vec2 vOn;
${BOX}
void main() {
  vec3 at = inBox(aOwn.xyz, vec3(-uTime * 0.026 * (0.6 + aOwn.w), -uTime * (0.040 + 0.030 * aOwn.w), 0.0)); at += vec3(0.20 * sin(uTime * 1.1 + aOwn.w * 60.0), 0.0, 0.14 * cos(uTime * 0.9 + aOwn.w * 40.0));
  float a = uTime * (0.8 + aOwn.w) + aOwn.w * 50.0, b = uTime * 1.3 + aOwn.x * 50.0;
  vec3 side = vec3(cos(a), sin(a) * sin(b), sin(a) * cos(b)), up = normalize(cross(side, vec3(sin(b), 0.4, cos(b))));
  vOn = position.xy; float size = (0.040 + 0.030 * aOwn.w) * step(aOwn.y, uMany) * smoothstep(0.02, 0.5, at.y);
  vTint = (aOwn.w < 0.35 ? vec3(1.0) : aOwn.w < 0.7 ? vec3(1.0, 0.69, 0.84) : vec3(0.76, 0.90, 1.0)) * (0.72 + 0.28 * abs(side.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(at + (side * position.x * 0.62 + up * position.y * (1.0 - 0.25 * abs(position.x))) * size, 1.0);
}
`;
/** Narrow where it was held, broad and notched at the other end. */
const PETAL = 'varying vec3 vTint; varying vec2 vOn;\nvoid main() { float up = vOn.y * 0.5 + 0.5, x = abs(vOn.x); if (x > 0.95 * pow(sin(3.0 * pow(up, 1.5) + 0.14), 0.8) || up > 0.90 + 0.5 * x) discard; gl_FragColor = vec4(vTint * (0.80 + 0.20 * up), 1.0);\n#include <colorspace_fragment>\n}';
/** The last gift of the star: its sparks fly outwards with the rings of light. While they are fast they are faint,
 * or thousands of them would make every spot on their way flicker. */
const GIFT_VERTEX = /* glsl */`
attribute vec3 aTint; uniform float uOpen, uPixels, uTime, uRadius; uniform vec3 uFrom; varying vec3 vTint;
void main() {
  float own = position.z, open = uOpen * (0.75 + 0.5 * own);
  gl_Position = projectionMatrix * viewMatrix * vec4(uFrom + vec3(position.xy * open * uRadius, 0.0), 1.0); gl_Position.z = gl_Position.w * 0.9996;
  gl_PointSize = max(1.6, (own > 0.88 ? 0.0085 : 0.0040) * uPixels);
  vTint = aTint * (0.75 + 0.35 * sin(uTime * (0.8 + own * 2.0) + own * 80.0)) * smoothstep(0.0, 0.10, uOpen) * mix(0.16, 1.0, smoothstep(0.45, 0.95, uOpen)) * smoothstep(-1.5, -0.9, position.y * open);
}
`;
const DOT = 'varying vec3 vTint;\nvoid main() { gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint, 1.0)).rgb * smoothstep(1.0, 0.2, length(gl_PointCoord * 2.0 - 1.0)), 0.0); }';
const HELD_VERTEX = /* glsl */`
uniform vec4 uSpot; uniform vec3 uTint; varying vec2 vAt; varying vec3 vTint;
void main() { vAt = position.xy * 9.0; vTint = uTint; vec4 at = viewMatrix * vec4(uSpot.xyz, 1.0); at.xy += position.xy * uSpot.w; at.z += 0.12; gl_Position = projectionMatrix * at; }
`;
/** A small star with four long and four short rays, as fine as embroidery. */
const HELD = /* glsl */`
varying vec2 vAt; varying vec3 vTint;
float ray(vec2 p, float long_, float thin) { p = abs(p); return exp(-p.x / long_ - p.y * thin) + exp(-p.y / long_ - p.x * thin); }
void main() {
  float r = length(vAt), light = 1.6 * exp(-r * r * 1.4) + 1.1 * ray(vAt, 1.9, 4.5) + 0.55 * ray(vec2(vAt.x + vAt.y, vAt.y - vAt.x) * 0.7071, 0.9, 5.0) + 0.10 * exp(-r * r / 7.0);
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vTint * light * smoothstep(9.0, 4.0, r), 1.0)).rgb, 0.0);
}
`;
function gifts(): BufferGeometry {
  const at = new Float32Array(GIFTS * 3), tint = new Float32Array(GIFTS * 3), tints: readonly Rgb[] = [WHITE, [1, 0.77, 0.38], [0.52, 0.80, 1], [1, 0.53, 0.63]], g = new BufferGeometry();
  for (let k = 0; k < GIFTS; k++) { const n = (i: number): number => randomAt(910 + i, k), a = n(0) * Math.PI * 2, far = 0.12 + 2.3 * n(1) ** 1.3; at.set([Math.cos(a) * far, Math.sin(a) * far, n(2)], k * 3); tint.set(tints[Math.floor(n(3) * 4)]!, k * 3); }
  g.setAttribute('position', new BufferAttribute(at, 3)); g.setAttribute('aTint', new BufferAttribute(tint, 3));
  return g;
}
const scatter = (count: number, size: 3 | 4, seed: number): Float32Array => Float32Array.from({ length: count * size }, (_, i) => randomAt(seed, i));

export function createAir(shared: Shared) {
  const group = new Group(), num = (value = 0): { value: number } => ({ value }), uTime = shared.uTime, uPixels = num(1_000), uHalf = num(0.3);
  const snow = { uTime, uPixels, uHalf, uMany: num() }, fall = { uTime, uHalf, uMany: num() }, gift = { uTime, uPixels, uOpen: num(), uRadius: num(1), uFrom: { value: new Vector3() } }, hand = { uSpot: { value: [0, 0, 0, 1] }, uTint: { value: new Vector3() } };
  const points = (geometry: BufferGeometry, material: ShaderMaterial, order: number): Points => { const p = new Points(geometry, material); p.frustumCulled = false; p.renderOrder = order; p.onBeforeRender = r => { uPixels.value = r.domElement.height; }; return p; };
  const flakes = points(new BufferGeometry().setAttribute('position', new BufferAttribute(scatter(FLAKES, 3, 881), 3)), new ShaderMaterial({ vertexShader: SNOW_VERTEX, fragmentShader: SNOW, uniforms: snow, transparent: true, depthWrite: false }), 22);
  const shell = points(gifts(), new ShaderMaterial({ ...LIGHTS, vertexShader: GIFT_VERTEX, fragmentShader: DOT, uniforms: gift }), 13);
  const shapes = quads(); shapes.setAttribute('aOwn', new InstancedBufferAttribute(scatter(PETALS, 4, 883), 4).setUsage(DynamicDrawUsage)); shapes.instanceCount = PETALS;
  const petals = new Mesh(shapes, new ShaderMaterial({ vertexShader: PETAL_VERTEX, fragmentShader: PETAL, uniforms: fall, side: DoubleSide })), held = new Mesh(quads(), new ShaderMaterial({ ...LIGHTS, vertexShader: HELD_VERTEX, fragmentShader: HELD, uniforms: hand })), halo = createGlow(GEMS + 6, 'halo'), dust = createGlow(90, 'spark');
  petals.frustumCulled = held.frustumCulled = false; held.renderOrder = 21;
  group.add(flakes, shell, petals, held, halo.mesh, dust.mesh);

  /** The light in which the keeper becomes a child again: sparks that wind up around the figure. */
  const wreath = (life: Life, tint: Rgb): void => {
    const shine = wreathAt(life.finaleMs);
    dust.begin();
    if (shine > 0) for (let k = 0; k < 84; k++) {
      const own = randomAt(661, k), up = (randomAt(662, k) + life.seconds * (0.22 + 0.16 * own)) % 1, a = own * 40 + up * 7, r = 0.62 * (1.05 - 0.6 * up) + 0.12 * own;
      dust.add(STANDS[0] + Math.cos(a) * r, 0.05 + up * 2.5, STANDS[2] + Math.sin(a) * r, 0.022 + 0.034 * own, mix(tint, WHITE, own), shine * Math.sin(up * Math.PI) ** 0.6);
    }
    dust.end();
  };
  return {
    group,
    update(life: Life, light: Light, spot: RingSpot, keeper: Held, halfWidth: number, gem: (k: number) => { readonly at: Rgb; readonly lit: number; readonly size: number }): void {
      const over = life.finaleMs > 0, size = sizeNow(life), pale = mix(light.crownIn, WHITE, 0.3), { at, shine, inStaff, high } = keeper, flicker = 1 + 0.05 * Math.sin(life.seconds * 2.3), wreathing = wreathAt(life.finaleMs);
      uHalf.value = halfWidth;
      snow.uMany.value = over ? smoothstep(2_600, 600, life.finaleMs) : smoothstep(0.80, 0.93, life.progress); flakes.visible = snow.uMany.value > 0;
      fall.uMany.value = over ? smoothstep(4_200, 9_500, life.finaleMs) : 0; petals.visible = fall.uMany.value > 0;
      gift.uOpen.value = over ? openAt(life.finaleMs) : 0; gift.uRadius.value = spot.radius; gift.uFrom.value.set(...spot.at); shell.visible = gift.uOpen.value > 0;
      hand.uSpot.value = [...at, high * lerp(0.40, 0.23, inStaff) * (0.55 + 0.45 * shine) * flicker]; hand.uTint.value.set(...mix(pale, WHITE, 0.4)).multiplyScalar(shine * 1.15); held.visible = shine > 0.01;
      halo.begin();
      halo.add(spot.at[0], spot.at[1], spot.at[2] + spot.radius * 0.2, spot.radius * (over ? 0.9 : size * 1.55 + 0.35), light.crownIn, over ? 0.30 * smoothstep(1_300, 3_600, life.finaleMs) : 0.20);
      halo.add(at[0], at[1], at[2], high * lerp(0.36, 0.17, inStaff) * flicker, pale, lerp(0.42, 0.34, inStaff) * shine);
      if (wreathing > 0) halo.add(STANDS[0], 1.0, STANDS[2], 2.0, pale, 0.55 * wreathing);
      for (let k = 0; k < GEMS; k++) { const g = gem(k); halo.add(...g.at, g.size * 0.24, GEM_COLORS[k]!, 0.62 * g.lit); }
      halo.end(); wreath(life, pale);
    },
  };
}
