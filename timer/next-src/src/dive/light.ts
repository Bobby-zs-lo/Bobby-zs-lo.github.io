// The light of The Dive: a clear day, a copper sunset, a starry night, and at
// the end the moonlight in which Barcarole wakes. Colours of the approved drawing.
import { between, lightIn, unit } from '../render/daylight.ts';
import { hex, type Rgb } from '../render/color.ts';
import type { Daylight } from '../render/lights.ts';
import { moonGrows } from './finale.ts';

export interface Light extends Daylight {
  /** The open water from the sea floor to the surface. */
  readonly seaDeep: Rgb; readonly seaLow: Rgb; readonly seaMid: Rgb; readonly seaTop: Rgb;
  readonly skyTop: Rgb; readonly skyMid: Rgb; readonly skyLow: Rgb; readonly stars: number;
  /** What the water does to a colour at the bottom and halfway up. */
  readonly tintDeep: Rgb; readonly tintMid: Rgb;
  /** Strength of the net of light on everything that looks up. */
  readonly net: number;
  readonly beam: Rgb; readonly beams: number;
  /** The top of the sea, near and at the horizon, and the bright line where it is cut open. */
  readonly planeNear: Rgb; readonly planeFar: Rgb; readonly edge: Rgb; readonly chop: number;
  readonly cloudLight: Rgb; readonly cloudDark: Rgb;
  /** 1 high, 0 under the horizon. */
  readonly sunUp: number;
  readonly moon: number;
  /** The colour of the light that sun or moon lays on the waves. */
  readonly glitter: Rgb;
  /** 0 the small moon of the night, 1 the great one of the end. */
  readonly greatMoon: number;
}
interface Draft {
  readonly sea: readonly [string, string, string, string]; readonly sky: readonly [low: string, mid: string, top: string]; readonly ambient: readonly [string, number];
  readonly key: readonly [string, number, Rgb]; readonly rim: readonly [string, number]; readonly net: number; readonly beam: readonly [string, number]; readonly chop: number; readonly plane: readonly [string, string];
  readonly tint: readonly [string, string]; readonly cloud: readonly [string, string]; readonly edge: string; readonly glitter: string; readonly stars: number; readonly sunUp: number; readonly moon: number;
}
function lit(d: Draft, greatMoon = 0): Light {
  const [seaDeep, seaLow, seaMid, seaTop] = d.sea.map(hex) as [Rgb, Rgb, Rgb, Rgb];
  return {
    seaDeep, seaLow, seaMid, seaTop, skyLow: hex(d.sky[0]), skyMid: hex(d.sky[1]), skyTop: hex(d.sky[2]), stars: d.stars, tintDeep: hex(d.tint[0]), tintMid: hex(d.tint[1]), net: d.net, beam: hex(d.beam[0]), beams: d.beam[1],
    planeNear: hex(d.plane[0]), planeFar: hex(d.plane[1]), edge: hex(d.edge), chop: d.chop, cloudLight: hex(d.cloud[0]), cloudDark: hex(d.cloud[1]), sunUp: d.sunUp, moon: d.moon, glitter: hex(d.glitter), greatMoon,
    ambient: hex(d.ambient[0]), ambientStrength: d.ambient[1], key: hex(d.key[0]), keyStrength: d.key[1], keyFrom: unit(d.key[2]), rim: hex(d.rim[0]), rimStrength: d.rim[1],
  };
}
const DAY = lit({
  sea: ['#0d3a72', '#14709f', '#22b0c2', '#7ff0dc'], sky: ['#ffe2ae', '#4f9fdc', '#1a58a8'], ambient: ['#a8dcff', 0.62], key: ['#fff0cc', 3.0, [-0.45, 0.9, 0.55]], rim: ['#7fe8ff', 1.5], net: 1.5, beam: ['#d8fff0', 0.30], chop: 1,
  plane: ['#2fa9bd', '#cfe9d8'], tint: ['#5f8fd0', '#a8dcf0'], cloud: ['#ffffff', '#8fb6e6'], edge: '#d8fff8', glitter: '#fff3cc', stars: 0, sunUp: 1, moon: 0,
});
const SUNSET = lit({
  sea: ['#0b2a60', '#125790', '#1c8fb0', '#62d6cc'], sky: ['#ffc27a', '#e07a86', '#4a3f98'], ambient: ['#94b8f4', 0.58], key: ['#ffd29a', 2.7, [-0.60, 0.75, 0.55]], rim: ['#6fd0ff', 1.7], net: 1.1, beam: ['#ffe2b0', 0.26], chop: 1,
  plane: ['#2b86a6', '#ffb888'], tint: ['#5478c0', '#94c8ec'], cloud: ['#ffd9a0', '#a8527e'], edge: '#ffeedd', glitter: '#ffe2a0', stars: 0, sunUp: 0.5, moon: 0,
});
const DUSK = lit({
  sea: ['#0a1846', '#123878', '#1b609e', '#3f9cc0'], sky: ['#c0609c', '#4a2f84', '#121244'], ambient: ['#7f98ee', 0.56], key: ['#c8b4ff', 2.0, [0.30, 0.95, 0.55]], rim: ['#6fb4ff', 1.8], net: 0.6, beam: ['#b8b0ff', 0.20], chop: 1.1,
  plane: ['#23568c', '#a85a94'], tint: ['#4c68b8', '#84b0ea'], cloud: ['#e88ab4', '#3c2a78'], edge: '#c8dcff', glitter: '#cfe0ff', stars: 0.75, sunUp: 0, moon: 1,
});
const NIGHT = lit({
  sea: ['#080f36', '#0e2660', '#17478a', '#3a82b8'], sky: ['#3a56a4', '#131a50', '#060824'], ambient: ['#6f8cf0', 0.54], key: ['#a8c4ff', 1.8, [0.40, 0.90, 0.50]], rim: ['#62a8ff', 1.9], net: 0.4, beam: ['#9cc0ff', 0.18], chop: 1.3,
  plane: ['#1c4278', '#3a56a4'], tint: ['#4660b4', '#78a4ea'], cloud: ['#5a74c4', '#141c52'], edge: '#9cd0f4', glitter: '#cfe0ff', stars: 1, sunUp: 0, moon: 1,
});
const MOONLIGHT = lit({
  sea: ['#12307c', '#1a62ae', '#22a2d0', '#7ff2f0'], sky: ['#9cc4f6', '#3d4aa8', '#0a0c36'], ambient: ['#8fb0ff', 0.60], key: ['#dfe8ff', 2.3, [0.35, 0.75, 0.75]], rim: ['#ffe9b0', 2.4], net: 1.0, beam: ['#c8fff4', 0.26], chop: 1.7,
  plane: ['#2a7cb4', '#a8ccf4'], tint: ['#7ca4e8', '#b4dcff'], cloud: ['#b4c8ff', '#2c3490'], edge: '#d8fff8', glitter: '#ffeec0', stars: 1, sunUp: 0, moon: 1,
}, 1);

const KEYS = [[0, DAY], [0.07, DAY], [0.34, SUNSET], [0.64, DUSK], [0.92, NIGHT], [1, NIGHT]] as const;
export function lightAt(progress: number, finaleMs: number): Light {
  const light = lightIn(KEYS, progress);
  return finaleMs > 0 ? between(light, MOONLIGHT, moonGrows(finaleMs)) : light;
}
