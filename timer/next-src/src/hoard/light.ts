// From moonlit night to sunrise, as a function of the time. Colours of the approved drawing.
import { smoothstep } from '../core/ease.ts';
import { hex, type Rgb } from '../render/color.ts';
import { between, lightIn, unit } from '../render/daylight.ts';

export interface Light {
  readonly skyTop: Rgb; readonly skyMid: Rgb; readonly skyLow: Rgb;
  readonly ambient: Rgb; readonly ambientStrength: number;
  readonly key: Rgb; readonly keyStrength: number;
  /** Direction towards the light, length 1. */
  readonly keyFrom: Rgb;
  /** Light from behind, for a clear outline. */
  readonly rim: Rgb; readonly rimStrength: number;
  /** Warm light thrown back by the gold. */
  readonly gold: number;
  readonly cloudPale: Rgb; readonly cloudDeep: Rgb;
  readonly stars: number;
  /** The moon: how far it has sunk in the picture, and how clear it is. */
  readonly moonDown: number; readonly moon: number;
  readonly sun: number;
}
type Key = readonly [at: number, light: Light];

const light = (sky: readonly [string, string, string], ambient: readonly [string, number], key: readonly [string, number], from: Rgb, rim: readonly [string, number], gold: number, clouds: readonly [string, string],
  [stars, moonDown, moon, sun]: readonly [number, number, number, number]): Light => ({
  skyTop: hex(sky[0]), skyMid: hex(sky[1]), skyLow: hex(sky[2]), ambient: hex(ambient[0]), ambientStrength: ambient[1], key: hex(key[0]), keyStrength: key[1], keyFrom: unit(from),
  rim: hex(rim[0]), rimStrength: rim[1], gold, cloudPale: hex(clouds[0]), cloudDeep: hex(clouds[1]), stars, moonDown, moon, sun,
});

const NIGHT = light(['#070a26', '#1b2a72', '#3f67b8'], ['#6f86ff', 0.42], ['#bcd2ff', 2.3], [0.65, 0.80, 0.55], ['#5fa8ff', 3.0], 1.0, ['#6f86cc', '#1c2566'], [1, -0.06, 1, 0]);
const MIDDLE = light(['#120b34', '#4a2a86', '#c0589f'], ['#8f7cff', 0.42], ['#f0c4ff', 2.4], [0.50, 0.80, 0.62], ['#ff6fc8', 3.2], 0.75, ['#9060b4', '#33206a'], [0.75, 0.04, 1, 0]);
const EMBER = light(['#170f3c', '#6a2c80', '#e87078'], ['#997cf8', 0.42], ['#f8b0c4', 2.6], [0.10, 0.80, 0.70], ['#ff64a0', 3.4], 0.62, ['#c0749c', '#442266'], [0.5, 0.5, 0.5, 0]);
const LATE = light(['#1a1446', '#8c2f78', '#ff8a4c'], ['#a37cf0', 0.42], ['#ffa266', 3.4], [-0.80, 0.50, 0.62], ['#ff5a5a', 3.6], 0.55, ['#f08a7e', '#54266a'], [0.3, 1.0, 0, 0]);
const SUNRISE = light(['#5b46b4', '#ff9a68', '#ffe09c'], ['#c9b2ff', 0.46], ['#ffd08a', 3.4], [-0.62, 0.62, 0.72], ['#ffb04a', 6.0], 0.8, ['#ffdcb4', '#b8606a'], [0, 1.2, 0, 1]);
const NIGHTS: readonly Key[] = [[0, NIGHT], [0.14, { ...NIGHT, moonDown: 0 }], [0.62, MIDDLE], [0.79, EMBER], [0.915, LATE], [1, { ...LATE, stars: 0.2 }]];
const SUNRISE_FROM_MS = 500, SUNRISE_UNTIL_MS = 4_500;

export function lightAt(progress: number, finaleMs: number): Light {
  return finaleMs > 0 ? between(NIGHTS[NIGHTS.length - 1]![1], SUNRISE, smoothstep(SUNRISE_FROM_MS, SUNRISE_UNTIL_MS, finaleMs)) : lightIn(NIGHTS, progress);
}
