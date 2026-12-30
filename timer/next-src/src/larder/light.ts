// A golden afternoon, sunset, and a starry night, as a function of the time. Colours of the approved drawing.
import { hex, type Rgb } from '../render/color.ts';
import { between, lightIn, unit } from '../render/daylight.ts';
import { nightFalls } from './finale.ts';

export interface Light {
  readonly skyTop: Rgb; readonly skyMid: Rgb; readonly skyLow: Rgb;
  readonly ambient: Rgb; readonly ambientStrength: number;
  readonly key: Rgb; readonly keyStrength: number;
  /** Direction towards the light, length 1. */
  readonly keyFrom: Rgb;
  /** Light from behind, for a clear outline. */
  readonly rim: Rgb; readonly rimStrength: number;
  readonly hillFar: Rgb; readonly hillLow: Rgb;
  readonly cloud: Rgb; readonly clouds: number;
  /** Strength of the lanterns and of the lamps in the boxes. */
  readonly lamps: number;
  readonly stars: number;
  /** Colour of the sun; how clear sun and moon are, and how far up they stand: 1 as in the drawing, 0 behind the hills. */
  readonly sunColour: Rgb; readonly sun: number; readonly sunUp: number;
  readonly moon: number; readonly moonUp: number;
  /** Share of the fireflies that are out. */
  readonly fireflies: number;
}
interface Draft {
  readonly sky: readonly [string, string, string]; readonly ambient: readonly [string, number]; readonly key: readonly [string, number]; readonly from: Rgb; readonly rim: readonly [string, number];
  readonly hills: readonly [string, string]; readonly cloud: readonly [string, number]; readonly lamps: number; readonly stars: number; readonly sun: readonly [string, number, number]; readonly moon: readonly [number, number]; readonly flies: number;
}
const light = (d: Draft): Light => ({
  skyTop: hex(d.sky[0]), skyMid: hex(d.sky[1]), skyLow: hex(d.sky[2]), ambient: hex(d.ambient[0]), ambientStrength: d.ambient[1], key: hex(d.key[0]), keyStrength: d.key[1], keyFrom: unit(d.from), rim: hex(d.rim[0]), rimStrength: d.rim[1],
  hillFar: hex(d.hills[0]), hillLow: hex(d.hills[1]), cloud: hex(d.cloud[0]), clouds: d.cloud[1], lamps: d.lamps, stars: d.stars, sunColour: hex(d.sun[0]), sun: d.sun[1], sunUp: d.sun[2], moon: d.moon[0], moonUp: d.moon[1], fireflies: d.flies,
});

const START: Draft = {
  sky: ['#3f8fd0', '#8fc8e4', '#ffe6b4'], ambient: ['#ffe9cf', 0.62], key: ['#fff0cc', 3.1], from: [-0.55, 0.62, 0.85], rim: ['#ffd9a0', 2.0], hills: ['#7fb0b8', '#9cc4b4'], cloud: ['#ffffff', 1], lamps: 0.55,
  stars: 0, sun: ['#ffdf6a', 1, 1], moon: [0, 0], flies: 0,
};
const MIDDLE: Draft = {
  sky: ['#5a6cc4', '#f09a78', '#ffd58a'], ambient: ['#ffd9c0', 0.56], key: ['#ffc27a', 3.2], from: [-0.75, 0.42, 0.80], rim: ['#ff9a6a', 2.6], hills: ['#a86f86', '#d08a7c'], cloud: ['#ffd9c4', 1], lamps: 0.9,
  stars: 0, sun: ['#ffb45a', 1, 0.62], moon: [0, 0], flies: 0.18,
};
const DUSK: Draft = { ...MIDDLE, sky: ['#40519f', '#b56a90', '#ff9e76'], ambient: ['#dcc0dc', 0.50], key: ['#ffa86c', 2.5], from: [-0.78, 0.38, 0.75], rim: ['#e08088', 2.5], hills: ['#7a5682', '#a86f80'], cloud: ['#e0a0b0', 0.8], lamps: 1.2, stars: 0.12, sun: ['#ff8a4a', 1, 0.05], moon: [1, 0.10], flies: 0.30 };
const LATE: Draft = {
  sky: ['#2b2f7c', '#7a4f9c', '#f08a80'], ambient: ['#b9a6f0', 0.42], key: ['#ffb08a', 1.5], from: [-0.80, 0.35, 0.70], rim: ['#c078e0', 2.4], hills: ['#54407e', '#7a5490'], cloud: ['#9070b0', 0], lamps: 1.5,
  stars: 0.4, sun: ['#ff8a4a', 0, -0.2], moon: [1, 0.85], flies: 0.45,
};
const MIDNIGHT: Draft = { ...LATE, sky: ['#1c2360', '#4a4494', '#b06a92'], ambient: ['#aea6f4', 0.42], key: ['#e8b8b0', 1.2], from: [-0.40, 0.50, 0.78], hills: ['#3a3674', '#564a88'], lamps: 1.6, stars: 0.75, moon: [1, 1], flies: 0.6 };
const PARTY: Draft = {
  sky: ['#141b54', '#2c3f92', '#6a78c8'], ambient: ['#aab4ff', 0.46], key: ['#d6dcff', 1.0], from: [0.50, 0.62, 0.80], rim: ['#8fa8ff', 2.6], hills: ['#26336e', '#3a4c8c'], cloud: ['#5060a0', 0], lamps: 1.9,
  stars: 1, sun: ['#ff8a4a', 0, -0.2], moon: [1, 1], flies: 1,
};
const NAP: Draft = { ...PARTY, sky: ['#0c1240', '#1b2a70', '#3f58a4'], ambient: ['#8f9cf4', 0.36], key: ['#c4d0ff', 1.1], from: [0.55, 0.62, 0.75], hills: ['#1b2658', '#2c3c78'], lamps: 0.85, flies: 0.6 };

const EVENING: readonly (readonly [number, Light])[] = [
  [0, light({ ...START, sky: ['#3a94de', '#93d2ee', '#fff0c4'], sun: ['#ffe680', 1, 1.12] })], [0.14, light(START)], [0.62, light(MIDDLE)], [0.79, light(DUSK)], [0.915, light(LATE)], [1, light(MIDNIGHT)],
];
const PARTY_LIGHT = light(PARTY), NAP_LIGHT = light(NAP), PARTY_FROM_MS = 350, PARTY_RISE_MS = 1_800;

export function lightAt(progress: number, finaleMs: number): Light {
  if (finaleMs <= 0) return lightIn(EVENING, progress);
  const [, last] = EVENING[EVENING.length - 1]!, night = nightFalls(finaleMs);
  return night > 0 ? between(PARTY_LIGHT, NAP_LIGHT, night) : lightIn([[PARTY_FROM_MS, last], [PARTY_FROM_MS + PARTY_RISE_MS, PARTY_LIGHT]], finaleMs, true);
}
