import{ma as e,pa as t}from"./index-CkoTjgdp.js";function n(n){return{uLampAt:{value:Array.from({length:n},()=>new e)},uLampColor:{value:Array.from({length:n},()=>new t)}}}var r=e=>`
uniform vec4 uLampAt[${e}];
uniform vec3 uLampColor[${e}];
varying vec3 vLampLight;
`,i=(e,t,n=.35)=>`
{
  vec4 lampAt = vec4(transformed, 1.0);
  vec3 lampNormal = objectNormal;
  #ifdef USE_INSTANCING
    lampAt = instanceMatrix * lampAt;
    lampNormal = mat3(instanceMatrix) * lampNormal;
  #endif
  lampAt = modelMatrix * lampAt;
  lampNormal = normalize(mat3(modelMatrix) * lampNormal);
  vLampLight = vec3(0.0);
  if (${t}) {
    for (int i = 0; i < ${e}; i++) {
      vec3 toLamp = uLampAt[i].xyz - lampAt.xyz;
      float far = dot(toLamp, toLamp);
      float facing = max(0.0, dot(lampNormal, toLamp) / sqrt(far + 0.0001) * 0.85 + 0.15);
      vLampLight += uLampColor[i] * (uLampAt[i].w * facing / (far + ${n.toFixed(2)}));
    }
  }
}
`;export{r as n,n as r,i as t};