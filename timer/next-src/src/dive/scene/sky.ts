// What lies behind everything: the open water, and above it the sky with sun,
// moon, stars and banks of cloud.
import { Group, Matrix4, Vector3, Vector4 } from 'three';
import { lerp } from '../../core/ease.ts';
import { createBackdrop } from '../../render/backdrop.ts';
import { onScreen, valuesFor, type View } from '../../render/camera.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import type { Light } from '../light.ts';
import { CLOUDS, CLOUDS_RISEN, moonAt, sunAt } from '../views.ts';
import { SEA_AT, seaMaterial, type Shared } from './materials.ts';

const TOP = /* glsl */`
${SEA_AT}
uniform vec4 uSun, uMoon;      // x, y, size, clearness
uniform vec3 uPlane, uHalo;
uniform float uHorizon;
float cloudy(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
}
/** Light around the disc: a narrow bright ring and a wide faint one. */
vec3 glow(float r, vec4 orb) { float off = max(0.0, r - 1.0) * orb.z; return uHalo * orb.w * (0.30 * exp(-off * 18.0) + 0.09 * exp(-off * 4.5)); }
vec2 onDisc(vec4 orb, vec2 way) { return (way - vec2(orb.x * uShape, orb.y)) / orb.z; }
`;
const PAINT = /* glsl */`
  float up = (vAt.y - uHorizon) / (1.0 - uHorizon);
  if (up > 0.0) {
    c = up < 0.42 ? mix(uLow, uMid, smoothstep(0.0, 0.42, up)) : mix(uMid, uTop, (up - 0.42) / 0.58);
    vec2 m = onDisc(uMoon, way), s = onDisc(uSun, way);
    float r = length(m), disc = smoothstep(1.0, 1.0 - fwidth(r) * 1.5, r) * uMoon.w;
    if (uStars > 0.01) c += (stars(0.35 + 0.65 * up) + stars(0.30 + 0.60 * up, 1.7)) * (1.0 - disc);
    if (uMoon.w > 0.001) {
      c += glow(r, uMoon);
      vec2 q = m * 2.1 + 5.0;
      float seas = clamp((0.55 * cloudy(q) + 0.30 * cloudy(q * 2.3 + 5.0) + 0.15 * cloudy(q * 6.0 + 7.0) - 0.47) * 5.0, 0.0, 1.0);
      c = mix(c, mix(vec3(1.0, 0.90, 0.63), vec3(0.74, 0.56, 0.53), 0.62 * seas) * (1.0 - 0.10 * r * r), disc);
    }
    if (uSun.w > 0.001) {
      float d = length(s);
      c += glow(d, uSun);
      c = mix(c, vec3(1.0, 0.90, 0.56), uSun.w * smoothstep(1.0, 1.0 - fwidth(d) * 1.5, d));
    }
  } else c = uPlane;
  if (vAt.y < uWater.y) c = seaAt(vAt.y);
`;
const CLOUD_KINDS = 3, PER_CLOUD = 3, DEPTH = 120, CLOUD_SIZE = 0.75;

export function createSky(models: ReadonlyMap<string, Model>, shared: Shared) {
  const own = { uSun: { value: new Vector4() }, uMoon: { value: new Vector4() }, uPlane: { value: new Vector3() }, uHalo: { value: new Vector3() }, uHorizon: { value: 0.5 }, uSea: shared.uSea, uWater: { value: shared.uWater.value.clone() } };
  const sky = createBackdrop(own, { top: TOP, paint: PAINT }), group = new Group(), pale = { value: new Vector3() }, deep = { value: new Vector3() };
  const cloth = seaMaterial(shared, {
    name: 'cloud', uniforms: { uPale: pale, uDeep: deep }, shape: 'transformed += objectNormal * 0.05 * sin(uTime * 0.35 + position.x * 2.0 + instanceMatrix[3].x);',
    fragmentTop: 'uniform vec3 uPale, uDeep;', color: 'diffuseColor.rgb = mix(uDeep, uPale, vColor.r); glow = 0.30; gloss = 0.0;',
  });
  const clouds = Array.from({ length: CLOUD_KINDS }, (_, k) => placeMany(toGeometry(models.get(`cloud-${k}`)!), cloth, PER_CLOUD)), matrix = new Matrix4(), scale = new Vector3();
  group.add(sky.mesh, ...clouds);

  function setClouds(shape: number, view: View, seconds: number, risen: number): void {
    const a = valuesFor(CLOUDS, shape), b = valuesFor(CLOUDS_RISEN, shape);
    for (const mesh of clouds) mesh.count = 0;
    for (let i = 0; i * 3 < a.length; i++) {
      const v = (k: number) => lerp(a[i * 3 + k]!, b[i * 3 + k]!, risen), mesh = clouds[i % CLOUD_KINDS]!, { at, scale: far } = onScreen(view, shape, v(0) + 0.03 * Math.sin(seconds * 0.05 + i * 2.1), v(1), DEPTH);
      mesh.setMatrixAt(mesh.count++, matrix.makeTranslation(...at).scale(scale.setScalar(v(2) * far * CLOUD_SIZE)));
    }
    for (const mesh of clouds) mesh.instanceMatrix.needsUpdate = true;
  }
  return {
    group,
    /** `water`: the lower edge and the surface in the picture; `horizon`: where the sea ends in the picture. */
    update(light: Light, seconds: number, shape: number, view: View, { surface, horizon }: { readonly surface: number; readonly horizon: number }, risen: number): void {
      const size = 1 / (Math.tan(view.fov * Math.PI / 360) * view.distance), sun = sunAt(shape, light.sunUp), moon = moonAt(shape, light.moon, light.greatMoon);
      sky.update(light, seconds, shape);
      own.uSun.value.set(sun[0], sun[1], sun[2] * size, light.sunUp > 0 ? 1 : 0); own.uMoon.value.set(moon[0], moon[1], moon[2] * size, light.moon > 0 ? 1 : 0);
      own.uPlane.value.set(...light.planeFar); own.uHalo.value.set(...light.cloudLight); own.uHorizon.value = horizon; own.uWater.value.set(shared.uWater.value.x, surface);
      pale.value.set(...light.cloudLight); deep.value.set(...light.cloudDark);
      setClouds(shape, view, seconds, risen);
    },
  };
}
