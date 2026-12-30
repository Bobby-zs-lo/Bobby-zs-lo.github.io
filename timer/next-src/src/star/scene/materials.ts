// What every surface of The Star Keeper knows about the present moment. Snow
// lies on whatever looks up, and the light of the star comes from behind.
import { Vector3, type Material, type MeshLambertMaterial, type MeshLambertMaterialParameters } from 'three';
import type { Rgb } from '../../render/color.ts';
import { createSurface, shineUniforms, type Dress } from '../../render/shine.ts';
import { createTiles, TILES } from '../../render/tiles.ts';

/** The star itself, and the spark that the keeper holds. */
export const LAMP = { star: 0, held: 1 } as const;
const LAMP_COUNT = 2;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uTiles: { value: createTiles() },
    /** How much snow lies, 0 to 1. */
    uSnow: { value: 0 },
    /** Colour of the light that the star throws at us. */
    uGlowing: { value: new Vector3() },
  };
}
export type Shared = ReturnType<typeof createShared>;
/** Hides what lies behind the ring where the star is: the star is painted on the sky, so nothing else would hide it. */
export const createHiding = () => ({ uRingSight: { value: new Vector3() }, uRingShape: { value: 1 }, uStarSize: { value: 0 } });
export type Hiding = ReturnType<typeof createHiding>;
export const HIDING = /* glsl */`
uniform vec3 uRingSight; uniform float uRingShape, uStarSize;
/** Place in the picture, measured from the middle of the ring in inner radii. */
vec2 fromRing(vec4 seen) { return (seen.xy / seen.w * vec2(uRingShape, 1.0) - uRingSight.xy) / uRingSight.z; }
`;
export const tell = (to: { readonly value: Vector3 }, c: Rgb): void => { to.value.set(c[0], c[1], c[2]); };

const surface = createSurface<Shared>({
  world: 'star', lamps: LAMP_COUNT,
  vertexTop: 'varying vec3 vWorld, vFacing;\n', light: 'vWorld = at; vFacing = facing;',
  fragmentTop: `varying vec3 vWorld, vFacing; uniform float uSnow; uniform vec3 uGlowing;\nconst vec3 SNOW = vec3(0.80, 0.87, 1.0);\n${TILES}`,
});
export const starMaterial = (shared: Shared, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial => surface.material(shared, dress, options);
export const starShadow = (shared: Shared, dress: Dress): Material => surface.shadow(shared, dress);
export { type Dress } from '../../render/shine.ts';
