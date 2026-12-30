// The ruined hall: marble floor, broken walls and columns, the great window
// whose ten panes catch fire one after the other, and everything that sways.
import { AdditiveBlending, DoubleSide, Group, Mesh, RingGeometry, ShaderMaterial } from 'three';
import type { Model } from '../../render/glb.ts';
import { hex, type Rgb } from '../../render/color.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';
import { PANES } from '../story.ts';
import { glsl, nightMaterial, type Shared } from './materials.ts';

export const ROSE = { y: 9.0, z: -6.6, radius: 4.3 } as const;
/** Fire bowls on the two whole columns. */
export const BRAZIERS = [[-6.452, 2.01, 3.725], [6.452, 2.01, 3.725]] as const;
export const GLASS: readonly Rgb[] = ['#4f6bff', '#6f5cff', '#9a4dff', '#c944f0', '#f03fc0', '#ff4488', '#ff5a55', '#ff7f36', '#ffa82e', '#ffd34a'].map(hex);
const FLOOR_RADIUS = 8.3, MARBLE = hex('#20244f'), MARBLE_2 = hex('#2f3570'), INLAY = hex('#e8b85c');

/** Which pane a place in the window belongs to, from 0 to 10, clockwise from the top. */
const PANE_AT = /* glsl */`
float paneAt(vec2 p) { return fract(0.25 - atan(p.y, p.x) / 6.2831853) * ${PANES}.0; }
float burns(float pane) { return smoothstep(0.0, 0.035, uPanes - pane); }
`;
const glassColor = `vec3[${PANES}](${GLASS.map(glsl).join(', ')})`;

/** Ten rays and rings of gold in dark marble, and the shine of the burning window on it. */
const FLOOR = /* glsl */`
{
  float r = length(vFloor), turn = atan(vFloor.x, vFloor.y) / 6.2831853, q = fract(turn * ${PANES}.0);
  float tile = mod(floor(r / 1.02) + floor(turn * 40.0), 2.0), soft = fwidth(r) * 0.8 + 0.004;
  float rings = 0.0;
  rings = max(rings, 1.0 - smoothstep(0.07 - soft, 0.07 + soft, abs(r - 1.45)));
  rings = max(rings, 1.0 - smoothstep(0.06 - soft, 0.06 + soft, abs(r - 4.55)));
  rings = max(rings, 1.0 - smoothstep(0.035 - soft, 0.035 + soft, abs(r - 4.85)));
  rings = max(rings, 1.0 - smoothstep(0.09 - soft, 0.09 + soft, abs(r - 7.55)));
  rings = max(rings, 1.0 - smoothstep(0.035 - soft, 0.035 + soft, abs(r - 7.85)));
  float ray = abs(abs(q - 0.5) * 2.0 - clamp((4.5 - r) / 3.0, 0.0, 1.0)) * max(r, 0.5) / 3.0;
  float rays = (1.0 - smoothstep(0.10 - soft, 0.10 + soft, ray)) * step(1.45, r) * step(r, 4.5);
  float spokes = (1.0 - smoothstep(0.035 - soft, 0.035 + soft, abs(q - 0.5) * r * ${(2 * Math.PI / PANES).toFixed(4)})) * step(4.9, r) * step(r, 7.5);
  float inlay = max(rings, max(rays, spokes));
  diffuseColor.rgb = mix(mix(${glsl(MARBLE)}, ${glsl(MARBLE_2)}, tile), ${glsl(INLAY)}, inlay);
  gloss = mix(0.62, 0.90, inlay);
  float away = vFloor.y - ${ROSE.z.toFixed(1)};
  vec2 hit = vec2(vFloor.x * 0.8, away * 0.95 + 3.6 - ${ROSE.y.toFixed(1)});
  float inside = 1.0 - smoothstep(${(ROSE.radius * 0.8).toFixed(2)}, ${(ROSE.radius * 1.25).toFixed(2)}, length(hit)), pane = paneAt(hit);
  vec3 glass[${PANES}] = ${glassColor};
  own += glass[int(min(pane, 9.0))] * inside * smoothstep(0.6, 2.0, length(hit)) * burns(pane) * 0.10 * (1.0 + inlay);
}
`;
/** A pane burns behind the bright edge that moves along it, like the hand of a clock. */
const WINDOW = /* glsl */`
{
  float middle = step(9.5, vPane), pane = paneAt(vGlass), lit = mix(burns(pane), uSunrise, middle);
  float edge = exp(-pow((uPanes - pane) * 9.0, 2.0)) * step(0.001, uPanes) * step(uPanes, 9.999) * (1.0 - middle);
  vec3 burning = mix(vColor.rgb, vColor.rgb * vec3(1.15, 1.0, 0.8) + vec3(0.12, 0.07, 0.0), uSunrise);
  diffuseColor.rgb = mix(vColor.rgb, ${glsl(hex('#10123a'))}, 0.72) * (1.0 - lit);
  gloss = 0.10 * (1.0 - lit);
  own += burning * lit * (0.92 + 0.07 * sin(uTime * 1.7 + vGlass.y * 2.0 + vGlass.x)) + vec3(1.0, 0.62, 0.25) * edge * (1.5 + 0.25 * sin(uTime * 5.0));
}
`;

function createFloor(shared: Shared): Mesh {
  const geometry = new RingGeometry(0.01, FLOOR_RADIUS, 72, 14).rotateX(-Math.PI / 2);
  return place(geometry, nightMaterial(shared, {
    name: 'floor', vertexTop: 'varying vec2 vFloor;', shape: 'vFloor = position.xz;', fragmentTop: `varying vec2 vFloor;${PANE_AT}`, color: FLOOR,
  }, { vertexColors: false }), { receives: true });
}
function createWindow(model: Model, shared: Shared): Mesh {
  return place(toGeometry(model), nightMaterial(shared, {
    name: 'window', vertexTop: 'varying vec2 vGlass; varying float vPane;', shape: `vGlass = position.xy - vec2(0.0, ${ROSE.y.toFixed(1)}); vPane = uv.x;`,
    fragmentTop: `varying vec2 vGlass; varying float vPane;${PANE_AT}`, color: WINDOW,
  }, { side: DoubleSide }));
}
/** Coloured light that falls from the burning panes to the floor. */
function createBeams(model: Model, shared: Shared): Mesh {
  const mesh = new Mesh(toGeometry(model), new ShaderMaterial({
    uniforms: { uTime: shared.uTime, uPanes: shared.uPanes, uSunrise: shared.uSunrise },
    vertexShader: `attribute vec4 color; uniform float uTime, uPanes; varying vec3 vBeam; varying float vLit;
      void main() { vBeam = color.rgb; vLit = clamp(uPanes - uv.x, 0.0, 1.0) * (0.86 + 0.14 * sin(uTime * 0.6 + uv.x * 1.9));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uSunrise; varying vec3 vBeam; varying float vLit;
      void main() { float most = max(vBeam.r, max(vBeam.g, vBeam.b)) + 0.0001;
        vec3 hue = mix(vBeam / most, vec3(1.0, 0.78, 0.42), uSunrise * 0.55);
        gl_FragColor = vec4(sRGBTransferOETF(vec4(hue, 1.0)).rgb * most * vLit * mix(0.24, 0.30, uSunrise), 1.0); }`,
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
  }));
  mesh.renderOrder = 15;
  return mesh;
}

export function createHall(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), stone = nightMaterial(shared, { name: 'stone' }), model = (name: string) => models.get(name)!;
  const drift = place(toGeometry(model('drift')), stone);
  const cloth = nightMaterial(shared, {
    name: 'banner', shape: 'transformed.z += (sin(uTime * 1.3 + uv.y * 5.0 + uv.x * 2.0) * 0.20 + sin(uTime * 2.1 + position.x * 2.0) * 0.06) * uv.y; transformed.x += sin(uTime * 0.9 + uv.x) * 0.10 * uv.y;', color: 'glow = 0.10;',
  }, { side: DoubleSide });
  const flames = placeMany(toGeometry(model('flame')), nightMaterial(shared, {
    name: 'flame', shape: `{ float up = max(0.0, position.y), way = uTime * 7.0 + instanceMatrix[3].x;
      transformed.x += (sin(way + up * 4.0) * 0.10 + sin(way * 1.7 + up * 7.0) * 0.05) * up; transformed.y *= 1.0 + 0.10 * sin(way * 1.3); }`, color: 'glow = 0.0; own += vColor.rgb * 1.15; diffuseColor.rgb = vec3(0.0);',
  }), BRAZIERS.length);
  const { array } = flames.instanceMatrix;
  BRAZIERS.forEach((at, i) => { for (const k of [0, 5, 10, 15]) array[i * 16 + k] = 1; array.set(at, i * 16 + 12); });
  group.add(place(toGeometry(model('hall')), stone, { casts: true, receives: true }), place(toGeometry(model('ivy')), nightMaterial(shared, { name: 'ivy' }, { side: DoubleSide }), { receives: true }), createFloor(shared),
    createWindow(model('glass'), shared), createBeams(model('beams'), shared), place(toGeometry(model('banner-0')), cloth), place(toGeometry(model('banner-1')), cloth), drift, flames);
  return {
    group,
    update(seconds: number): void { drift.position.y = 0.16 * Math.sin(seconds * 0.45); },
  };
}
