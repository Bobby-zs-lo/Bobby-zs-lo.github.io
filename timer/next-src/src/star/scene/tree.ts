// The wood of the tree. One skeleton for its whole life: branches lengthen from
// their roots, one division after another, and thicken; at the end snow lies on them.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Mesh, Vector3 } from 'three';
import { place } from '../../render/models.ts';
import type { Grown } from '../tree.ts';
import { SWAY, type Branch } from './branches.ts';
import { starMaterial, starShadow, type Dress, type Shared } from './materials.ts';

/** Rings along and points around a branch, by how often it has divided. */
const DETAIL = [[13, 14], [11, 11], [9, 9], [8, 7], [6, 5], [5, 4], [5, 3]] as const;
const CAP = [[0.55, 0.80], [0.90, 0]] as const;
const WOOD: Dress = {
  name: 'wood', vertexTop: `attribute vec3 aRoot; attribute vec3 aWood; uniform float uThick, uSnow; varying vec3 vBark;${SWAY}`,
  normal: 'vBark = vec3(uv, aWood.y);',
  shape: /* glsl */`{
    float e = grown(aWood.y), r = max(aWood.x * uThick * (aWood.y < 3.5 ? 1.0 : max(0.75, uThick)), 0.0065) * smoothstep(0.0, 0.25, e);
    vec3 line = mix(aRoot, position, e) * uSize;
    transformed = line + objectNormal * r + sway(line); transformed.y += uSnow * max(0.0, objectNormal.y) * min(0.030, 0.012 + r * 0.35);
  }`,
  fragmentTop: 'varying vec3 vBark;',
  color: /* glsl */`{
    vec4 furrow = tile(vec2(vBark.x * 2.0 + 0.6 * tile(vBark.xy * 0.5).b, vBark.y * 0.55));
    diffuseColor.rgb = mix(vec3(0.150, 0.082, 0.115), vec3(0.330, 0.190, 0.205), 0.12 + 0.12 * vBark.z) * (0.34 + 1.75 * furrow.r * (0.45 + furrow.b));
    float lies = smoothstep(0.10, 0.50, vFacing.y + 0.5 * (furrow.b - 0.5)) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); own += SNOW * lies * 0.16; }`,
};
function grow(branches: readonly Branch[]): BufferGeometry {
  const at: number[] = [], normal: number[] = [], uv: number[] = [], root: number[] = [], wood: number[] = [], index: number[] = [], n = new Vector3(), b = new Vector3(), way = new Vector3(), out = new Vector3();
  for (const { line, from, to, depth, foot } of branches) {
    const [rings, sides] = DETAIL[depth]!, curve = new CatmullRomCurve3([...line], false, 'catmullrom', 0.5), start = line[0]!, first = at.length / 3, long = curve.getLength();
    n.set(1, 0, 0);
    for (let i = 0; i < rings + CAP.length; i++) {                                 // the last rings close the end like a dome
      const t = Math.min(1, i / (rings - 1)), p = curve.getPoint(t), [on, wide] = CAP[i - rings] ?? [0, 1]; curve.getTangent(t, way); p.addScaledVector(way, on * to);
      if (Math.abs(n.dot(way)) > 0.95) n.set(0, 0, 1);
      n.addScaledVector(way, -n.dot(way)).normalize(); b.crossVectors(way, n);
      for (let j = 0; j <= sides; j++) {
        const a = j / sides * Math.PI * 2; out.copy(n).multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a));
        at.push(p.x, p.y, p.z); normal.push(out.x, out.y, out.z); root.push(start.x, start.y, start.z); wood.push((from + (to - from) * t + Math.max(0, foot * 0.94 - from) * Math.exp(-((t * long / (foot * 1.7 + 0.001)) ** 2))) * wide, depth, t); uv.push(j / sides * 4, long * t * 3 + depth);
        if (i > 0 && j > 0) { const k = first + i * (sides + 1) + j; index.push(k - 1, k - sides - 2, k - sides - 1, k - 1, k - sides - 1, k); }
      }
    }
  }
  const g = new BufferGeometry(), set = (name: string, list: readonly number[], size: number) => g.setAttribute(name, new BufferAttribute(Float32Array.from(list), size));
  set('position', at, 3); set('normal', normal, 3); set('uv', uv, 2); set('aRoot', root, 3); set('aWood', wood, 3);
  g.setAttribute('color', new BufferAttribute(new Float32Array(at.length / 3 * 4), 4)); g.setIndex(index);
  return g;
}
export type TreeSize = { readonly uSize: { value: number }; readonly uDepth: { value: number } };
export function createWood(branches: readonly Branch[], shared: Shared, size: TreeSize): { readonly mesh: Mesh; update(grown: Grown): void } {
  const uThick = { value: 1 }, dress = { ...WOOD, uniforms: { ...size, uThick } }, mesh = place(grow(branches), starMaterial(shared, dress), { casts: true, receives: true, shape: starShadow(shared, dress) });
  mesh.frustumCulled = false;
  return { mesh, update({ thick }): void { uThick.value = thick; } };
}
