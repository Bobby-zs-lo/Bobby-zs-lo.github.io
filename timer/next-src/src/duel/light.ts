// The storm and the light of the duel: violet, magenta, orange, blood red, and
// the morning after it. Colours of the approved drawing.
import { between, lightIn, unit } from '../render/daylight.ts';
import { hex, type Rgb } from '../render/color.ts';
import type { Daylight } from '../render/lights.ts';
import { dawnAt } from './finale.ts';

export interface Light extends Daylight {
  /** The storm from the rift in its middle outwards, and where the two middle colours lie. */
  readonly storm0: Rgb; readonly storm1: Rgb; readonly storm2: Rgb; readonly storm3: Rgb; readonly stormA: number; readonly stormB: number;
  /** The edges of the clouds that catch the light of the rift, the rift itself, how large and how bright it is, and how tight the storm turns. */
  readonly edge: Rgb; readonly rift: Rgb; readonly heart: number; readonly bright: number; readonly twist: number;
  readonly haze: Rgb; readonly far: Rgb;
  /** The rings of light in the floor. */
  readonly sign: Rgb;
}
interface Draft {
  readonly storm: readonly [string, readonly [number, string], readonly [number, string], string];
  readonly edge: string; readonly rift: string; readonly heart: number; readonly bright: number; readonly twist: number; readonly haze: string; readonly far: string; readonly sign: string;
  readonly key: readonly [string, number]; readonly ambient: readonly [string, number]; readonly fill: readonly [string, number];
}
/** The rift is behind the giant, so everything has a bright edge. */
const FROM_RIFT = unit([0.35, 0.75, -0.80]);
const lit = (d: Draft): Light => ({
  storm0: hex(d.storm[0]), storm1: hex(d.storm[1][1]), storm2: hex(d.storm[2][1]), storm3: hex(d.storm[3]), stormA: d.storm[1][0], stormB: d.storm[2][0],
  edge: hex(d.edge), rift: hex(d.rift), heart: d.heart, bright: d.bright, twist: d.twist, haze: hex(d.haze), far: hex(d.far), sign: hex(d.sign),
  key: hex(d.key[0]), keyStrength: d.key[1], keyFrom: FROM_RIFT, ambient: hex(d.ambient[0]), ambientStrength: d.ambient[1], rim: hex(d.fill[0]), rimStrength: d.fill[1],
});
const VIOLET = lit({
  storm: ['#7a5ae0', [0.30, '#40309a'], [0.68, '#1e1858'], '#0b0a2a'], edge: '#b496ff', rift: '#efe4ff', heart: 0.42, bright: 1.0, twist: 1.5, haze: '#6a5ad0', far: '#1a1548', sign: '#8a7aff',
  key: ['#cdb8ff', 4.2], ambient: ['#5a58c8', 0.55], fill: ['#9cc4ff', 2.0],
});
const MAGENTA = lit({
  storm: ['#f0559f', [0.30, '#982e90'], [0.68, '#401868'], '#160b36'], edge: '#ff9fd4', rift: '#ffe6ee', heart: 0.44, bright: 1.1, twist: 1.9, haze: '#c8509f', far: '#30124c', sign: '#ff7ad0',
  key: ['#ffb4dc', 4.4], ambient: ['#8a50b8', 0.55], fill: ['#9cc4ff', 2.0],
});
const ORANGE = lit({
  storm: ['#ff8038', [0.30, '#cc3848'], [0.68, '#64164a'], '#200928'], edge: '#ffb878', rift: '#fff2cc', heart: 0.48, bright: 1.2, twist: 2.4, haze: '#ea6248', far: '#401034', sign: '#ffb050',
  key: ['#ffc090', 4.6], ambient: ['#a04a70', 0.55], fill: ['#a8c8ff', 2.0],
});
const BLOOD = lit({
  storm: ['#c81e2c', [0.28, '#720e2c'], [0.62, '#2a0822'], '#0a0416'], edge: '#ff5e4a', rift: '#ffd4b8', heart: 0.36, bright: 0.9, twist: 3.0, haze: '#94203a', far: '#180512', sign: '#5ae0ff',
  key: ['#ff7a60', 4.0], ambient: ['#3a3a7a', 0.50], fill: ['#6ad0ff', 1.6],
});
const MORNING = lit({
  storm: ['#c87a80', [0.30, '#8a5090'], [0.68, '#443078'], '#201c50'], edge: '#ffc890', rift: '#ffe0c0', heart: 0.40, bright: 0.2, twist: 1.6, haze: '#ffca92', far: '#5c3c70', sign: '#ffe0a0',
  key: ['#ffdca0', 4.8], ambient: ['#8a80c8', 0.70], fill: ['#ffd8c8', 1.6],
});
const KEYS = [[0, VIOLET], [0.10, VIOLET], [0.32, MAGENTA], [0.42, MAGENTA], [0.64, ORANGE], [0.76, ORANGE], [0.92, BLOOD], [1, BLOOD]] as const;
export function lightAt(progress: number, finaleMs: number): Light {
  const light = lightIn(KEYS, progress, true);
  return finaleMs > 0 ? between(light, MORNING, dawnAt(finaleMs)) : light;
}
/** Clear morning sky from the horizon to the top, seen through the cut. */
export const DAWN = { low: hex('#ffe9b8'), first: hex('#ffd49a'), second: hex('#a8dcf0'), top: hex('#4a98e8') } as const;

/** The colours of the ten swords of light, and the fighter's own. */
export const HUES: readonly Rgb[] = ['#7ae8ff', '#6ab4ff', '#8a8aff', '#b478ff', '#f078e0', '#ff7a9a', '#ff9a6a', '#ffc85a', '#d8f06a', '#7af0a0'].map(hex);
export const ICE: Rgb = hex('#4fd8ff');
export const hueOf = (sword: number | undefined): Rgb => sword === undefined || sword < 0 ? ICE : HUES[sword % HUES.length]!;
