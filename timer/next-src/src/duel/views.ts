// From the camera of a shot to the view on every screen.
import type { Views } from '../render/camera.ts';
import { SCREENS, viewOf } from '../render/shot.ts';
import type { Cam } from './film.ts';

export { PHONE_UP, viewOf } from '../render/shot.ts';
/** Nearest and furthest distance that is drawn. */
export const CLIP = [0.2, 420] as const;
export const viewsOf = (cam: Cam): Views => SCREENS.map(([shape]) => [shape, viewOf(cam, shape)] as const);
