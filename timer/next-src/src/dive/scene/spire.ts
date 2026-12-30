// The drowned spire, the lost city behind and beside it, and the sea floor.
// Windows light up when the bell passes them, in the city one after another.
import { DoubleSide, Group, Mesh } from 'three';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry, type ShadowRole } from '../../render/models.ts';
import { BELL_FROM } from '../story.ts';
import type { Tide } from '../tide.ts';
import { MID } from '../water.ts';
import { glsl, seaMaterial, seaShadow, type Dress, type Shared } from './materials.ts';

const TOLD = 'varying float vTold;', WARM = glsl([1.0, 0.74, 0.24]), PALE = glsl([1.0, 0.90, 0.46]);
const STILL: Dress = { name: 'stone', color: 'diffuseColor.rgb *= 0.86 + 0.28 * soft(vWorld.xy * 1.4 + vWorld.z);' };
const SAND: Dress = { name: 'sand', color: 'diffuseColor.rgb *= 0.94 + 0.12 * soft(vWorld.xz * 9.0);' };
/** Panes know their storey and how high in the window they are. */
const PANES: Dress = {
  name: 'panes', vertexTop: TOLD, shape: 'vTold = uv.x;', fragmentTop: TOLD,
  color: `float storey = floor(vTold + 0.02), high = (vTold - storey) / 0.9, lit = storey < 0.5 ? uStorey.x : storey < 1.5 ? uStorey.y : uStorey.z;
    lit *= 0.95 + 0.05 * sin(uTime * 1.7 + vWorld.x * 3.0 + storey * 2.0);
    diffuseColor.rgb = mix(vec3(0.035, 0.05, 0.13), vec3(0.10), lit); own += mix(${WARM}, ${PALE}, high) * lit * 1.05; gloss = 0.45 * (1.0 - lit);`,
};
const FAR_PANES: Dress = {
  name: 'far-panes', vertexTop: TOLD, shape: 'vTold = uv.x;', fragmentTop: TOLD,
  color: `float lit = smoothstep(vTold * 0.96, vTold * 0.96 + 0.006, uGrowth); diffuseColor.rgb = vec3(0.05, 0.08, 0.18) * (1.0 - lit); own += ${WARM} * lit * 0.62;`,
};
const LANTERNS: Dress = {
  name: 'lanterns', vertexTop: TOLD, shape: 'vTold = uv.x;', fragmentTop: TOLD,
  color: `float lit = smoothstep(vTold * 0.92, vTold * 0.92 + 0.05, uArcade); diffuseColor.rgb = vec3(0.12, 0.16, 0.26) * (1.0 - lit); own += ${PALE} * lit * (0.85 + 0.10 * sin(uTime * 2.3 + vTold * 40.0));`,
};
const BRONZE: Dress = { name: 'bronze' };

const BELL_Y = 6.75;
/** Swings softly in the current, wide in its own chapter and when Barcarole passes. */
function swingAt({ seconds, depth, finaleMs }: Tide): number {
  const own = depth > BELL_FROM && depth < BELL_FROM * 2 ? 1 : 0, storm = finaleMs > 1_000 ? Math.exp(-(finaleMs - 1_000) / 9_000) : 0;
  return (0.05 + 0.13 * own * Math.sin((depth - BELL_FROM) / BELL_FROM * Math.PI) + 0.34 * storm) * Math.sin(seconds * 2.1);
}

export function createSpire(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), wide = new Group();
  function make(into: Group, name: string, dress: Dress, role: ShadowRole = {}, thin = false): Mesh {
    const mesh = place(toGeometry(models.get(name)!), seaMaterial(shared, dress, thin ? { side: DoubleSide } : {}), role.casts ? { ...role, shape: seaShadow(shared, dress) } : role);
    into.add(mesh);
    return mesh;
  }
  const solid = { casts: true, receives: true }, bell = make(group, 'great-bell', BRONZE, solid);
  make(group, 'spire', STILL, solid); make(group, 'rubble', STILL, solid); make(group, 'floor', SAND, { receives: true }); make(group, 'panes', PANES);
  make(group, 'city', STILL); make(group, 'city-panes', FAR_PANES, {}, true); make(group, 'city-lamps', LANTERNS);
  make(wide, 'aside', STILL, { receives: true }); make(wide, 'aside-panes', FAR_PANES, {}, true); make(wide, 'aside-lamps', LANTERNS); make(wide, 'city-wide', STILL); make(wide, 'city-wide-panes', FAR_PANES, {}, true);
  bell.position.set(MID, BELL_Y, 0); group.add(wide);
  return {
    group,
    update(tide: Tide, isWide: boolean): void { wide.visible = isWide; bell.rotation.z = swingAt(tide); },
  };
}
