// The great ring around the star: ten gems that take the colours of its life,
// a hundred marks between them, and two thin hoops that wander around it.
import { Group, Mesh, Vector3 } from 'three';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import type { Life } from '../life.ts';
import { GEMS, gemLit, MARKS, markLit } from '../story.ts';
import type { RingSpot } from '../views.ts';
import { HIDING, starMaterial, type Dress, type Hiding, type Shared } from './materials.ts';

/** Inner radius of the model, as in art/star/ring.py. */
const R = 10.8, GEM_OUT = 1.075, TILT = 5 * Math.PI / 180;
/** The colours of a star, from young to old. */
export const GEM_COLORS: readonly Rgb[] = ['#3f8cff', '#7cc4ff', '#d4f0ff', '#fff2b8', '#ffd84a', '#ffb02e', '#ff8a24', '#ff5e26', '#f0352c', '#c81e4a'].map(hex);
/** How the two hoops lie: tilted away from us, and turned in the picture. */
const BANDS = [{ tilt: 1.12, spin: 0.35, pace: 1 }, { tilt: 1.22, spin: -0.75, pace: -0.8 }] as const;

const DARK = 'vec3(0.030, 0.034, 0.112)';
const STONE: Dress = {
  name: 'ring', vertexTop: `uniform float uGems[${GEMS}], uMarks; uniform vec3 uGemColors[${GEMS}]; varying vec4 vLit; varying float vGem;`,
  /** The model tells which mark and which gem a point belongs to, counted from 1. */
  shape: /* glsl */`
    vLit = vec4(0.0); vGem = step(0.5, uv.y);
    if (uv.y > 0.5) { int gem = int(uv.y - 0.5); vLit = vec4(uGemColors[gem], uGems[gem]); }
    else if (uv.x > 0.5) vLit = vec4(1.0, 0.62, 0.20, clamp(uMarks - (uv.x - 1.0), 0.0, 1.0));`,
  fragmentTop: 'varying vec4 vLit; varying float vGem;',
  color: `if (vGem > 0.5) diffuseColor.rgb = mix(${DARK}, vLit.rgb, vLit.a) * vColor.r; else diffuseColor.rgb = mix(diffuseColor.rgb, vLit.rgb, vLit.a); glow = max(glow, vLit.a * 1.2);`,
};
const HOOP: Dress = {
  name: 'hoop', vertexTop: `uniform vec3 uRingAt; varying vec4 vSeen;${HIDING}`,
  shape: 'vSeen = vec4(0.0, 0.0, (modelMatrix * vec4(transformed, 1.0)).z - uRingAt.z, 1.0); { vec4 seen = projectionMatrix * viewMatrix * modelMatrix * vec4(transformed, 1.0); vSeen.xyw = vec3(fromRing(seen) * seen.w, seen.w); }',
  fragmentTop: 'uniform float uStarSize; varying vec4 vSeen;', color: 'if (vSeen.z < 0.0 && length(vSeen.xy / vSeen.w) < uStarSize) discard;',
};

export function createRing(models: ReadonlyMap<string, Model>, shared: Shared, hiding: Hiding) {
  const group = new Group(), u = { uGems: { value: new Float32Array(GEMS) }, uGemColors: { value: GEM_COLORS.map(c => new Vector3(...c)) }, uMarks: { value: 0 } };
  const sight = { ...hiding, uRingAt: { value: new Vector3() } }, hoop = starMaterial(shared, { ...HOOP, uniforms: sight });
  const bands = BANDS.map((_, k) => { const mesh = place(toGeometry(models.get(`band-${k}`)!), hoop); mesh.rotation.order = 'ZXY'; return mesh; });
  const solid = (name: string, dress: Dress): Mesh => place(toGeometry(models.get(name)!), starMaterial(shared, dress));
  group.add(solid('ring', { ...STONE, uniforms: u }), solid('stand', { name: 'plain' }), ...bands);
  return {
    group,
    /** Where a gem hangs in the world, and how brightly it burns. */
    gem(k: number, spot: RingSpot): { readonly at: Rgb; readonly lit: number; readonly size: number } {
      const a = k / GEMS * Math.PI * 2, far = spot.radius * GEM_OUT, y = Math.cos(a) * far;
      return { at: [spot.at[0] + Math.sin(a) * far, spot.at[1] + y * Math.cos(TILT), spot.at[2] + y * Math.sin(TILT) + spot.radius * 0.12], lit: u.uGems.value[k]!, size: spot.radius };
    },
    update(life: Life, spot: RingSpot): void {
      group.position.set(...spot.at); group.scale.setScalar(spot.radius / R); group.rotation.x = TILT;
      const newest = Math.min(MARKS - 1, Math.floor(life.progress * MARKS));
      for (let k = 0; k < GEMS; k++) u.uGems.value[k] = life.finaleMs > 0 ? 1 : gemLit(k, life);
      u.uMarks.value = life.finaleMs > 0 ? MARKS : newest + markLit(newest, life);
      sight.uRingAt.value.set(...spot.at);
      BANDS.forEach(({ tilt, spin, pace }, k) => bands[k]!.rotation.set(tilt + 0.16 * Math.sin(life.seconds * 0.06 * pace), 0, spin + life.seconds * 0.018 * pace));
    },
  };
}
