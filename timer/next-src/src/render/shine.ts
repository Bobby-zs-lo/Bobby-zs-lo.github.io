// The surfaces of all worlds but the castle: stone, fur, cloth, wood and
// polished metal in one material. The fourth colour channel of a model says how
// it shines (art/models.py): below 0.5 gloss, above it light of its own.
import { MeshDepthMaterial, MeshLambertMaterial, Vector3, type Material, type MeshLambertMaterialParameters } from 'three';
import { lampLight, lampTop, lampUniforms } from './lamps.ts';
import { sewn, type Pieces } from './sew.ts';

type Uniforms = Record<string, { value: unknown }>;
/** Values that all materials of a world share. The world sets them once per frame. */
export function shineUniforms(lamps: number) {
  return {
    uTime: { value: 0 },                 // seconds that always run; 0 with reduced motion
    uSkyTop: { value: new Vector3() }, uSkyLow: { value: new Vector3() },
    uGold: { value: 1 },                 // warm light from below, mirrored by polished things
    ...lampUniforms(lamps),
  };
}

export interface Dress {
  /** Distinguishes the compiled programs; use one name per combination. */
  readonly name: string;
  readonly uniforms?: Uniforms;
  readonly vertexTop?: string;
  /** May change `objectNormal`. */
  readonly normal?: string;
  /** May change `transformed`. */
  readonly shape?: string;
  readonly fragmentTop?: string;
  /** May change `diffuseColor.rgb`, `gloss` (0 to 1), `glow` (shines in its own colour) and `own` (light that is added). */
  readonly color?: string;
  /** May change `normal`, the direction in which a point looks as seen from the camera. */
  readonly bend?: string;
  /** Comes last and may add to `totalEmissiveRadiance`. */
  readonly last?: string;
  /** For shapes that dissolve: what of them throws no shadow. `cut` may say `discard`. */
  readonly holes?: { readonly top: string; readonly cut: string };
}

const FRAGMENT_TOP = /* glsl */`
uniform float uTime, uGold;
uniform vec3 uSkyTop, uSkyLow;
varying vec3 vLampLight;
float gloss = 0.0, glow = 0.0;
vec3 own = vec3(0.0);
`;
const FINISH = /* glsl */`
#ifdef USE_COLOR_ALPHA
  if (vColor.a < 0.499) gloss = vColor.a * 2.0; else glow = (vColor.a - 0.498) * 2.0;
  diffuseColor.a = 1.0;
#endif
`;
/** Highlights on glossy things; gold colours its own. */
const SHINE = /* glsl */`
void RE_Direct_Shine( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
  float metal = smoothstep( 0.68, 0.92, gloss );
  float around = saturate( ( dot( geometryNormal, directLight.direction ) + 0.08 ) / 1.08 );
  reflectedLight.directDiffuse += around * directLight.color * BRDF_Lambert( material.diffuseColor ) * ( 1.0 - 0.45 * metal );
  if ( gloss > 0.05 ) {
    float sharp = mix( 10.0, 70.0, gloss );
    float spot = pow( saturate( dot( geometryNormal, normalize( directLight.direction + geometryViewDir ) ) ), sharp ) * ( sharp + 8.0 ) * 0.04;
    reflectedLight.directDiffuse += spot * around * directLight.color * mix( vec3( 0.07 * gloss ), material.diffuseColor * 0.8, metal );
  }
}
#undef RE_Direct
#define RE_Direct RE_Direct_Shine
`;
/** What a polished thing mirrors: the sky above, warm gold below. */
const MIRROR = /* glsl */`
{
  vec3 toEye = normalize( vViewPosition );
  vec3 mirrored = inverseTransformDirection( reflect( -toEye, normal ), viewMatrix );
  float edge = pow( 1.0 - saturate( dot( normal, toEye ) ), 3.0 ), metal = smoothstep( 0.68, 0.92, gloss );
  vec3 around = mirrored.y > 0.0 ? mix( uSkyLow, uSkyTop, sqrt( mirrored.y ) ) : mix( uSkyLow, vec3( 0.55, 0.24, 0.05 ) * uGold, min( 1.0, -mirrored.y * 2.5 ) );
  around += vec3( 1.0, 0.80, 0.52 ) * smoothstep( 0.75, 0.98, mirrored.z * 0.5 + mirrored.y * 0.6 + 0.12 ) * uGold * 1.4;
  totalEmissiveRadiance += around * ( metal * diffuseColor.rgb * 0.95 + gloss * 0.30 * edge ) + diffuseColor.rgb * ( metal * 0.24 * uGold );
  totalEmissiveRadiance += vLampLight * diffuseColor.rgb + diffuseColor.rgb * glow + own;
}
`;

export interface Surface<S extends Uniforms> {
  material(shared: S, dress: Dress, options?: MeshLambertMaterialParameters): MeshLambertMaterial;
  /** The same change of shape, for the shadow. */
  shadow(shared: S, dress: Dress): Material;
}
export interface WorldCode {
  readonly world: string;
  readonly lamps: number;
  /** Declare what the shader pieces of this world read. */
  readonly vertexTop?: string; readonly fragmentTop?: string;
  /** More light per point: may add to `vLampLight`; `at` and `facing` are the point in the world. */
  readonly light?: string;
  /** Goes after the colour of every dress; may change the same things. */
  readonly color?: string;
  /** When all light is added up: may change `outgoingLight`. */
  readonly last?: string;
}
const WORLD_POINT = /* glsl */`
  vec4 at4 = vec4(transformed, 1.0); vec3 facing = objectNormal;
  #ifdef USE_INSTANCING
    at4 = instanceMatrix * at4; facing = mat3(instanceMatrix) * facing;
  #endif
  vec3 at = (modelMatrix * at4).xyz; facing = normalize(mat3(modelMatrix) * facing);
`;
/** The materials of one world. */
export function createSurface<S extends Uniforms>({ world, lamps, vertexTop = '', fragmentTop = '', light = '', color = '', last = '' }: WorldCode): Surface<S> {
  const top = `uniform float uTime;\n${vertexTop}\n${lampTop(lamps)}`;
  const lit = (shared: S, dress: Dress): Pieces => ({
    uniforms: { ...shared, ...dress.uniforms },
    vertex: { common: top + (dress.vertexTop ?? ''), beginnormal_vertex: dress.normal, begin_vertex: dress.shape, project_vertex: lampLight(lamps, 'true', 0.8) + (light && `{${WORLD_POINT}${light}}`) },
    fragment: { common: `${FRAGMENT_TOP}${fragmentTop}${dress.fragmentTop ?? ''}`, color_fragment: FINISH + (dress.color ?? '') + color, normal_fragment_maps: dress.bend, lights_lambert_pars_fragment: SHINE, emissivemap_fragment: MIRROR + (dress.last ?? ''), envmap_fragment: last },
  });
  const dark = (shared: S, dress: Dress): Pieces => ({
    uniforms: { ...shared, ...dress.uniforms }, fragment: { common: dress.holes?.top, alphatest_fragment: dress.holes?.cut },
    vertex: { common: top.replace('varying vec3 vLampLight;', '') + (dress.vertexTop ?? ''), begin_vertex: dress.shape?.replaceAll('objectNormal', 'normal') },
  });
  return {
    material: (shared, dress, options = {}) => sewn(new MeshLambertMaterial({ vertexColors: true, ...options }), `${world}-${dress.name}`, lit(shared, dress)),
    shadow: (shared, dress) => sewn(new MeshDepthMaterial(), `${world}-${dress.name}-shadow`, dark(shared, dress)),
  };
}
export const glsl = (c: readonly [number, number, number]): string => `vec3(${c.map(v => v.toFixed(4)).join(', ')})`;
