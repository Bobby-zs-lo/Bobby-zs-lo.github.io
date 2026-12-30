// Pictures of light that stay behind a figure that is faster than the eye.
import { Vector3 } from 'three';
import { DEEP } from './over.ts';

export const GHOST_FRAGMENT = /* glsl */`
uniform vec3 uHue; uniform float uStrength, uDeep; varying vec3 vLooks, vEye;
void main() {
  float edge = 1.0 - abs(dot(normalize(vLooks), normalize(vEye)));
  vec3 c = mix(uHue, vec3(1.0), pow(edge, 5.0) * 0.45) * (0.07 + 1.0 * pow(edge, 1.9));
  gl_FragColor = vec4(mix(sRGBTransferOETF(vec4(c, 1.0)).rgb, ${DEEP} * min(1.0, 0.22 + 1.1 * pow(edge, 1.4)), uDeep) * uStrength, 1.0);
}
`;
/** `point` is the place of a point in the world; it also sets `looks`, the direction in which it looks. */
export const ghostVertex = (top: string, point: string): string => /* glsl */`
${top}varying vec3 vLooks, vEye;
void main() { vec3 looks; vec3 at = ${point}; vec4 seen = viewMatrix * vec4(at, 1.0); vLooks = mat3(viewMatrix) * looks; vEye = -seen.xyz; gl_Position = projectionMatrix * seen; }
`;
export const ghostUniforms = () => ({ uHue: { value: new Vector3() }, uStrength: { value: 0 }, /** 1 is dark blue light, that may pass by often. */ uDeep: { value: 0 } });
