// The light of The Angel Mech: from green northern lights to a red morning, a
// storm for the fight, and the sunrise. Colours of the approved drawing (look.py).
import { smoothstep } from '../core/ease.ts';
import { between, lightIn, unit } from '../render/daylight.ts';
import { hex, mix, type Rgb } from '../render/color.ts';
import type { Daylight } from '../render/lights.ts';
import { dawnAt, stormAt } from './finale.ts';

export interface Light extends Daylight {
  /** From the horizon to the top of the sky, and where the three middle colours lie. */
  readonly sky0: Rgb; readonly sky1: Rgb; readonly sky2: Rgb; readonly sky3: Rgb; readonly sky4: Rgb; readonly skyA: number; readonly skyB: number; readonly skyC: number;
  readonly stars: number; /** Northern lights: at their foot, higher up, and how strong. */ readonly auroraLow: Rgb; readonly auroraHigh: Rgb; readonly aurora: number;
  readonly cloud: Rgb; readonly clouds: number; /** Mountains: far, near, and their snow in the light. */ readonly far: Rgb; readonly near: Rgb; readonly lit: Rgb;
  /** The ice of the lake, what it does to the picture in it, and its snow. */
  readonly deep: Rgb; readonly mirror: Rgb; readonly snow: number;
  /** The crystal: its colour, its own light, how strong that is, and how milky it is. */
  readonly tint: Rgb; readonly glow: Rgb; readonly power: number; readonly milk: number;
  readonly sun: number; readonly sunColor: Rgb;
}
type Stop = readonly [number, string];
interface Draft {
  readonly sky: readonly [Stop, Stop, Stop, Stop] | readonly [Stop, Stop, Stop, Stop, Stop]; readonly stars: number; readonly aurora: readonly [low: string, high: string, power: number]; readonly cloud: readonly [string, number];
  readonly hills: readonly [far: string, near: string, lit: string]; readonly ice: readonly [deep: string, mirror: string, snow: number]; readonly glass: readonly [tint: string, glow: string, power: number, milk: number];
  readonly key: Stop; readonly fill: Stop; readonly ambient: Stop; readonly sun: readonly [number, string]; readonly from: Rgb;
}
function lit(d: Draft): Light {
  const s = d.sky.map(([at, c]) => [at, hex(c)] as const), five = s.length === 5 ? s : [s[0]!, s[1]!, s[2]!, [(s[2]![0] + 1) / 2, mix(s[2]![1], s[3]![1], 0.5)] as const, s[3]!], [tint, glow, power, milk] = d.glass;
  return {
    sky0: five[0]![1], sky1: five[1]![1], sky2: five[2]![1], sky3: five[3]![1], sky4: five[4]![1], skyA: five[1]![0], skyB: five[2]![0], skyC: five[3]![0],
    stars: d.stars, auroraLow: hex(d.aurora[0]), auroraHigh: hex(d.aurora[1]), aurora: d.aurora[2], cloud: hex(d.cloud[0]), clouds: d.cloud[1], far: hex(d.hills[0]), near: hex(d.hills[1]), lit: hex(d.hills[2]),
    deep: hex(d.ice[0]), mirror: hex(d.ice[1]), snow: d.ice[2], tint: hex(tint), glow: hex(glow), power, milk, sun: d.sun[0], sunColor: hex(d.sun[1]),
    key: hex(d.key[1]), keyStrength: d.key[0], keyFrom: unit(d.from), ambient: hex(d.ambient[1]), ambientStrength: d.ambient[0], rim: hex(d.fill[1]), rimStrength: d.fill[0],
  };
}
const HIGH: Rgb = [-0.45, 0.62, 0.64];
const GREEN = lit({
  sky: [[0, '#3fa7a8'], [0.16, '#1c6a8c'], [0.42, '#123a6e'], [1, '#060f30']], stars: 1, aurora: ['#58ffc0', '#2a7cff', 0.95], cloud: ['#0f3a5c', 0.5], hills: ['#124a6e', '#0a2444', '#8fe0e8'], ice: ['#041a30', '#b8dcf0', 0.55],
  glass: ['#b4ecf4', '#4fdcf0', 0.30, 0.42], key: [2.6, '#c4e8ff'], fill: [0.75, '#5a9ad8'], ambient: [0.55, '#2a5a8c'], sun: [0, '#ffd0b0'], from: HIGH,
});
const BLUE = lit({
  sky: [[0, '#7a90e0'], [0.15, '#4a5cc0'], [0.42, '#2c2f8c'], [1, '#0e0f3e']], stars: 0.9, aurora: ['#7ad8ff', '#a45cff', 1.05], cloud: ['#3a3c98', 0.5], hills: ['#3c4aa0', '#1c2262', '#c0c8ff'], ice: ['#0a1040', '#c2ccf4', 0.58],
  glass: ['#c0e2fa', '#7ab8ff', 0.30, 0.42], key: [2.8, '#d4dcff'], fill: [0.85, '#7a8ae8'], ambient: [0.60, '#444c9c'], sun: [0, '#ffd0b0'], from: HIGH,
});
const LILAC = lit({
  sky: [[0, '#ffb8b0'], [0.14, '#e08cb8'], [0.40, '#7a5cb8'], [1, '#262a74']], stars: 0.5, aurora: ['#ffa0d8', '#8a7cff', 0.45], cloud: ['#c878b4', 0.75], hills: ['#9a6cb0', '#4a3a80', '#ffd8dc'], ice: ['#221c50', '#ecd0ec', 0.62],
  glass: ['#e2dcf8', '#d0a0ff', 0.26, 0.30], key: [3.0, '#ffd0cc'], fill: [1.0, '#a88ae0'], ambient: [0.65, '#8a6cac'], sun: [0.30, '#ffd0b0'], from: HIGH,
});
const RED = lit({
  sky: [[0, '#ffe09a'], [0.13, '#ffa878'], [0.36, '#d8709a'], [1, '#46408e']], stars: 0.2, aurora: ['#ffc0a0', '#ff8ac0', 0.20], cloud: ['#ff9a88', 0.9], hills: ['#c87a90', '#5e3c74', '#ffe6c0'], ice: ['#3a2450', '#ffdcd0', 0.66],
  glass: ['#ffeadc', '#ffb890', 0.24, 0.16], key: [3.4, '#ffd8a8'], fill: [1.1, '#c090d0'], ambient: [0.70, '#b07c98'], sun: [0.62, '#ffe0a0'], from: HIGH,
});
/** For the fight: dark clouds and a red line at the horizon, so that every blade shines. */
const STORM = lit({
  sky: [[0, '#ff9a6a'], [0.08, '#b04a6e'], [0.30, '#3a2a68'], [1, '#0c0e30']], stars: 0.25, aurora: ['#ff8a9a', '#7a5cff', 0.18], cloud: ['#4a2a62', 1], hills: ['#5a3060', '#241a44', '#f0a090'], ice: ['#140e30', '#b89cc8', 0.50],
  glass: ['#cfe4ff', '#7ab0ff', 0.42, 0.20], key: [2.9, '#d8e0ff'], fill: [0.95, '#ffbca8'], ambient: [0.55, '#5a4a8c'], sun: [0.25, '#ffb080'], from: HIGH,
});
export const MORNING = lit({
  sky: [[0, '#fff4c4'], [0.14, '#ffd88a'], [0.36, '#8fd8e0'], [0.62, '#4a9ee0'], [1, '#1e4aa4']], stars: 0, aurora: ['#ffe0b0', '#a0d8ff', 0], cloud: ['#fff0d8', 1], hills: ['#8fb0cc', '#4a6c9c', '#fff6dc'], ice: ['#2a5c88', '#fff0dc', 0.75],
  glass: ['#e4f6ff', '#a4d4f8', 0.34, 0.30], key: [4.6, '#ffe2a8'], fill: [1.5, '#a8d0ff'], ambient: [0.85, '#9cc0dc'], sun: [1, '#fff2c0'], from: HIGH,
});

const KEYS = [[0, GREEN], [0.12, GREEN], [0.36, BLUE], [0.67, LILAC], [0.94, RED], [1, RED]] as const;
export function lightAt(progress: number, finaleMs: number): Light {
  const light = lightIn(KEYS, progress);
  if (finaleMs <= 0) return light;
  const storm = stormAt(finaleMs), dawn = dawnAt(finaleMs);
  return dawn >= 1 ? MORNING : between(between(light, STORM, storm), MORNING, smoothstep(0, 1, dawn));
}
