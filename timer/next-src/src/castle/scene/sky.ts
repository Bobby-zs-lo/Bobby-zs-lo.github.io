import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3 } from 'three';
import { CHANCE } from '../../render/noise.ts';
import type { Light } from '../light.ts';

const VERTEX = /* glsl */`
varying vec2 vAt;
void main() { vAt = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.9999, 1.0); }
`;
const FRAGMENT = /* glsl */`
uniform vec3 uTop, uMid, uLow;
uniform float uStars, uTime, uShape;
varying vec2 vAt;
${CHANCE}void main() {
  float h = vAt.y;
  vec3 c = h < 0.48 ? mix(uLow, uMid, smoothstep(0.02, 0.48, h)) : mix(uMid, uTop, (h - 0.48) / 0.52);
  if (uStars > 0.01) {
    vec2 grid = vec2(vAt.x * uShape, vAt.y) * 26.0;
    vec2 cell = floor(grid);
    float pick = chance(cell);
    vec2 spot = vec2(chance(cell + 3.1), chance(cell + 7.7)) * 0.7 + 0.15;
    float size = 0.03 + 0.05 * chance(cell + 1.3);
    float star = smoothstep(size, size * 0.3, length(fract(grid) - spot)) * step(0.66, pick);
    c += vec3(1.0, 0.95, 0.85) * star * uStars * (0.65 + 0.35 * sin(uTime * (0.8 + pick) + pick * 40.0)) * smoothstep(0.22, 0.6, h);
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (chance(gl_FragCoord.xy) - 0.5) / 255.0;
}
`;

export function createSky() {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const uniforms = { uTop: { value: new Vector3() }, uMid: { value: new Vector3() }, uLow: { value: new Vector3() }, uStars: { value: 0 }, uTime: { value: 0 }, uShape: { value: 1 } };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, depthWrite: false }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;             // after the solid things, so that hidden sky costs nothing
  return {
    mesh,
    update(light: Light, seconds: number, shape: number) {
      uniforms.uTop.value.set(...light.skyTop); uniforms.uMid.value.set(...light.skyMid); uniforms.uLow.value.set(...light.skyLow);
      uniforms.uStars.value = Math.max(0, (light.night - 0.62) / 0.38);
      uniforms.uTime.value = seconds; uniforms.uShape.value = shape;
    },
  };
}
