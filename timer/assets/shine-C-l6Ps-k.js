import{Ni as e,Xi as c,Yi as o,bi as s,pa as i,zi as a}from"./index-CkoTjgdp.js";import{n,r,t}from"./lamps-I90jnUVY.js";var l=40,u=[.45,.55,-.8];function d(c,{reach:o,middle:s,bounce:i,rimFrom:n=u}){let r=new e,t=new e,d=new a;return r.castShadow=!0,r.shadow.bias=-5e-4,r.shadow.normalBias=.04,r.shadow.radius=2.4,Object.assign(r.shadow.camera,{left:-o,right:o,top:o,bottom:-o,near:5,far:75}),r.target.position.set(...s),t.position.set(...n),c.add(r,r.target,t,d),{key:r,update(e){r.color.setRGB(...e.key),r.intensity=e.keyStrength,r.position.set(...e.keyFrom).multiplyScalar(l).add(r.target.position),t.color.setRGB(...e.rim),t.intensity=e.rimStrength,d.color.setRGB(...e.ambient),d.groundColor.setRGB(e.ambient[0]*i[0],e.ambient[1]*i[1],e.ambient[2]*i[2]),d.intensity=e.ambientStrength*Math.PI}}}function f(e){return{uTime:{value:0},uSkyTop:{value:new i},uSkyLow:{value:new i},uGold:{value:1},...r(e)}}var p=`
uniform float uTime, uGold;
uniform vec3 uSkyTop, uSkyLow;
varying vec3 vLampLight;
float gloss = 0.0, glow = 0.0;
vec3 own = vec3(0.0);
`,m=`
#ifdef USE_COLOR_ALPHA
  if (vColor.a < 0.499) gloss = vColor.a * 2.0; else glow = (vColor.a - 0.498) * 2.0;
  diffuseColor.a = 1.0;
#endif
`,h=`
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
`,g=`
{
  vec3 toEye = normalize( vViewPosition );
  vec3 mirrored = inverseTransformDirection( reflect( -toEye, normal ), viewMatrix );
  float edge = pow( 1.0 - saturate( dot( normal, toEye ) ), 3.0 ), metal = smoothstep( 0.68, 0.92, gloss );
  vec3 around = mirrored.y > 0.0 ? mix( uSkyLow, uSkyTop, sqrt( mirrored.y ) ) : mix( uSkyLow, vec3( 0.55, 0.24, 0.05 ) * uGold, min( 1.0, -mirrored.y * 2.5 ) );
  around += vec3( 1.0, 0.80, 0.52 ) * smoothstep( 0.75, 0.98, mirrored.z * 0.5 + mirrored.y * 0.6 + 0.12 ) * uGold * 1.4;
  totalEmissiveRadiance += around * ( metal * diffuseColor.rgb * 0.95 + gloss * 0.30 * edge ) + diffuseColor.rgb * ( metal * 0.24 * uGold );
  totalEmissiveRadiance += vLampLight * diffuseColor.rgb + diffuseColor.rgb * glow + own;
}
`,_=`
  vec4 at4 = vec4(transformed, 1.0); vec3 facing = objectNormal;
  #ifdef USE_INSTANCING
    at4 = instanceMatrix * at4; facing = mat3(instanceMatrix) * facing;
  #endif
  vec3 at = (modelMatrix * at4).xyz; facing = normalize(mat3(modelMatrix) * facing);
`;function v({world:e,lamps:i,vertexTop:a=``,fragmentTop:r=``,light:l=``,color:u=``,last:d=``}){let f=`uniform float uTime;
${a}
${n(i)}`;return{material:(o,a,n={})=>s(new c({vertexColors:!0,...n}),`${e}-${a.name}`,{uniforms:{...o,...a.uniforms},vertex:{common:f+(a.vertexTop??``),beginnormal_vertex:a.normal,begin_vertex:a.shape,project_vertex:t(i,`true`,.8)+(l&&`{${_}${l}}`)},fragment:{common:`${p}${r}${a.fragmentTop??``}`,color_fragment:m+(a.color??``)+u,normal_fragment_maps:a.bend,lights_lambert_pars_fragment:h,emissivemap_fragment:g+(a.last??``),envmap_fragment:d}}),shadow:(c,i)=>s(new o,`${e}-${i.name}-shadow`,{uniforms:{...c,...i.uniforms},fragment:{common:i.holes?.top,alphatest_fragment:i.holes?.cut},vertex:{common:f.replace(`varying vec3 vLampLight;`,``)+(i.vertexTop??``),begin_vertex:i.shape?.replaceAll(`objectNormal`,`normal`)}})}}var y=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`, `)})`;export{d as i,y as n,f as r,v as t};