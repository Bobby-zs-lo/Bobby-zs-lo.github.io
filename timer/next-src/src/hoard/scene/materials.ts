// What the materials of The Hoard know about the present moment.
import { Vector2 } from 'three';
import { createSurface, shineUniforms } from '../../render/shine.ts';

/** Two braziers, the window, the gold, the fire, and the light that shows the spread wings. */
export const LAMP = { left: 0, right: 1, window: 2, gold: 3, fire: 4, wings: 5 } as const;
const LAMP_COUNT = 6;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uHeap: { value: new Vector2(6.5, 3.9) },
    uPanes: { value: 0 },
    uSunrise: { value: 0 },
    uEmber: { value: 1 },                // the light inside the dragon
    uBreath: { value: 0 },
  };
}
export type Shared = ReturnType<typeof createShared>;

export const { material: nightMaterial, shadow: shadowMaterial } = createSurface<Shared>({
  world: 'hoard', lamps: LAMP_COUNT, vertexTop: 'uniform float uBreath;', fragmentTop: 'uniform float uPanes, uEmber, uSunrise;\n',
});
export { glsl, type Dress } from '../../render/shine.ts';
