// What every surface of The Angel Mech knows about the present moment. Light of
// the song burns only in what the crystal has already let go.
import { Vector3, type Material, type MeshLambertMaterial, type MeshLambertMaterialParameters } from 'three';
import { KIND_TOP } from '../../render/bones.ts';
import type { Rgb } from '../../render/color.ts';
import { createSurface, shineUniforms, type Dress } from '../../render/shine.ts';
import { createTiles, TILES } from '../../render/tiles.ts';

/** The violin, the core of the mech, a light in front of it, the line where the crystal breaks, and the last blow. */
export const LAMP = { violin: 0, heart: 1, front: 2, line: 3, blow: 4 } as const;
const LAMP_COUNT = 5;

export function createShared() {
  return {
    ...shineUniforms(LAMP_COUNT),
    uTiles: { value: createTiles() },
    /** Height at which the crystal breaks: below it the lights of the mech are still dark. */
    uBreak: { value: 0 },
    /** Light that catches the edges. */
    uRim: { value: new Vector3() },
    /** How much everything behind the fight is dimmed, 0 to 1. */
    uDim: { value: 0 },
    /** How much the mech is a figure in moonlight, 0 to 1. */
    uNight: { value: 0 },
  };
}
export type Shared = ReturnType<typeof createShared>;
export const tell = (to: { readonly value: Vector3 }, c: Rgb, k = 1): void => { to.value.set(c[0] * k, c[1] * k, c[2] * k); };

/** Kinds of surface; numbers as in art/build_angel.py. */
export const KINDS = `${KIND_TOP}const float SONG = 1.0, HEART = 2.0, EYE = 3.0, EDGE = 4.0, GEM = 5.0, CLOTH = 6.0;
`;
/** What is behind the fight gives up its bright parts, so that nothing flickers while the camera flies (WCAG 2.3.1). */
export const DIM = /* glsl */`
uniform float uDim;
vec3 dimmed(vec3 c) { float l = dot(c, vec3(0.2126, 0.7152, 0.0722)); return c * mix(1.0, 0.10 / (l + 0.16), uDim * smoothstep(0.0, 0.05, l)); }
`;
export const BEHIND = '#define BEHIND\n';
/** Moonlight: every form is still there, but in deep blue; gold stays a little golden, and the edges shine. `burns` is what shines by itself. */
const MOON = /* glsl */`
uniform float uNight;
vec3 moonlit(vec3 c, vec3 burns, float edge) {
  vec3 seen = max(c - burns, vec3(0.0)); float l = dot(seen, vec3(0.2126, 0.7152, 0.0722));
  vec3 night = mix(vec3(0.003, 0.006, 0.026), vec3(0.030, 0.060, 0.270), l / (l + 0.45)) + seen * 0.016 / (l + 0.20) + vec3(0.34, 0.68, 1.0) * edge;
  return mix(c, night + burns, uNight);
}
`;
/** For the mech itself: what of it burns, and how its edges catch the moon, both in GLSL. */
export const figure = (burns: string, edge: string): string => `#define FIGURE\n#define BURNS ${burns}\n#define MOONEDGE ${edge}\n`;
const surface = createSurface<Shared>({
  world: 'angel', lamps: LAMP_COUNT,
  vertexTop: 'varying vec3 vWorld;\n', light: 'vWorld = at;',
  fragmentTop: `varying vec3 vWorld; uniform vec3 uRim;\n${TILES}${DIM}${MOON}
/** Light from behind catches every edge, as in a drawing. */
#define rimmed() (uRim * pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 3.2))\n`,
  last: '#ifdef BEHIND\n  outgoingLight = dimmed(outgoingLight);\n#endif\n#ifdef FIGURE\n  outgoingLight = moonlit(outgoingLight, BURNS, MOONEDGE);\n#endif\n',
});
export const angelMaterial = (shared: Shared, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial => surface.material(shared, dress, options);
export const angelShadow = (shared: Shared, dress: Dress): Material => surface.shadow(shared, dress);
export { type Dress } from '../../render/shine.ts';
