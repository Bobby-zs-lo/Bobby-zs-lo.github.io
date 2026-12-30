// The sky behind everything, painted on the screen itself: three colours, stars,
// and what a world paints on top (moon, sun).
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import type { Rgb } from './color.ts';
import { CHANCE } from './noise.ts';

const VERTEX = /* glsl */`
varying vec2 vAt;
void main() { vAt = position.xy; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`;
const TOP = /* glsl */`
uniform vec3 uTop, uMid, uLow;
uniform float uStars, uTime, uShape;
varying vec2 vAt;
${CHANCE}/** With fine above 1: a second, denser set of smaller ones. */
vec3 stars(float h, float fine) {
  vec2 grid = vec2(vAt.x * uShape, vAt.y) * 15.0 * fine, cell = floor(grid);
  float pick = chance(cell), size = 0.025 + 0.07 * pow(chance(cell + 1.3), 5.0);
  vec2 spot = vec2(chance(cell + 3.1), chance(cell + 7.7)) * 0.7 + 0.15;
  float star = smoothstep(size, size * 0.3, length(fract(grid) - spot)) * step(0.62, pick);
  return vec3(0.82, 0.88, 1.0) * star * uStars * (0.7 + 0.3 * sin(uTime * (0.7 + pick) + pick * 40.0)) * smoothstep(0.28, 0.65, h);
}
vec3 stars(float h) { return stars(h, 1.0); }
`;
export interface Heaven { readonly skyTop: Rgb; readonly skyMid: Rgb; readonly skyLow: Rgb; readonly stars: number }

/** `paint` may change `c`, the colour; it knows `way`, the place in the picture in heights of the screen, and `h`, the height from 0 to 1. `cover` is how far the stars are hidden there. */
export function createBackdrop<U extends Record<string, { value: unknown }>>(own: U, { top = '', cover = '0.0', paint }: { readonly top?: string; readonly cover?: string; readonly paint: string }) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const uniforms = { uTop: { value: new Vector3() }, uMid: { value: new Vector3() }, uLow: { value: new Vector3() }, uStars: { value: 0 }, uTime: { value: 0 }, uShape: { value: 1 }, ...own };
  const fragmentShader = `${TOP}${top}
    void main() {
      float h = vAt.y * 0.5 + 0.5;
      vec3 c = h < 0.48 ? mix(uLow, uMid, smoothstep(0.02, 0.48, h)) : mix(uMid, uTop, (h - 0.48) / 0.52);
      vec2 way = vec2(vAt.x * uShape, vAt.y);
      if (uStars > 0.01) c += stars(h) * (1.0 - ${cover});
      ${paint}
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
    }`;
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 10;             // after the solid things, so that hidden sky costs nothing
  return {
    mesh, uniforms: own,
    update({ skyTop, skyMid, skyLow, stars }: Heaven, seconds: number, shape: number): void {
      uniforms.uTop.value.set(...skyTop); uniforms.uMid.value.set(...skyMid); uniforms.uLow.value.set(...skyLow);
      uniforms.uStars.value = stars; uniforms.uTime.value = seconds; uniforms.uShape.value = shape;
    },
  };
}
