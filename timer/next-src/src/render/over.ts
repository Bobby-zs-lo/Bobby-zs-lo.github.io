// Light that lies over a picture without making it flicker (WCAG 2.3.1; found while building The Rift Warden).
import { CustomBlending, OneFactor, OneMinusSrcColorFactor } from 'three';

/** Light that lies over the picture like a second film: what is bright stays bright, and what moves behind it shows less, where plain adding would make it flicker. */
export const OVER = { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcColorFactor } as const;
/** What is added to a picture for the light that a fast fighter leaves behind: a blue that is strong to the eye, but too dark to count as a flash. */
export const DEEP = 'vec3(0.03, 0.08, 0.62)';
