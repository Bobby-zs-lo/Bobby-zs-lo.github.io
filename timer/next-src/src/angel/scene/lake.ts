// The frozen lake: black ice that mirrors everything, white cracks deep in it,
// blown snow, and the dial that the great ring throws on it. Thirty long marks
// of the dial light up, one for every ten seconds of a five-minute timer.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector3, type Object3D, type Scene, type WebGLRenderer } from 'three';
import { CRACK_AWAY, createCracks } from '../../render/cracks.ts';
import { TILES } from '../../render/tiles.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { STANDS } from '../place.ts';
import { noteCome, NOTES, notesAt } from '../story.ts';
import { DIM, tell, type Shared } from './materials.ts';
import { createMirror } from '../../render/mirror.ts';

const VERTEX = 'uniform mat4 uSeen; varying vec4 vSeen; varying vec3 vAt; void main() { vAt = position; vSeen = uSeen * vec4(position, 1.0); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }';
const FRAGMENT = /* glsl */`
uniform sampler2D uMirrored; uniform vec3 uDeep, uTone, uSnowLit, uDial, uMist, uSongAt; uniform vec4 uLamps[2]; uniform vec3 uLampColors[2]; uniform float uSnow, uNotes, uDialPower;
varying vec4 vSeen; varying vec3 vAt;
${CRACK_AWAY}${TILES}${DIM}
/** A white crack in the ice; far away it grows faint instead of thin. */
float crack(vec2 p, float wide) { float aa = fwidth(p.x) + fwidth(p.y); return smoothstep(wide + aa * 0.8, wide * 0.25, max(0.0, crackAway(p) - 0.012)) * wide / (wide + aa * 0.45); }
vec3 mirrored(vec2 at) { return pow(texture2D(uMirrored, at).rgb, vec3(2.2)); }
float band(float r, float middle, float wide, float aa) { return smoothstep(wide * 0.5 + aa, wide * 0.5 - aa * 0.2, abs(r - middle)) * min(1.0, wide / aa); }
/** Marks around the dial: how much of one covers this place. gap: free space at both ends of a mark, as an angle. */
float marks(float a, float r, float aa, float count, float gap) { float step_ = 6.28318 / count, q = abs(fract(a / step_) - 0.5) * step_; return smoothstep(step_ * 0.5 - gap + aa / r, step_ * 0.5 - gap - aa / r, q); }
float dial(vec2 q) {
  float r = length(q), aa = fwidth(r) + 0.002;
  if (r > 4.6 || r < 2.7) return 0.0;
  float a = atan(q.x, q.y); a += step(a, 0.0) * 6.28318;
  float all = band(r, 4.25, 0.030, aa) + 0.6 * band(r, 4.02, 0.014, aa) + 0.8 * band(r, 3.10, 0.022, aa) + 0.5 * band(r, 2.98, 0.012, aa);
  all += 0.8 * band(r, 3.92, 0.11, aa) * marks(a + 0.026, r, aa, 120.0, 0.0215);
  float k = floor(a / 6.28318 * ${NOTES}.0), lit = clamp(uNotes - k, 0.0, 1.0);
  return all + band(r, 3.42, 0.20, aa) * marks(a, r, aa, ${NOTES}.0, 0.024) * mix(0.10, 1.5, lit);
}
void main() {
  vec3 away = vAt - cameraPosition; float far = length(away); vec3 look = away / far; vec2 p = vAt.xz;
  vec4 fine = tile(p * 1.3), slow = tile(p * 0.16 + 3.0);
  vec2 warp = (fine.bg - 0.5) * 0.14;
  float near = smoothstep(70.0, 10.0, far), white = 0.85 * crack((p + warp * 1.6) * 0.23, 0.0032) + near * (0.55 * crack((p + warp) * 0.62 + 3.0, 0.0055) + 0.20 * crack((p + warp * 0.4) * 1.9 + 1.7, 0.010));
  float drift = smoothstep(0.47, 0.66, slow.b * 0.62 + slow.a * 0.22 + fine.b * 0.18 + 0.05 * tile(p * 0.7).g), snow = drift * uSnow;
  vec2 at = vSeen.xy / vSeen.w + (fine.br - 0.5) * vec2(0.007, 0.012) * near + (tile(p * 6.0).b - 0.5) * 0.003;
  // ice is a little rough: the picture in it is drawn out towards us
  float blur = 0.0035 + 0.006 * fine.a;
  vec3 seen = mirrored(at) * 0.34 + (mirrored(at + vec2(0.0, blur)) + mirrored(at - vec2(0.0, blur))) * 0.20 + (mirrored(at + vec2(blur * 0.4, blur * 2.2)) + mirrored(at - vec2(blur * 0.4, blur * 2.2))) * 0.13;
  float flat_ = 1.0 + look.y; vec3 c = mix(uDeep, seen * uTone, 0.52 + 0.40 * flat_ * flat_);
  for (int i = 0; i < 2; i++) { vec3 to = uLamps[i].xyz - vAt; float d = dot(to, to); c += uLampColors[i] * uLamps[i].w * (0.05 + 0.5 * (white + snow * 0.6)) / (d + 0.6); }
  vec3 lit = uSnowLit * (0.78 + 0.45 * (fine.b - 0.5) * 2.0);
  c = mix(c, lit, snow * 0.55); c = mix(c, lit * 2.0 + 0.16, clamp(white * (1.0 - 0.65 * uDim), 0.0, 1.0));
  c += uDial * dial(p - uSongAt.xz) * uDialPower;
  c = mix(c, uMist, smoothstep(40.0, 320.0, far) * 0.75);
  gl_FragColor = vec4(dimmed(c), 1.0);
  #include <colorspace_fragment>
}
`;
const WIDE = 420, NEAR = 16, FAR = -410;

export function createLake(shared: Shared, hidden: () => readonly Object3D[]) {
  const mirror = createMirror(() => [mesh, ...hidden()]), geometry = new BufferGeometry(), num = (value = 0) => ({ value }), vec = () => ({ value: new Vector3() });
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-WIDE, 0, NEAR, WIDE, 0, NEAR, WIDE, 0, FAR, -WIDE, 0, FAR]), 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const u = { ...mirror.uniforms, uTiles: shared.uTiles, uDim: shared.uDim, uCracks: { value: createCracks() }, uDeep: vec(), uTone: vec(), uSnowLit: vec(), uDial: vec(), uMist: vec(), uSongAt: { value: new Vector3(...STANDS) }, uSnow: num(), uNotes: num(), uDialPower: num(), uLamps: { value: shared.uLampAt.value.slice(0, 2) }, uLampColors: { value: shared.uLampColor.value.slice(0, 2) } };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: VERTEX, fragmentShader: FRAGMENT, uniforms: u }));
  mesh.frustumCulled = false; mesh.renderOrder = 5;
  mesh.onBeforeRender = (renderer: WebGLRenderer, scene: Scene, camera) => mirror.draw(renderer, scene, camera);
  geometry.addEventListener('dispose', mirror.dispose);
  return {
    mesh,
    update(life: Life, light: Light): void {
      const { ambient, key } = light, bright = (i: 0 | 1 | 2): number => ambient[i] * light.ambientStrength * 0.55 + key[i] * light.keyStrength * 0.13;
      tell(u.uDeep, light.deep); tell(u.uTone, light.mirror); tell(u.uSnowLit, [0.80 * bright(0), 0.89 * bright(1), bright(2)]); tell(u.uDial, light.glow); tell(u.uMist, light.sky0, 0.55);
      const done = notesAt(life.progress);
      u.uSnow.value = light.snow; u.uNotes.value = life.finaleMs > 0 ? NOTES : Math.max(0, done - 1) + (done > 0 ? noteCome(done - 1, life) : 0); u.uDialPower.value = 0.85;
    },
  };
}
