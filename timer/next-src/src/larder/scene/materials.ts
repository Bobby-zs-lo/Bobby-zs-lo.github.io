// What the materials of The Larder know about the present moment. Every box on
// the wall has a small lamp of its own: warm over food, dim and blue over a sleeper.
import { Vector3 } from 'three';
import { createSurface, shineUniforms } from '../../render/shine.ts';
import { FIRST, GAP, ROW } from '../house.ts';
import { CHAPTERS } from '../story.ts';

/** The two jars with fireflies, the light on the floor of the hollow, and the great cheese. */
export const LAMP = { left: 0, right: 1, floor: 2, cheese: 3 } as const;
const LAMP_COUNT = 4;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uBox: { value: CHAPTERS.map(() => new Vector3()) },
    /** Boxes next to each other: 3 upright, 5 sideways. */
    uAcross: { value: 3 },
  };
}
export type Shared = ReturnType<typeof createShared>;

const f = (n: number): string => n.toFixed(3);
/** The boxes stand on a grid, so the lamp of a point is looked up, not searched. The tenth box of the high house stands alone on top. */
const BOX_LIGHT = /* glsl */`
  float column = floor(at.x / ${f(GAP)} + uAcross * 0.5), row = floor((at.y - ${f(FIRST - 0.09)}) / ${f(ROW)});
  bool alone = uAcross < 4.0 && row > 2.5;
  int box = int(alone ? 9.0 : row * uAcross + column);
  if (row >= 0.0 && column >= 0.0 && column < uAcross && box < 10 && (!alone || abs(column - 1.0) < 0.5 && row < 3.5)) {
    vec3 way = vec3((column + 0.5 - uAcross * 0.5) * ${f(GAP)}, ${f(FIRST + ROW * 0.82)} + ${f(ROW)} * row, -0.05) - at;
    float far = dot(way, way), front = max(0.0, dot(facing, way) / sqrt(far + 0.0001) * 0.75 + 0.25);
    vLampLight += uBox[box] * front / (far + 0.9) * (1.0 - smoothstep(0.1, 0.9, at.z));
  }
`;
export const { material: softMaterial, shadow: shadowMaterial } = createSurface<Shared>({
  world: 'larder', lamps: LAMP_COUNT, vertexTop: `uniform vec3 uBox[10]; uniform float uAcross;`, light: BOX_LIGHT,
});
export { glsl } from '../../render/shine.ts';
