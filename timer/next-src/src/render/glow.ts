// Soft round lights that always face the viewer: the halo around torches and
// lamps, the sparks of the fireworks, and the dust where a stone lands.
import { AdditiveBlending, BufferAttribute, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial } from 'three';
import type { Rgb } from './color.ts';
import { NOISE } from './noise.ts';

const VERTEX = /* glsl */`
attribute vec4 aSpot;    // position, size
attribute vec4 aGlow;    // colour, strength
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vSeed;
void main() {
  vGlow = aGlow; vCorner = position.xy; vSeed = fract(aSpot.yz * 0.13 + aSpot.xy * 0.07) * 9.0;
  vec4 at = viewMatrix * vec4(aSpot.xyz, 1.0);
  at.xy += position.xy * aSpot.w;
  gl_Position = projectionMatrix * at;
}
`;
const HALO = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float fade = 1.0 - r;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb * vGlow.a * fade * fade, 1.0);
}
`;
/** A bright middle with a small halo. Colours are brightened before they fade, so that faint light keeps its colour. */
const SPARK = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float core = smoothstep(0.46, 0.34, r);
  float halo = (1.0 - r) * (1.0 - r) * 0.45;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(mix(vGlow.rgb, vec3(1.0), core * 0.4), 1.0)).rgb, min(1.0, core + halo) * vGlow.a);
}
`;
const PUFF = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  gl_FragColor = vec4(vGlow.rgb, vGlow.a * smoothstep(1.0, 0.55, r));
  #include <colorspace_fragment>
}
`;
/** A lick of fire: a puff with torn edges that burn away as it fades. */
const FLAME = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vSeed;
${NOISE}void main() {
  vec2 p = vCorner * 1.7 + vSeed;
  float torn = 0.62 * soft(p) + 0.38 * soft(p * 2.3 + 4.0), body = 1.0 - length(vCorner);
  float shown = smoothstep(0.0, 0.30, body + (torn - 0.62) * 0.95);
  gl_FragColor = vec4(vGlow.rgb * (0.75 + 0.75 * torn * body + 0.25), vGlow.a * shown);
  #include <colorspace_fragment>
}
`;
/** Air in water: a bright edge, hardly anything inside, and a small window of light. */
const BUBBLE = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float r = length(vCorner);
  if (r > 1.0) discard;
  float edge = smoothstep(0.55, 0.92, r) * smoothstep(1.0, 0.94, r), shine = smoothstep(0.30, 0.12, length(vCorner - vec2(-0.36, 0.40)));
  gl_FragColor = vec4(mix(vGlow.rgb, vec3(1.0), shine), vGlow.a * min(1.0, 0.16 + 0.70 * edge + shine));
  #include <colorspace_fragment>
}
`;
const LOOKS = { halo: HALO, spark: SPARK, puff: PUFF, flame: FLAME, bubble: BUBBLE } as const;

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);

const STREAK_VERTEX = /* glsl */`
attribute vec4 aFrom, aTo;    // position, half width
attribute vec4 aGlow;         // colour, strength
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vWide;     // place across times width, and width: so the sides stay straight
void main() {
  vGlow = aGlow; vCorner = position.xy;
  vec4 a = viewMatrix * vec4(aFrom.xyz, 1.0), b = viewMatrix * vec4(aTo.xyz, 1.0);
  vec2 along = b.xy - a.xy;
  along = length(along) > 0.0001 ? normalize(along) : vec2(0.0, 1.0);
  bool head = position.x > 0.0;
  vec4 at = head ? b : a;
  vWide = vec2(position.y, 1.0) * (head ? aTo.w : aFrom.w);
  at.xy += vec2(-along.y, along.x) * vWide.x;
  gl_Position = projectionMatrix * at;
}
`;
const STREAK = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner;
void main() {
  float across = 1.0 - smoothstep(0.35, 1.0, abs(vCorner.y));
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb, vGlow.a * across);
}
`;
/** Light in water: soft at the sides, and it fades with the distance. */
const SHAFT = /* glsl */`
varying vec4 vGlow; varying vec2 vCorner; varying vec2 vWide;
void main() {
  float y = vWide.x / vWide.y, side = max(0.0, 1.0 - y * y), far = vCorner.x * 0.5 + 0.5;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(vGlow.rgb, 1.0)).rgb * vGlow.a * side * side * pow(1.0 - far, 1.4) * smoothstep(0.0, 0.03, far), 1.0);
}
`;

/** Glowing lines, for the trails of the fireworks, or shafts of light. */
export function createStreaks(most: number, look: 'line' | 'shaft' = 'line') {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(QUAD, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const [from, to, glow] = ['aFrom', 'aTo', 'aGlow'].map(name => {
    const attribute = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, attribute);
    return attribute;
  }) as [InstancedBufferAttribute, InstancedBufferAttribute, InstancedBufferAttribute];
  const mesh = new Mesh(geometry, new ShaderMaterial({
    vertexShader: STREAK_VERTEX, fragmentShader: look === 'shaft' ? SHAFT : STREAK, transparent: true, depthWrite: false, side: DoubleSide, blending: look === 'shaft' ? AdditiveBlending : NormalBlending,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 19;
  let count = 0;
  return {
    mesh,
    begin(): void { count = 0; },
    add(a: Spot, aWidth: number, b: Spot, bWidth: number, color: Rgb, strength: number): void {
      if (count >= most || strength <= 0.002) return;
      from.setXYZW(count, a[0], a[1], a[2], aWidth);
      to.setXYZW(count, b[0], b[1], b[2], bWidth);
      glow.setXYZW(count, color[0], color[1], color[2], strength);
      count++;
    },
    end(): void {
      geometry.instanceCount = count;
      mesh.visible = count > 0;
      if (count) sendChanged([from, to, glow], count);
    },
  };
}
type Spot = readonly [number, number, number];

function sendChanged(attributes: readonly InstancedBufferAttribute[], count: number): void {
  for (const attribute of attributes) { attribute.clearUpdateRanges(); attribute.addUpdateRange(0, count * 4); attribute.needsUpdate = true; }
}

/** A list of lights that can be written again every frame. */
export function createGlow(most: number, look: keyof typeof LOOKS) {
  const geometry = new InstancedBufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(QUAD, 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const spot = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage);
  const glow = new InstancedBufferAttribute(new Float32Array(most * 4), 4).setUsage(DynamicDrawUsage);
  geometry.setAttribute('aSpot', spot); geometry.setAttribute('aGlow', glow);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    vertexShader: VERTEX, fragmentShader: LOOKS[look], transparent: true, depthWrite: false, blending: look === 'halo' ? AdditiveBlending : NormalBlending,
  }));
  mesh.frustumCulled = false; mesh.renderOrder = 20;
  let count = 0;
  return {
    mesh,
    begin(): void { count = 0; },
    add(x: number, y: number, z: number, size: number, color: Rgb, strength: number): void {
      if (count >= most || strength <= 0.002) return;
      spot.setXYZW(count, x, y, z, size);
      glow.setXYZW(count, color[0], color[1], color[2], strength);
      count++;
    },
    end(): void {
      geometry.instanceCount = count;
      mesh.visible = count > 0;
      if (count) sendChanged([spot, glow], count);
    },
  };
}
