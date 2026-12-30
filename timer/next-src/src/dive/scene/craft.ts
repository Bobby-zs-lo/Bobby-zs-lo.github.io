// The Halcyon with its emptying tank, the chain, and the ship on the waves.
import { DoubleSide, Group, Matrix4, Mesh } from 'three';
import { place } from '../../core/place.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, placeMany, toGeometry } from '../../render/models.ts';
import { toMatrix } from '../../render/place3.ts';
import { bellAt, chainAt, shipAt } from '../craft.ts';
import { airLeft } from '../story.ts';
import type { Tide } from '../tide.ts';
import { seaMaterial, seaShadow, type Dress, type Shared } from './materials.ts';

/** The tank of the model; art/dive/halcyon.py knows it too. */
const TANK_LOW = 1.62, TANK_HIGH = 4.02, MOST_LINKS = 100;
const VESSEL: Dress = { name: 'vessel', shape: '{ float w = uv.x; transformed.z += uv.y * uv.y * sin(uTime * 2.2 - w * 1.4) * 0.16 * w; transformed.y += sin(uTime * 2.2 - w * 1.4) * 0.09 * w; }', color: 'own += diffuseColor.rgb * 0.05;' };
/** Air fills the tank from the top; what rises from below is water. */
const AIR: Dress = {
  name: 'air', vertexTop: 'uniform float uLevel; varying float vHigh;', shape: 'transformed.y = max(transformed.y, uLevel); vHigh = transformed.y - uLevel;', fragmentTop: 'uniform float uLevel; varying float vHigh;',
  color: `diffuseColor.rgb = mix(vec3(1.0, 0.72, 0.30), vec3(1.0, 0.94, 0.72), smoothstep(0.0, 1.6, vHigh)); glow = 1.0 + 0.6 * smoothstep(0.10, 0.0, vHigh);`,
};
const GLASS: Dress = { name: 'glass', color: 'float rim = pow(1.0 - abs(normalize(vNormal).z), 2.0); diffuseColor = vec4(0.80, 0.95, 1.0, 0.07 + 0.38 * rim); glow = 0.25; gloss = 0.6;' };
const SHIP: Dress = { name: 'ship', shape: 'transformed += objectNormal * uv.x * 0.05 * sin(uTime * 1.4 + position.y * 1.5);', color: 'own += diffuseColor.rgb * 0.10;' };

export function createCraft(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), uLevel = { value: TANK_LOW }, matrix = new Matrix4();
  function make(name: string, dress: Dress, casts: boolean, thin = false, clear = false): Mesh {
    const mesh = put(toGeometry(models.get(name)!), seaMaterial(shared, dress, clear ? { transparent: true, depthWrite: false } : thin ? { side: DoubleSide } : {}), casts ? { casts, receives: true, shape: seaShadow(shared, dress) } : {});
    mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; group.add(mesh);
    return mesh;
  }
  const vessel = make('vessel', VESSEL, true, true), air = make('air', { ...AIR, uniforms: { uLevel } }, false), glass = make('glass', GLASS, false, false, true), ship = make('ship', SHIP, true, true);
  const links = placeMany(toGeometry(models.get('link')!), seaMaterial(shared, { name: 'link' }), MOST_LINKS);
  glass.renderOrder = 14; group.add(links);
  return {
    group,
    update(tide: Tide): void {
      const bell = bellAt(tide), chain = chainAt(tide), left = airLeft(tide);
      for (const mesh of [vessel, air, glass]) { toMatrix(mesh.matrix, bell); mesh.matrixWorldNeedsUpdate = true; }
      uLevel.value = TANK_HIGH - (TANK_HIGH - TANK_LOW) * left; air.visible = left > 0.002;
      toMatrix(ship.matrix, shipAt(tide)); ship.matrixWorldNeedsUpdate = true;
      links.count = Math.min(MOST_LINKS, chain.length);
      for (let i = 0; i < links.count; i++) links.setMatrixAt(i, toMatrix(matrix, chain[i] ?? place([0, 0, 0])));
      links.instanceMatrix.needsUpdate = true;
    },
  };
}
