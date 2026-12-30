// One matt, toy-like material for everything, extended with small pieces of
// shader code.
import { Color, MeshDepthMaterial, MeshLambertMaterial, type Material, type MeshLambertMaterialParameters } from 'three';
import { lampLight, lampTop, lampUniforms } from '../../render/lamps.ts';
import { sewn, type Pieces } from '../../render/sew.ts';

export const LAMP_COUNT = 10;

/** Values that all materials share. The world sets them once per frame. */
export function createShared() {
  return {
    uTime: { value: 0 },                 // seconds that always run
    uProgress: { value: 0 },
    uDuration: { value: 1 },             // milliseconds
    uSettle: { value: 0 },               // extra milliseconds, so that movements also end when the timer stands still
    uMotion: { value: 1 },               // 0 with reduced motion
    uNight: { value: 0 },
    ...lampUniforms(LAMP_COUNT),
  };
}
export type Shared = ReturnType<typeof createShared>;

export interface Dress {
  /** Distinguishes the compiled programs; use one name per combination. */
  readonly name: string;
  readonly uniforms?: Record<string, { value: unknown }>;
  readonly vertexTop?: string;
  /** May change `objectNormal`. */
  readonly normal?: string;
  /** May change `transformed`. */
  readonly shape?: string;
  readonly fragmentTop?: string;
  /** May change `diffuseColor.rgb`. */
  readonly color?: string;
  /** May add to `totalEmissiveRadiance`. */
  readonly glow?: string;
}

const LAMP_TOP = /* glsl */`
uniform float uTime, uProgress, uDuration, uSettle, uMotion, uNight;
${lampTop(LAMP_COUNT)}`;
const SHARED_FRAGMENT = /* glsl */`
uniform float uTime, uNight;
varying vec3 vLampLight;
`;
const LAMP_LIGHT = lampLight(LAMP_COUNT, 'uNight > 0.001');
/** Light reaches a little around the edge, as it does on clay and soft plastic. */
const SOFT_LIGHT = /* glsl */`
void RE_Direct_Soft( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float around = saturate( ( dot( geometryNormal, directLight.direction ) + 0.12 ) / 1.12 );
  reflectedLight.directDiffuse += around * directLight.color * BRDF_Lambert( material.diffuseColor );
}
#undef RE_Direct
#define RE_Direct RE_Direct_Soft
`;

/** The pieces of one dress, by the place in the shader where they go. */
function pieces(shared: Shared, dress: Dress, lit: boolean): Pieces {
  return {
    uniforms: { ...shared, ...dress.uniforms },
    vertex: { common: (lit ? LAMP_TOP : LAMP_TOP.replace('varying vec3 vLampLight;', '')) + (dress.vertexTop ?? ''), beginnormal_vertex: dress.normal, begin_vertex: dress.shape, project_vertex: lit ? LAMP_LIGHT : undefined },
    fragment: lit ? {
      common: SHARED_FRAGMENT + (dress.fragmentTop ?? ''), lights_lambert_pars_fragment: SOFT_LIGHT, color_fragment: dress.color,
      emissivemap_fragment: `totalEmissiveRadiance += vLampLight * diffuseColor.rgb;\n${dress.glow ?? ''}`,
    } : {},
  };
}

export function toyMaterial(shared: Shared, dress: Dress, options: MeshLambertMaterialParameters = {}): MeshLambertMaterial {
  return sewn(new MeshLambertMaterial({ vertexColors: true, ...options }), dress.name, pieces(shared, dress, true));
}

/** The same change of shape, for the shadow. */
export function shadowMaterial(shared: Shared, dress: Dress): Material {
  return sewn(new MeshDepthMaterial(), `${dress.name}-shadow`, pieces(shared, dress, false));
}

export const rgb = (c: readonly [number, number, number]) => new Color().setRGB(c[0], c[1], c[2]);
