// Everything that was built: stone, gold, iron, painted vault, lamps. How much light each lamp throws on
// each point was worked out before (art/hall/light.py); here the lamps get their colour and strength.
import { DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, type BufferGeometry } from 'three';
import { BAYS, NIGHT_TILE, ROSE_TILE, VAULT_TILE } from '../place.ts';
import { COMMON, MIRRORED, PAINT, type Shared } from './shared.ts';

/** One bay as it is now: which bay, the windows to its left, in it and to its right, and how brightly they shine. */
export interface Bay { readonly bay: number; readonly tiles: readonly [number, number, number]; readonly shine: readonly [number, number, number] }

const VERTEX = /* glsl */`
attribute vec4 color, light;
#ifdef BAYS
attribute float aBay; attribute vec3 aTiles, aShine;
#endif
varying vec3 vAt, vHere, vNormal, vHereNormal, vAlbedo, vLight, vTint; varying vec2 vUv; flat varying float vKind;
${COMMON}
void main() {
  vec4 l = light * light;
  vHere = position; vHereNormal = normal; vUv = uv; vAlbedo = color.rgb; vKind = floor(color.a * 255.0 + 0.5);
  vec3 at = position, n = normal;
#ifdef BAYS
  float s = sin(aBay * STEP), c = cos(aBay * STEP);
  at.xz = vec2(at.x * c - at.z * s, at.x * s + at.z * c); n.xz = vec2(n.x * c - n.z * s, n.x * s + n.z * c);
  float bay = atan(position.x, -position.z) / STEP, over = smoothstep(0.28, 0.72, abs(bay)) * step(3.0, length(position.xz));
  vec3 own = tintOf(aTiles.y, position.x, position.y) * aShine.y, next = bay > 0.0 ? tintOf(aTiles.z, position.x - 8.0, position.y) * aShine.z : tintOf(aTiles.x, position.x + 8.0, position.y) * aShine.x;
  vTint = mix(own, next, over);
#else
  vTint = vec3(0.50, 0.40, 0.62);
#endif
#ifdef OUTSIDE
  vLight = l.x * uFires[0] + l.y * uFires[1] + l.z * uFires[2] + l.w * uFires[3];
  vLight /= 1.0 + 0.42 * max(vLight.r, max(vLight.g, vLight.b));                   // close to the fire
#else
  vLight = l.x * uLamps[0] + l.y * uLamps[1] * (vTint * 1.9 + 0.10) + l.z * uLamps[2] + l.w * uLamps[3] * caught(at.xz);
#endif
  vAt = (modelMatrix * vec4(at, 1.0)).xyz; vNormal = mat3(modelMatrix) * n;
  gl_Position = projectionMatrix * viewMatrix * vec4(vAt, 1.0);
}
`;
const FRAGMENT = /* glsl */`
varying vec3 vAt, vHere, vNormal, vHereNormal, vAlbedo, vLight, vTint; varying vec2 vUv; flat varying float vKind;
${PAINT}${MIRRORED}
float slot(float x, float wide) { float d = abs(fract(x - 0.5) - 0.5), w = fwidth(x) + 0.0001; return 1.0 - smoothstep(wide, wide + w * 1.2, d); }
void main() {
  vec3 n = normalize(vNormal), away = cameraPosition - vAt, v = normalize(away), a = vAlbedo, c;
  if (dot(n, v) < 0.0) n = -n;
  float far = length(away); int kind = int(vKind + 0.5);
  vec3 side = abs(vHereNormal); vec2 q = side.y > 0.72 ? vHere.xz : side.x > side.z ? vHere.zy : vHere.xy;
  if (kind == 3 || kind == 4) {                                                   // gold and iron
    float worn = tile(q * 2.3).b; vec3 r = reflect(-v, normalize(n + (tile(q * 5.0).rgb - 0.5) * 0.04)), metal = kind == 3 ? vec3(1.0, 0.64, 0.20) : vec3(0.46, 0.48, 0.60);
    float edge = pow(1.0 - max(dot(n, v), 0.0), 5.0);
#ifdef OUTSIDE
    vec3 seenIn = mirroredOutside(vAt, r);
#else
    vec3 seenIn = mirrored(vAt, r, vTint);
#endif
    float reach = min(1.0, 0.10 + 2.6 * dot(vLight, vec3(0.33)));                 // where hardly any light comes, there is little to mirror
    c = seenIn * mix(metal, vec3(1.0), edge) * (0.62 + 0.5 * worn) * reach + metal * vLight * (kind == 3 ? 0.55 : 0.16) * (0.7 + 0.6 * worn);
  } else if (kind == 10) {                                                        // the painted vault
    vec3 paint = texture2D(uGlass, onSheet(${VAULT_TILE}.0, vec2(vUv.x, vUv.y))).rgb;
    float gold = smoothstep(0.02, 0.30, paint.r - paint.b), glint = tile(vUv * vec2(40.0, 86.0) + v.xz * 5.0).r;
    c = paint * (vLight * 1.25 + vec3(0.050, 0.055, 0.12)) + gold * vec3(1.0, 0.74, 0.34) * (vLight * 0.55 + 0.05) * smoothstep(0.35, 0.95, glint) * 2.2;
  } else if (kind == 6) {                                                         // glass that is not one of the worlds
#ifdef OUTSIDE
    c = texture2D(uGlass, onSheet(${ROSE_TILE}.0, vUv)).rgb * 1.55;
#else
    c = texture2D(uGlass, onSheet(${NIGHT_TILE}.0, vUv)).rgb * (0.55 + 0.30 * tile(vUv * 1.6 + uTime * 0.012).b) * uLamps[2] * 2.1;
#endif
  } else if (kind == 7) {                                                         // what shines by itself
#ifdef OUTSIDE
    vec2 lead = abs(fract(mat2(0.707, 0.707, -0.707, 0.707) * q * 1.5) - 0.5);       // light behind leaded glass
    c = a * a * (0.55 + 0.55 * tile(q * 0.35).b) * (1.0 - 0.85 * smoothstep(0.44, 0.47, max(lead.x, lead.y)));
#else
    if (vAt.y > 32.0) a *= vec3(0.13, 0.20, 0.52);                                  // the night sky
    float burns = vAt.y > 32.0 ? 0.8 : length(vAt.xz) < 5.4 ? uSun : caught(vAt.xz);
    vec3 hot = length(vAt.xz) < 5.4 && vAt.y < 32.0 ? mix(vec3(1.5, 0.72, 0.20), vec3(2.6, 2.0, 1.15), pow(max(dot(n, v), 0.0), 1.6)) : a * 1.6;
    c = mix(a * vec3(0.05, 0.05, 0.10), hot, burns);
#endif
  } else {
    float grain = tile(q * 0.9).b * 0.6 + tile(q * 4.1).b * 0.4; a *= 0.62 + 0.72 * grain;
    float open = 1.0;
    if (kind == 1) {                                                              // courses of blocks
      vec2 p = q / vec2(1.7, 0.72); p.x += 0.5 * mod(floor(p.y), 2.0); vec2 id = floor(p + 0.5);
      open = 1.0 - 0.45 * max(slot(p.x + 0.5, 0.010), slot(p.y + 0.5, 0.022)) * exp(-far * 0.008);
      a *= 0.80 + 0.40 * fract(sin(dot(floor(p), vec2(127.1, 311.7))) * 43758.5453);
    } else if (kind == 2) {
      vec2 p = vAt.xz / vec2(1.5, 1.5); open = 1.0 - 0.40 * max(slot(p.x, 0.012), slot(p.y, 0.012)); a *= 0.80 + 0.40 * fract(sin(dot(floor(p + 0.5), vec2(27.1, 61.7))) * 43758.5453);
    }
    if (kind == 8) a *= 0.50 + 0.35 * tile(q * 1.3).r;
    c = a * vLight * open;
    float edge = pow(1.0 - max(dot(n, v), 0.0), 4.0);                             // stone that hands have polished for centuries
    if (kind != 8 && kind != 9) c += (dot(vLight, vec3(0.30)) + 0.02) * vTint * edge * 0.30;
    if (kind == 9) c = vec3(0.002, 0.002, 0.006);
  }
  gl_FragColor = seen(c, far);
}
`;

export function stoneMaterial(shared: Shared, where: 'bays' | 'inside' | 'outside'): ShaderMaterial {
  return new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: shared, side: DoubleSide, defines: where === 'bays' ? { BAYS: 1 } : where === 'outside' ? { OUTSIDE: 1 } : {} });
}

/** One shape in all bays that can be seen. */
export function createBays(shape: BufferGeometry, material: ShaderMaterial) {
  const geometry = new InstancedBufferGeometry();
  for (const [name, attribute] of Object.entries(shape.attributes)) geometry.setAttribute(name, attribute);
  geometry.setIndex(shape.index);
  const [bay, tiles, shine] = ([['aBay', 1], ['aTiles', 3], ['aShine', 3]] as const).map(([name, size]) => {
    const attribute = new InstancedBufferAttribute(new Float32Array(BAYS * size), size).setUsage(DynamicDrawUsage);
    geometry.setAttribute(name, attribute);
    return attribute;
  }) as [InstancedBufferAttribute, InstancedBufferAttribute, InstancedBufferAttribute];
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  return {
    mesh,
    show(list: readonly Bay[]): void {
      list.forEach((b, i) => { bay.setX(i, b.bay); tiles.setXYZ(i, ...b.tiles); shine.setXYZ(i, ...b.shine); });
      geometry.instanceCount = list.length; mesh.visible = list.length > 0;
      for (const attribute of [bay, tiles, shine]) attribute.needsUpdate = true;
    },
  };
}
