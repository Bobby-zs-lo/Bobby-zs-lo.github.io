// The ten swords of light, each in its own colour: white hot in the middle.
import { BufferGeometry, CustomBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, type BufferAttribute } from 'three';
import type { Model } from '../../render/glb.ts';
import { toGeometry } from '../../render/models.ts';
import { HUES } from '../light.ts';
import { SWORDS } from '../story.ts';
import type { SwordNow } from '../swords.ts';

const VERTEX = /* glsl */`
attribute vec4 aRow0, aRow1, aRow2, aHue; varying vec3 vLooks, vEye; varying vec4 vHue; varying float vAlong;
void main() {
  vec4 p = vec4(position, 1.0); vec3 at = vec3(dot(aRow0, p), dot(aRow1, p), dot(aRow2, p)), looks = vec3(dot(aRow0.xyz, normal), dot(aRow1.xyz, normal), dot(aRow2.xyz, normal));
  vec4 seen = viewMatrix * vec4(at, 1.0); vLooks = mat3(viewMatrix) * looks; vEye = -seen.xyz; vHue = aHue; vAlong = position.y; gl_Position = projectionMatrix * seen;
}
`;
const FRAGMENT = /* glsl */`
varying vec3 vLooks, vEye; varying vec4 vHue; varying float vAlong;
void main() {
  float side = abs(dot(normalize(vLooks), normalize(vEye)));
  vec3 c = mix(vHue.rgb * vHue.rgb, vHue.rgb, 0.35 + 0.65 * side) + vec3(0.10 + 0.45 * smoothstep(0.55, 0.95, vAlong) * side);
  c = mix(mix(vec3(0.05, 0.04, 0.16), vHue.rgb, 0.25 + 0.75 * pow(1.0 - side, 2.0)), c, smoothstep(0.10, 0.15, vAlong));    // the grip is dark
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb * vHue.a, 0.72 * vHue.a);
}
`;
export function createBlades(models: ReadonlyMap<string, Model>) {
  const shape: BufferGeometry = toGeometry(models.get('spirit')!), geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', shape.getAttribute('position') as BufferAttribute); geometry.setAttribute('normal', shape.getAttribute('normal') as BufferAttribute); geometry.setIndex(shape.index);
  const row = (name: string): InstancedBufferAttribute => { const a = new InstancedBufferAttribute(new Float32Array(SWORDS * 4), 4).setUsage(DynamicDrawUsage); geometry.setAttribute(name, a); return a; };
  const rows = [row('aRow0'), row('aRow1'), row('aRow2')], hue = row('aHue');
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }));
  mesh.frustumCulled = false; mesh.renderOrder = 16;
  return {
    mesh,
    /** `bright` 1 is solid; below that they are like glass. */
    update(swords: readonly SwordNow[], bright: number): void {
      let count = 0;
      swords.forEach(({ at, way: [x, y, z], scale: s, power }, k) => {
        if (power <= 0.01) return;
        rows.forEach((r, i) => r.setXYZW(count, x[i]! * s, y[i]! * s, z[i]! * s, at[i]!)); hue.setXYZW(count, ...HUES[k]!, power * bright); count++;
      });
      geometry.instanceCount = count; mesh.visible = count > 0;
      for (const a of [...rows, hue]) a.needsUpdate = count > 0;
    },
  };
}
