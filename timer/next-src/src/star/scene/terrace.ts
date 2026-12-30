// The round terrace above the clouds. Its paving is painted, not built: rings
// of marble slabs, a brass star of twenty rays, and the snow of the last winter.
import { BufferAttribute, BufferGeometry, Group, Vector3 } from 'three';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import { starMaterial, type Dress, type Shared } from './materials.ts';

/** As in art/star/terrace.py. */
export const MIDDLE = [-0.30, 0, 0.25] as const, TERRACE_R = 7.2;
const EDGE = TERRACE_R - 0.21, RINGS = [0, 0.4, 0.9, 1.5, 2.2, 3, 3.9, 4.9, 6, EDGE], AROUND = 72;

/** Snow lies on whatever looks up. */
export const SNOWY = 'float lies = smoothstep(0.30, 0.72, vFacing.y + 0.5 * (tile(vWorld.xz * 2.0).b - 0.5)) * uSnow; diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); gloss *= 1.0 - lies; own += SNOW * lies * 0.08;';
const PAVING: Dress = {
  name: 'paving', uniforms: {},
  fragmentTop: /* glsl */`
    uniform vec3 uStarWay; float bare = 1.0;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    /** 1 inside a line of half width w at a distance d, soft over one pixel, and fainter where it is thinner than one. */
    float line(float d, float w, float px) { return clamp((w - d) / px + 0.5, 0.0, 1.0) * min(1.0, 2.0 * w / px + 0.15); }
  `,
  color: /* glsl */`
    {
      vec2 p = vWorld.xz - vec2(${MIDDLE[0].toFixed(2)}, ${MIDDLE[2].toFixed(2)});
      float r = length(p), a = atan(p.x, p.y), px = max(length(fwidth(p)) * 0.7, 0.0005);
      float marks[9] = float[9](0.0, 0.55, 1.25, 2.05, 2.95, 3.9, 4.86, 5.9, 7.2);
      int k = 0; for (int i = 1; i < 8; i++) if (r > marks[i]) k = i;
      float n = k == 0 ? 1.0 : float(6 * k + 6), at = fract((a - 0.11 * float(k)) / 6.2831853) * n, slab = floor(at), across = fract(at);
      float seam = min(min(r - marks[k], marks[k + 1] - r) + (k == 0 ? r : 0.0), k == 0 ? 9.0 : min(across, 1.0 - across) / n * 6.2831853 * r);
      vec4 grain = tile(p * 0.9 + float(k) * 3.1 + slab * 1.7);
      vec3 stone = mix(vec3(0.275, 0.238, 0.392), vec3(0.694, 0.623, 0.716), mix(0.45, 1.0, hash(vec2(slab, float(k) + 0.5)))) * mix(0.86, 1.06, hash(vec2(slab + 9.0, float(k))));
      stone *= 0.86 + 0.28 * grain.b; stone = mix(stone, stone * 0.62, smoothstep(0.62, 0.86, grain.g) * 0.55);
      stone *= 1.0 - 0.72 * line(seam, 0.011, px);
      float step_ = 0.31415927, i = floor(a / step_ + 0.5), away = a - i * step_, along = r * cos(away), side = abs(r * sin(away));
      bool big = mod(i + 40.0, 2.0) < 0.5; float long_ = big ? 2.92 : 1.90, wide = big ? 0.15 : 0.09;
      float brass = line(side, wide * (along < 1.05 ? (along - 0.55) / 0.5 : (long_ - along) / (long_ - 1.05)), px) * step(0.55, along) * step(along, long_);
      brass = max(brass, max(max(line(abs(r - 0.525), 0.025, px), line(abs(r - 2.997), 0.018, px)), max(line(abs(r - 3.109), 0.009, px), max(line(abs(r - 4.895), 0.015, px), line(abs(r - 5.935), 0.015, px)))));
      float drift = tile(p * 0.55 + 14.0).b, lies = smoothstep(-0.10, 0.12, uSnow * 0.74 - drift + 0.02) * (0.62 + 0.38 * smoothstep(0.0, 0.03, seam)) * (0.80 + 0.35 * (grain.b - 0.3));
      diffuseColor.rgb = mix(stone * 0.62, big ? vec3(0.76, 0.392, 0.069) : vec3(0.60, 0.30, 0.055), brass); gloss = mix(0.42, 0.93, brass);
      diffuseColor.rgb = mix(diffuseColor.rgb, SNOW, lies); gloss *= 1.0 - lies; bare = 1.0 - lies; own += SNOW * lies * 0.05;
    }`,
  /** Polished stone mirrors the star, softly. */
  last: /* glsl */`
    { vec3 toEye = normalize(cameraPosition - vWorld), n = normalize(vec3((tile(vWorld.xz * 1.1).b - 0.48) * 0.10, 1.0, (tile(vWorld.zx * 1.1 + 4.0).b - 0.48) * 0.10));
      float k = max(0.0, dot(reflect(-toEye, n), uStarWay)); totalEmissiveRadiance += uGlowing * (pow(k, 22.0) * 0.10 + pow(k, 120.0) * 0.16) * bare; }`,
};
function disc(): BufferGeometry {
  const at: number[] = [], index: number[] = [];
  RINGS.forEach((r, i) => { for (let j = 0; j < AROUND; j++) {
    const a = j / AROUND * Math.PI * 2, next = (j + 1) % AROUND;
    at.push(MIDDLE[0] + Math.sin(a) * r, 0, MIDDLE[2] + Math.cos(a) * r);
    if (i > 0) index.push((i - 1) * AROUND + j, i * AROUND + j, i * AROUND + next, (i - 1) * AROUND + j, i * AROUND + next, (i - 1) * AROUND + next);
  } });
  const g = new BufferGeometry(), points = at.length / 3;
  g.setAttribute('position', new BufferAttribute(Float32Array.from(at), 3)); g.setAttribute('normal', new BufferAttribute(Float32Array.from({ length: points * 3 }, (_, i) => i % 3 === 1 ? 1 : 0), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(points * 4).fill(0), 4)); g.setIndex(index);
  return g;
}
export function createTerrace(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), uStarWay = { value: new Vector3(0, 0, -1) };
  group.add(place(disc(), starMaterial(shared, { ...PAVING, uniforms: { uStarWay } }), { receives: true }), place(toGeometry(models.get('kerb')!), starMaterial(shared, { name: 'snowy', color: SNOWY }), { casts: true, receives: true }));
  return { group, update(ringAt: readonly [number, number, number]): void { uStarWay.value.set(...ringAt).normalize(); } };
}
