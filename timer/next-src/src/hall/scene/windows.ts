// The eight worlds as stained glass. Every pane is a shape of its own: it shimmers by itself,
// and when somebody goes in, the panes part and let them through.
import { AdditiveBlending, Group, Mesh, PlaneGeometry, ShaderMaterial, type BufferGeometry } from 'three';
import { smoothstep } from '../../core/ease.ts';
import { BAYS, RADIUS, STEP, WINDOW } from '../place.ts';
import type { Bay } from './stone.ts';
import { COMMON, PAINT, type Shared } from './shared.ts';

const VERTEX = /* glsl */`
attribute vec4 color;                                                              // middle of the pane, and a number of its own
uniform float uTile, uParts; varying vec2 vPlace; varying vec3 vAt, vNormal; varying float vOwn, vGone;
${COMMON}
void main() {
  vec2 size = vec2(${WINDOW.wide.toFixed(3)}, ${WINDOW.high.toFixed(3)}), middle = (color.rg - vec2(0.5, 0.0)) * size;
  vPlace = position.xy / size + vec2(0.5, 0.0); vOwn = color.b;
  vec2 from = middle - vec2(0.0, 4.6); float far = length(from), goes = smoothstep(0.0, 1.0, clamp(uParts * 1.9 - far * 0.13 - color.b * 0.18, 0.0, 1.0));
  vec3 p = position; float turn = goes * (color.b - 0.5) * 5.0, c = cos(turn), s = sin(turn), tip = goes * (fract(color.b * 7.0) - 0.5) * 5.0;
  p.xy -= middle; p.xy *= 1.0 - 0.45 * goes; p.xy = mat2(c, s, -s, c) * p.xy; p.z += p.x * sin(tip); p.x *= cos(tip);
  p.xy += middle + normalize(from + vec2(0.001)) * goes * (2.4 + 2.2 * color.b); p.z += goes * goes * (3.0 + 7.0 * fract(color.b * 13.0));
  vGone = goes;
  // no pane lies quite even, so each catches the light at another moment
  vNormal = normalize(mat3(modelMatrix) * normalize(vec3((color.b - 0.5) * 0.30 + goes * sin(tip), (fract(color.b * 5.0) - 0.5) * 0.30, 1.0)));
  vAt = (modelMatrix * vec4(p, 1.0)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`;
const FRAGMENT = /* glsl */`
uniform float uTile, uShine, uRush; varying vec2 vPlace; varying vec3 vAt, vNormal; varying float vOwn, vGone;
${PAINT}
void main() {
  vec3 away = cameraPosition - vAt, v = normalize(away), c = texture2D(uGlass, onSheet(uTile, vPlace)).rgb;
  float cloud = tile(vPlace * vec2(1.3, 2.7) + vec2(uTime * 0.020, uTime * 0.006)).b, wave = tile(vPlace * vec2(7.0, 15.0) + vOwn * 7.0).b;
  float lit = (0.62 + 0.66 * cloud) * (0.80 + 0.36 * vOwn) * (0.84 + 0.32 * wave) + 0.16 * sin(uTime * (0.5 + vOwn) + vOwn * 40.0) * vOwn;
  // whoever turns fast sees the windows as soft colours, not as flickering panes
  c = mix(c, textureLod(uGlass, onSheet(uTile, clamp(vPlace, 0.06, 0.94)), 4.6).rgb, uRush); lit = mix(lit, 0.98, uRush);
  c = mix(vec3(dot(c, vec3(0.30, 0.55, 0.15))), c, 1.22); c = max(c, 0.0); c = c * c * 0.55 + c * 0.62;   // glass is deeper in colour than paint
  c *= lit * uShine * 1.35;
  vec3 r = reflect(-v, vNormal), to = normalize(vec3(0.0, 17.5, 0.0) - vAt); float near = max(dot(r, to), 0.0);
  c += uLamps[0] * (0.05 * pow(near, 6.0) + 0.55 * pow(near, 90.0)) + uLamps[3] * caught(vAt.xz) * 0.03 * pow(1.0 - max(dot(vNormal, v), 0.0), 2.0);
  c += vec3(1.0, 0.92, 0.74) * vGone * 0.9;
  gl_FragColor = seen(c, length(away) * 0.6);
}
`;
/** Behind the panes: the lead between them, and the light that breaks in when they part. */
const BEHIND = /* glsl */`
uniform float uTile, uParts, uShine, uRush; varying vec2 vPlace;
${PAINT}
void main() {
  float far = length((vPlace - vec2(0.5, 0.47)) * vec2(${WINDOW.wide.toFixed(2)}, ${WINDOW.high.toFixed(2)})), open = smoothstep(0.0, 1.0, uParts * 2.2 - far * 0.16);
  vec3 tint = textureLod(uGlass, onSheet(uTile, clamp(vPlace, 0.2, 0.8)), 5.0).rgb;
  gl_FragColor = seen(vec3(0.004, 0.004, 0.010) + tint * (0.012 + 0.75 * uRush * uShine) + (tint * 1.4 + vec3(1.0, 0.86, 0.62) * smoothstep(3.4, 0.0, far)) * open * 1.7, 0.0);
}
`;
const PLAIN = /* glsl */`varying vec2 vPlace; void main() { vPlace = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/** The air in front of a bright window glows. */
const BLOOM = /* glsl */`
uniform float uTile, uShine, uParts; varying vec2 vPlace;
${PAINT}
void main() {
  vec2 p = (vPlace - 0.5) * 2.0; float r = length(max(abs(p) - vec2(0.18, 0.40), 0.0) / vec2(0.82, 0.60)), soft_ = max(0.0, 1.0 - r);
  vec3 tint = textureLod(uGlass, onSheet(uTile, vec2(0.5, clamp(vPlace.y * 1.3 - 0.15, 0.25, 0.75))), 6.0).rgb;
  gl_FragColor = vec4(sRGBTransferOETF(vec4(tint, 1.0)).rgb * soft_ * soft_ * (0.17 * uShine + 0.5 * uParts), 1.0);
}
`;

/** `shapes`: the panes of every world, in the order of the menu. */
export function createWindows(shapes: readonly BufferGeometry[], shared: Shared) {
  const group = new Group(), plane = new PlaneGeometry(WINDOW.wide + 0.3, WINDOW.high + 0.3), air = new PlaneGeometry(WINDOW.wide * 2.5, WINDOW.high * 1.55), shelf = new Group();
  const uRush = { value: 0 };                       // 0 to 1: how fast the hall goes by
  const slots = Array.from({ length: BAYS }, (_, bay) => {
    const own = { uTile: { value: 0 }, uShine: { value: 0 }, uParts: { value: 0 } }, uniforms = { ...shared, ...own, uRush }, slot = new Group();
    const panes = new Mesh(shapes[0]!, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms, side: 2 }));
    const behind = new Mesh(plane, new ShaderMaterial({ vertexShader: PLAIN, fragmentShader: BEHIND, uniforms }));
    const bloom = new Mesh(air, new ShaderMaterial({ vertexShader: PLAIN, fragmentShader: BLOOM, uniforms, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    panes.frustumCulled = false;
    behind.position.set(0, WINDOW.high / 2, -0.05); bloom.position.set(0, WINDOW.high / 2, 1.15); bloom.renderOrder = 5;
    slot.add(panes, behind, bloom);
    slot.position.set(Math.sin(bay * STEP) * (RADIUS + WINDOW.deep), WINDOW.sill, -Math.cos(bay * STEP) * (RADIUS + WINDOW.deep)); slot.rotation.y = -bay * STEP;
    group.add(slot);
    return { slot, panes, bloom, own };
  });
  // every shape hangs somewhere in the scene, or its memory would never be given back
  shelf.visible = false; shelf.add(...shapes.map(s => new Mesh(s, slots[0]!.panes.material))); group.add(shelf);
  return {
    group,
    /** Not to be seen in the floor. */
    blooms: slots.map(s => s.bloom),
    /** `speed` in windows per second. */
    show(bays: readonly Bay[], front: number, speed: number, enterMs: number, enterLongMs: number): void {
      uRush.value = smoothstep(0.35, 1.6, Math.abs(speed));
      for (const { slot } of slots) slot.visible = false;
      for (const { bay, tiles, shine } of bays) {
        const { slot, panes, own } = slots[bay]!;
        slot.visible = true; panes.geometry = shapes[tiles[1]]!;
        own.uTile.value = tiles[1]; own.uShine.value = shine[1]; own.uParts.value = bay === front ? smoothstep(0, 1, enterMs / enterLongMs) * 1.35 : 0;
      }
    },
  };
}
