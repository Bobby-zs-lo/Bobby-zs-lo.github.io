// The three big lights of a scene: sun or moon, a light from behind for clear outlines, and the light of the sky.
import { DirectionalLight, HemisphereLight, type Scene } from 'three';
import type { Rgb } from './color.ts';

const LIGHT_AWAY = 40;

export interface Daylight {
  readonly ambient: Rgb; readonly ambientStrength: number;
  readonly key: Rgb; readonly keyStrength: number; readonly keyFrom: Rgb;
  readonly rim: Rgb; readonly rimStrength: number;
}
/** Behind and above, on the right. */
const RIM_FROM: Rgb = [0.45, 0.55, -0.80];
interface Setting { readonly reach: number; readonly middle: Rgb; readonly bounce: Rgb; readonly rimFrom?: Rgb }
/** `reach` is how far shadows are drawn around `middle`; `bounce` colours the light that is thrown back from below. */
export function createLights(scene: Scene, { reach, middle, bounce, rimFrom = RIM_FROM }: Setting) {
  const key = new DirectionalLight(), rim = new DirectionalLight(), sky = new HemisphereLight();
  key.castShadow = true;
  key.shadow.bias = -0.0005; key.shadow.normalBias = 0.04; key.shadow.radius = 2.4;
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 5, far: 75 });
  key.target.position.set(...middle); rim.position.set(...rimFrom);
  scene.add(key, key.target, rim, sky);
  return {
    key,
    update(light: Daylight): void {
      key.color.setRGB(...light.key); key.intensity = light.keyStrength;
      key.position.set(...light.keyFrom).multiplyScalar(LIGHT_AWAY).add(key.target.position);
      rim.color.setRGB(...light.rim); rim.intensity = light.rimStrength;
      sky.color.setRGB(...light.ambient); sky.groundColor.setRGB(light.ambient[0] * bounce[0], light.ambient[1] * bounce[1], light.ambient[2] * bounce[2]);
      sky.intensity = light.ambientStrength * Math.PI;
    },
  };
}
