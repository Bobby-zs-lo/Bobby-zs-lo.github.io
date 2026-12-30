// The spikes of the last cage: twenty halves of one shape. The shader throws away what is beyond the cut.
import { DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry } from 'three';
import type { Model } from '../../render/glb.ts';
import { toGeometry } from '../../render/models.ts';
import { halfAt, HALVES } from '../cage.ts';
import { SPIKES } from '../combo.ts';
import type { Light } from '../light.ts';
import { createGlass, GLASS_OUT } from './glass.ts';
import type { Shared } from './materials.ts';

const VERTEX = /* glsl */`
attribute vec4 color;
attribute vec4 aRow0, aRow1, aRow2, aCut;     // the joint; where the cut is, how it slants, which half, light of the cut
attribute vec4 aForm;                         // width, height, how much is there, a number of its own
varying vec2 vCut;
${GLASS_OUT}
void main() {
  vec3 p = position * vec3(aForm.x, aForm.y, aForm.x); vec4 q = vec4(p, 1.0); vec3 n = normal / vec3(aForm.x, max(aForm.y, 0.01), aForm.x);
  vAt = vec3(dot(aRow0, q), dot(aRow1, q), dot(aRow2, q)); vLooks = vec3(dot(aRow0.xyz, n), dot(aRow1.xyz, n), dot(aRow2.xyz, n));
  vSide = color.rgb; vHow = vec4(0.10 * aCut.w, 1.6, aForm.z, aForm.w);
  vCut = vec2((p.y - aCut.x - aCut.y * p.x) * aCut.z, aCut.w);
  gl_Position = aForm.z < 0.003 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`;
export function createCage(models: ReadonlyMap<string, Model>, shared: Shared) {
  const shape = toGeometry(models.get('spike')!), g = new InstancedBufferGeometry();
  g.setIndex(shape.getIndex()); for (const key of ['position', 'normal', 'color'] as const) g.setAttribute(key, shape.getAttribute(key));
  const rows = ['aRow0', 'aRow1', 'aRow2', 'aCut', 'aForm'].map(name => { const a = new InstancedBufferAttribute(new Float32Array(HALVES * 4), 4).setUsage(DynamicDrawUsage); g.setAttribute(name, a); return a; });
  const glass = createGlass(shared, g, { vertex: VERTEX, uniforms: {}, cutTop: 'varying vec2 vCut;', cut: 'if (vCut.x < 0.0) discard;', cutGlow: 'vec3(1.0, 0.80, 0.42) * vCut.y * (1.6 * exp(-vCut.x * 9.0) + (uFace < 0.0 ? 0.35 * exp(-vCut.x * 1.5) : 0.0))' });
  for (const m of glass.meshes) m.visible = false;
  return {
    meshes: glass.meshes,
    update(ms: number, light: Light): void {
      let any = false;
      SPIKES.forEach((spike, k) => ([0, 1] as const).forEach(half => {
        const { joint: { at, way: [x, y, z] }, wide, high, shown, hot } = halfAt(spike, half, ms), i = k * 2 + half, whole = ms < spike.cutMs;
        any ||= shown > 0;
        for (let r = 0; r < 3; r++) rows[r]!.setXYZW(i, x[r]!, y[r]!, z[r]!, at[r]!);
        rows[3]!.setXYZW(i, whole && !half ? 1e4 : high * spike.cutAt, whole ? 0 : spike.slant, half ? 1 : -1, hot);
        rows[4]!.setXYZW(i, wide, high, whole && half ? 0 : shown, k * 0.37 % 1);
      }));
      for (const m of glass.meshes) m.visible = any;
      if (any) { for (const a of rows) a.needsUpdate = true; glass.update({ ...light, milk: Math.max(0.55, light.milk) }); }
    },
  };
}
