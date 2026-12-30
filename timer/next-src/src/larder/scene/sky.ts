// The sky over the oak: sun, a moon that looks a little like a cheese, clouds, and rows of hills with pines.
import { DoubleSide, Group, Matrix4, ShaderMaterial, Vector3, Vector4 } from 'three';
import { createBackdrop } from '../../render/backdrop.ts';
import { onScreen, valuesFor, type View } from '../../render/camera.ts';
import { hex, mix } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import type { Light } from '../light.ts';
import { CLOUDS, HILLS, MOON, MOON_SIZE, SUN, SUN_SIZE } from '../views.ts';
import { glsl, softMaterial, type Shared } from './materials.ts';

const CRATERS: readonly (readonly [number, number, number])[] = [[-0.42, 0.34, 0.24], [0.30, 0.46, 0.15], [0.42, -0.12, 0.27], [-0.18, -0.32, 0.19], [-0.62, -0.22, 0.12], [0.10, -0.66, 0.14], [0.02, 0.12, 0.10]];
const FACE = glsl(hex('#fff0bd')), HOLE = glsl(hex('#f3d68c'));
const TOP = /* glsl */`
uniform vec4 uMoon, uSun;      // x, y, size, clearness
uniform vec3 uSunColor;
vec2 onMoon(vec2 way) { return (way - vec2(uMoon.x * uShape, uMoon.y)) / uMoon.z; }
float disc(float r, float clear) { return smoothstep(1.0, 1.0 - fwidth(r) * 1.5, r) * clear; }
`;
const PAINT = /* glsl */`
  if (uSun.w > 0.001) {
    float s = length(way - vec2(uSun.x * uShape, uSun.y)) / uSun.z;
    c += uSunColor * uSun.w * 0.30 * exp(-1.5 * max(0.0, s - 1.0));
    c = mix(c, uSunColor, disc(s, uSun.w));
  }
  if (uMoon.w > 0.001) {
    vec2 m = onMoon(way); float r = length(m), hole = 0.0;
    c += vec3(0.75, 0.68, 0.42) * uMoon.w * 0.20 * exp(-2.2 * max(0.0, r - 1.0));
    if (r < 1.0) {
      ${CRATERS.map(([x, y, size]) => `hole = max(hole, smoothstep(${size.toFixed(2)}, ${(size - 0.03).toFixed(2)}, length(m - vec2(${x.toFixed(2)}, ${y.toFixed(2)}))));`).join('\n      ')}
    }
    c = mix(c, mix(${FACE}, ${HOLE}, hole) * (0.97 - 0.10 * smoothstep(0.6, 1.0, r)), disc(r, uMoon.w));
  }
`;
const MOST_CLOUDS = 3;
/** A row of pines goes on to the right in its own mirror image, so that it fills wide screens. */
const HILL_WIDE = 20;
/** Share of the sky's colour in the three rows of hills, from far to near. */
const HAZE = [0.75, 0.35, 0] as const;

function hillMaterial(near: Vector3, low: Vector3): ShaderMaterial {
  return new ShaderMaterial({
    side: DoubleSide, uniforms: { uFar: { value: near }, uLow: { value: low } },
    vertexShader: 'attribute vec4 color; varying float vLow; void main() { vLow = smoothstep(0.0, 1.0, color.g / max(0.001, color.r + color.g)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform vec3 uFar, uLow; varying float vLow; void main() { gl_FragColor = vec4(mix(uFar, uLow, min(1.0, vLow * 2.2)), 1.0);
      #include <colorspace_fragment>
    }`,
  });
}

export function createSky(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), sky = createBackdrop({ uMoon: { value: new Vector4() }, uSun: { value: new Vector4() }, uSunColor: { value: new Vector3() } }, { top: TOP, cover: 'disc(length(onMoon(way)), uMoon.w)', paint: PAINT });
  const cloud = { value: new Vector3() }, clouds = placeMany(toGeometry(models.get('puff')!), softMaterial(shared, { name: 'cloud', uniforms: { uCloud: cloud }, fragmentTop: 'uniform vec3 uCloud;', color: 'diffuseColor.rgb = uCloud; glow = 0.30; gloss = 0.0;' }), MOST_CLOUDS);
  const hills = HAZE.map((_, k) => placeMany(toGeometry(models.get(`hill-${k}`)!), hillMaterial(new Vector3(), new Vector3()), 2));
  group.add(sky.mesh, clouds, ...hills);
  const matrix = new Matrix4(), size3 = new Vector3();

  function orbs(light: Light, shape: number, view: View): void {
    const size = 1 / (Math.tan(view.fov * Math.PI / 360) * view.distance), { uMoon, uSun, uSunColor } = sky.uniforms, [sx, sLow, sHigh] = valuesFor(SUN, shape) as [number, number, number], [mx, mLow, mHigh] = valuesFor(MOON, shape) as [number, number, number];
    uSun.value.set(sx, sLow + (sHigh - sLow) * light.sunUp, SUN_SIZE * size, light.sun); uSunColor.value.set(...light.sunColour);
    uMoon.value.set(mx, mLow + (mHigh - mLow) * light.moonUp, MOON_SIZE * size, light.moon);
  }
  function drift(light: Light, seconds: number, shape: number, view: View): void {
    const spots = valuesFor(CLOUDS, shape);
    cloud.value.set(...light.cloud); clouds.visible = light.clouds > 0.01;
    for (let i = 0; i < MOST_CLOUDS; i++) {
      const [x, y, depth, s] = spots.slice(i * 4, i * 4 + 4) as [number, number, number, number], { at, scale } = onScreen(view, shape, x + 0.05 * Math.sin(seconds * 0.05 + i * 2.1) + (x > 0 ? 0.35 : -0.35) * (1 - light.clouds), y, depth);
      clouds.setMatrixAt(i, matrix.makeTranslation(...at).scale(size3.setScalar(s * scale)));
    }
    clouds.instanceMatrix.needsUpdate = true;
  }
  function rows(light: Light, shape: number, view: View): void {
    const spots = valuesFor(HILLS, shape);
    hills.forEach((hill, i) => {
      const [x, y, depth, s] = spots.slice(i * 4, i * 4 + 4) as [number, number, number, number], { at, scale } = onScreen(view, shape, x, y, depth), { uFar, uLow } = (hill.material as ShaderMaterial).uniforms as { uFar: { value: Vector3 }; uLow: { value: Vector3 } }, far = mix(light.hillFar, light.skyMid, HAZE[i]!);
      for (const k of [0, 1]) hill.setMatrixAt(k, matrix.makeTranslation(at[0] + k * HILL_WIDE * s * scale, at[1], at[2]).scale(size3.set(k ? -s * scale : s * scale, s * scale, s * scale)));
      hill.instanceMatrix.needsUpdate = true;
      uFar.value.set(...far); uLow.value.set(...mix(far, light.hillLow, 0.7));
    });
  }
  return {
    group,
    update(light: Light, seconds: number, shape: number, view: View): void {
      sky.update(light, seconds, shape); orbs(light, shape, view); drift(light, seconds, shape, view); rows(light, shape, view);
    },
  };
}
