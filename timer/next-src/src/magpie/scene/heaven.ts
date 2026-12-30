// High up: the sky lanterns, one more every ten seconds, and the two stars that
// come closer as the Cowherd and the Weaver Girl do.
import { AdditiveBlending, BufferAttribute, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Matrix4, Mesh, ShaderMaterial } from 'three';
import { place as placeOf } from '../../core/place.ts';
import { onScreen, type View } from '../../render/camera.ts';
import { hex } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import type { createGlow } from '../../render/glow.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { lampsAt, MOST_LAMPS, starsAt } from '../heaven.ts';
import type { Night } from '../night.ts';
import { heartAt } from '../story.ts';
import { createTinted, tell, tints, type Shared } from './materials.ts';

const TONES = [['#ff5a3a', '#ffe06a'], ['#ff4a8a', '#ffc0a0'], ['#ffa02a', '#fff4a0'], ['#c04aff', '#ffb0f0']].map(([top, foot]) => [hex(top!), hex(foot!)] as const);
const LAMP_DEPTH = 5.2, LAMP_SIZE = 0.50, STAR_DEPTH = 16, HIS = hex('#8ad4ff'), HERS = hex('#ff9ce0');

/** Four long rays and four short ones around a white heart. */
const STAR = /* glsl */`
varying vec2 vCorner; varying vec4 vGlow;
void main() {
  vec2 p = abs(vCorner), q = abs(mat2(0.7071, -0.7071, 0.7071, 0.7071) * vCorner);
  float r = length(vCorner), long_ = max(0.0, 1.0 - max(p.x, p.y)) * exp(-min(p.x, p.y) * 34.0), brief = max(0.0, 1.0 - 2.4 * max(q.x, q.y)) * exp(-min(q.x, q.y) * 40.0);
  float light = long_ * long_ * 1.1 + brief * 0.7 + exp(-r * r * 160.0) * 1.6 + 0.16 * pow(max(0.0, 1.0 - r), 3.0);
  vec3 c = mix(vGlow.rgb, vec3(1.0), clamp(light * 0.75 - 0.15, 0.0, 1.0)) * light * vGlow.a;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(min(c, vec3(1.0)), 1.0)).rgb, 1.0);
}
`;
const STAR_VERTEX = /* glsl */`
attribute vec4 aSpot, aGlow; varying vec2 vCorner; varying vec4 vGlow;
void main() { vCorner = position.xy; vGlow = aGlow; vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0); at.xy += position.xy * aSpot.w; gl_Position = projectionMatrix * at; }
`;
function createTwinStars() {
  const geometry = new InstancedBufferGeometry(), spot = new InstancedBufferAttribute(new Float32Array(8), 4), glow = new InstancedBufferAttribute(new Float32Array(8), 4);
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute('aSpot', spot); geometry.setAttribute('aGlow', glow); geometry.instanceCount = 2;
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: STAR_VERTEX, fragmentShader: STAR, transparent: true, depthWrite: false, blending: AdditiveBlending }));
  mesh.frustumCulled = false; mesh.renderOrder = 13;
  return {
    mesh,
    update(night: Night, view: View, shape: number): void {
      const heart = heartAt(night);
      starsAt(night).forEach(([x, y], k) => {
        const { at, scale } = onScreen(view, shape, x, y, STAR_DEPTH), high = Math.tan(view.fov * Math.PI / 360) * view.distance;
        spot.setXYZW(k, ...at, high * scale * (night.tall ? 0.085 : 0.15) * (0.94 + 0.06 * Math.sin(night.seconds * 1.1 + k * 2) + 0.24 * heart));
        glow.setXYZW(k, ...(k ? HERS : HIS), 0.95 + 0.10 * heart);
      });
      spot.needsUpdate = true; glow.needsUpdate = true;
    },
  };
}
export function createHeaven(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), tone = tints(), matrix = new Matrix4(), geometry = toGeometry(models.get('sky-lamp')!), tones = new InstancedBufferAttribute(new Float32Array(MOST_LAMPS), 1).setUsage(DynamicDrawUsage), stars = createTwinStars();
  geometry.setAttribute('aTone', tones);
  const lamps = placeMany(geometry, createTinted(shared, tone, { bright: '1.35', haze: 0 }), MOST_LAMPS);
  TONES.forEach(([top, foot], k) => { tell({ value: tone.uLow.value[k]! }, top); tell({ value: tone.uHigh.value[k]! }, foot); tell({ value: tone.uRim.value[k]! }, top); });
  lamps.instanceMatrix.setUsage(DynamicDrawUsage);
  group.add(lamps, stars.mesh);
  return {
    group,
    update(night: Night, view: View, shape: number, halos: ReturnType<typeof createGlow>): void {
      const all = lampsAt(night);
      all.forEach(({ x, y, size, tone: kind, lean }, k) => {
        const { at } = onScreen(view, shape, x, y, LAMP_DEPTH), big = size * LAMP_SIZE;
        lamps.setMatrixAt(k, toMatrix(matrix, placeOf(at, 0, big, lean))); tones.setX(k, kind);
        halos.add(at[0], at[1], at[2] - 0.4, big * 3.4, TONES[kind]![0], 0.50); halos.add(at[0], at[1] - 0.1 * big, at[2] + 0.5, big * 0.95, TONES[kind]![1], 0.34);
      });
      lamps.count = all.length; lamps.visible = all.length > 0; lamps.instanceMatrix.needsUpdate = true; tones.needsUpdate = true;
      stars.update(night, view, shape);
    },
  };
}
