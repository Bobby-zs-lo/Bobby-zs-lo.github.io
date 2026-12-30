// The picture behind everything, painted on the screen itself. It follows the
// great ring, which hangs in the world, wherever the camera sees it.
import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, Vector2, Vector3 } from 'three';
import type { Rgb } from '../../render/color.ts';
import { newStarAt, openAt, sinkAt } from '../finale.ts';
import type { Life } from '../life.ts';
import type { Light } from '../light.ts';
import { heartAt, starSize } from '../story.ts';
import { HEAVEN, HEAVEN_VERTEX } from './paint.ts';
import { tell, type Shared } from './materials.ts';

/** The ring as the camera sees it now: middle and inner radius in halves of the height of the picture; and the height of the horizon. */
export interface Sight { readonly x: number; readonly y: number; readonly r: number; readonly horizon: number }

const vec = (): { value: Vector3 } => ({ value: new Vector3() }), vecs = (count: number) => ({ value: Array.from({ length: count }, () => new Vector3()) }), num = (value = 0) => ({ value });
/** Radius of the star now, as a part of the ring. */
export const sizeNow = (life: Life): number => life.finaleMs > 0 ? sinkAt(life.finaleMs) : starSize(life.progress);

export function createHeaven(shared: Shared) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const u = {
    uTime: shared.uTime, uTiles: shared.uTiles, uShape: num(1), uHorizon: num(), uRing: vec(), uSky: vecs(4), uNebula: vec(), uRiver: vec(), uSkyAt: { value: new Vector2() }, uMist: num(), uGiven: num(), uTall: num(),
    uStar: vecs(5), uStarAt: vec(), uFace: vec(), uSize: num(), uBeat: num(), uWhite: num(), uCrownIn: vec(), uCrownOut: vec(), uLong: num(0.1), uRays: num(), uCrown: num(1), uOpen: num(), uNew: num(),
  };
  const mesh = new Mesh(geometry, new ShaderMaterial({ vertexShader: HEAVEN_VERTEX, fragmentShader: HEAVEN, uniforms: u, depthWrite: false }));
  mesh.frustumCulled = false; mesh.renderOrder = 10;             // after the solid things, so that hidden sky costs nothing
  const colors = (to: { readonly value: readonly Vector3[] }, list: readonly Rgb[]): void => list.forEach((c, i) => to.value[i]!.set(...c));
  return {
    mesh,
    update(life: Life, light: Light, sight: Sight, shape: number): void {
      const over = life.finaleMs > 0, sunk = over ? sinkAt(life.finaleMs) : 1;
      u.uShape.value = shape; u.uHorizon.value = sight.horizon; u.uRing.value.set(sight.x, sight.y, sight.r); u.uTall.value = life.tall ? 1 : 0;
      colors(u.uSky, [light.sky0, light.sky1, light.sky2, light.sky3]); u.uSkyAt.value.set(light.skyA, light.skyB);
      tell(u.uNebula, light.nebula); tell(u.uRiver, light.river); u.uMist.value = light.mist; u.uGiven.value = life.progress ** 0.9;
      colors(u.uStar, [light.star0, light.star1, light.star2, light.star3, light.star4]); u.uStarAt.value.set(light.starA, light.starB, light.starC); u.uFace.value.set(light.face, light.rough, light.cells);
      u.uSize.value = sizeNow(life); u.uBeat.value = heartAt(life); u.uWhite.value = (1 - sunk) * 0.55;
      tell(u.uCrownIn, light.crownIn); tell(u.uCrownOut, light.crownOut); u.uLong.value = light.long; u.uRays.value = light.rays; u.uCrown.value = sunk;
      u.uOpen.value = over ? openAt(life.finaleMs) : 0; u.uNew.value = over ? newStarAt(life.finaleMs) : 0;
    },
  };
}
