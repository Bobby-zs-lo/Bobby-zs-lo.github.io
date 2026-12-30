// Lamps that are added per point of a model, not per pixel, so that a handful
// of them cost next to nothing on a phone.
import { Vector3, Vector4 } from 'three';

export function lampUniforms(count: number) {
  return {
    uLampAt: { value: Array.from({ length: count }, () => new Vector4()) },        // w is the strength
    uLampColor: { value: Array.from({ length: count }, () => new Vector3()) },
  };
}
export const lampTop = (count: number): string => /* glsl */`
uniform vec4 uLampAt[${count}];
uniform vec3 uLampColor[${count}];
varying vec3 vLampLight;
`;
/** Goes after `project_vertex`. `when`: the condition under which the lamps burn. `near`: how soft a lamp is up close. */
export const lampLight = (count: number, when: string, near = 0.35): string => /* glsl */`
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
  if (${when}) {
    for (int i = 0; i < ${count}; i++) {
      vec3 toLamp = uLampAt[i].xyz - lampAt.xyz;
      float far = dot(toLamp, toLamp);
      float facing = max(0.0, dot(lampNormal, toLamp) / sqrt(far + 0.0001) * 0.85 + 0.15);
      vLampLight += uLampColor[i] * (uLampAt[i].w * facing / (far + ${near.toFixed(2)}));
    }
  }
}
`;
