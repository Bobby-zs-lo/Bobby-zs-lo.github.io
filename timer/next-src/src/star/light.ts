// The light of The Star Keeper: blue, white, gold, orange, red, as the star grows
// old, and a clear new morning after it. Colours of the approved drawing.
import { between, lightIn, unit } from '../render/daylight.ts';
import { hex, type Rgb } from '../render/color.ts';
import type { Daylight } from '../render/lights.ts';
import { dawnAt } from './finale.ts';

export interface Light extends Daylight {
  /** From the horizon to the top of the sky, and where the two middle colours lie. */
  readonly sky0: Rgb; readonly sky1: Rgb; readonly sky2: Rgb; readonly sky3: Rgb; readonly skyA: number; readonly skyB: number;
  readonly nebula: Rgb; readonly mist: number; readonly river: Rgb;
  /** The face of the star from its coolest places to its hottest, and where the three middle colours lie. */
  readonly star0: Rgb; readonly star1: Rgb; readonly star2: Rgb; readonly star3: Rgb; readonly star4: Rgb; readonly starA: number; readonly starB: number; readonly starC: number;
  /** How hot the face is on average, how uneven, and how fine its cells are. */
  readonly face: number; readonly rough: number; readonly cells: number;
  /** The light around it, near and far, how far it reaches, its rays and its arcs of fire. */
  readonly crownIn: Rgb; readonly crownOut: Rgb; readonly long: number; readonly rays: number; readonly flames: number;
  readonly cloud: Rgb; readonly deep: Rgb; readonly haze: Rgb; readonly spire: Rgb;
}
type Stop = readonly [number, string];
interface Draft {
  readonly sky: readonly [Stop, Stop, Stop, Stop]; readonly nebula: string; readonly mist: number; readonly river: string;
  readonly star: readonly [Stop, Stop, Stop, Stop, Stop]; readonly face: readonly [mean: number, rough: number, cells: number];
  readonly crown: readonly [near: string, far: string, long: number, rays: number, flames: number];
  readonly key: Stop; readonly ambient: Stop; readonly fill: Stop; readonly cloud: string; readonly deep: string; readonly haze: string; readonly spire: string;
}
/** The star stands behind everything, a little to the left of the tree. */
const FROM_STAR = unit([0.02, 0.30, -1]);
function lit(d: Draft): Light {
  const [sky0, sky1, sky2, sky3] = d.sky.map(s => hex(s[1])) as [Rgb, Rgb, Rgb, Rgb], [star0, star1, star2, star3, star4] = d.star.map(s => hex(s[1])) as [Rgb, Rgb, Rgb, Rgb, Rgb], [face, rough, cells] = d.face, [near, far, long, rays, flames] = d.crown;
  return {
    sky0, sky1, sky2, sky3, skyA: d.sky[1][0], skyB: d.sky[2][0], nebula: hex(d.nebula), mist: d.mist, river: hex(d.river),
    star0, star1, star2, star3, star4, starA: d.star[1][0], starB: d.star[2][0], starC: d.star[3][0], face, rough, cells, crownIn: hex(near), crownOut: hex(far), long, rays, flames,
    cloud: hex(d.cloud), deep: hex(d.deep), haze: hex(d.haze), spire: hex(d.spire),
    key: hex(d.key[1]), keyStrength: d.key[0], keyFrom: FROM_STAR, ambient: hex(d.ambient[1]), ambientStrength: d.ambient[0], rim: hex(d.fill[1]), rimStrength: d.fill[0],
  };
}
const BLUE = lit({
  sky: [[0, '#5a7fd6'], [0.12, '#2c4a9e'], [0.42, '#111f5c'], [1, '#050a2a']], nebula: '#1a4f9a', mist: 0.55, river: '#8fb4ff',
  star: [[0, '#4f9dff'], [0.35, '#9fd2ff'], [0.65, '#e4f5ff'], [0.85, '#f4fbff'], [1, '#ffffff']], face: [0.74, 0.80, 3.2], crown: ['#cfe8ff', '#2f6cff', 0.10, 0.80, 0],
  key: [2.6, '#cfe4ff'], ambient: [0.50, '#4a6cd0'], fill: [0.85, '#a9c2ff'], cloud: '#c3d4ff', deep: '#26387e', haze: '#6f95e6', spire: '#33488f',
});
const WHITE = lit({
  sky: [[0, '#b9c2f2'], [0.11, '#7a86d8'], [0.40, '#2c348a'], [1, '#090f3c']], nebula: '#4a4fae', mist: 0.55, river: '#c4d2ff',
  star: [[0, '#b8d4ff'], [0.35, '#dcebff'], [0.65, '#f8fbff'], [0.85, '#fffef8'], [1, '#ffffff']], face: [0.71, 0.86, 3.6], crown: ['#f0f4ff', '#8fa0ff', 0.125, 0.78, 0],
  key: [2.9, '#ecf0ff'], ambient: [0.52, '#6470d8'], fill: [0.85, '#b8c0ff'], cloud: '#dfe0fb', deep: '#3e4090', haze: '#aab2ee', spire: '#525aa6',
});
const PINK = lit({
  sky: [[0, '#ffd3b0'], [0.10, '#d08bb8'], [0.36, '#443a96'], [1, '#0d1246']], nebula: '#7a3a9a', mist: 0.50, river: '#ffe0c8',
  star: [[0, '#ffb545'], [0.35, '#ffd77a'], [0.65, '#fff1bc'], [0.85, '#fff9e4'], [1, '#ffffff']], face: [0.68, 0.95, 4.0], crown: ['#fff0c0', '#ff9a5a', 0.15, 0.70, 0],
  key: [3.2, '#ffeac4'], ambient: [0.55, '#7a72d8'], fill: [0.85, '#c9b8ff'], cloud: '#ffe3da', deep: '#5a4490', haze: '#f0b0b4', spire: '#7c5a9c',
});
const GOLD = lit({
  sky: [[0, '#ffc47a'], [0.10, '#ec8a72'], [0.35, '#5c3486'], [1, '#141142']], nebula: '#943c78', mist: 0.52, river: '#ffd8b4',
  star: [[0, '#e87a1e'], [0.33, '#ffb23a'], [0.64, '#ffdc78'], [0.85, '#fff0b8'], [1, '#fffbe6']], face: [0.59, 1.10, 4.2], crown: ['#ffe09a', '#ff8038', 0.16, 0.30, 3],
  key: [3.2, '#ffd8a0'], ambient: [0.53, '#846ac8'], fill: [0.82, '#d2b0f0'], cloud: '#ffd9b8', deep: '#643a7a', haze: '#f4a882', spire: '#824c80',
});
const ORANGE = lit({
  sky: [[0, '#ffb25a'], [0.10, '#e8705a'], [0.34, '#6a2a6e'], [1, '#170f3e']], nebula: '#9a3a5a', mist: 0.55, river: '#ffcfa6',
  star: [[0, '#c23a16'], [0.30, '#f0701e'], [0.62, '#ffb03c'], [0.84, '#ffd684'], [1, '#fff0b4']], face: [0.50, 1.25, 4.4], crown: ['#ffc873', '#f0502a', 0.17, 0, 7],
  key: [3.2, '#ffc27a'], ambient: [0.50, '#8a62b8'], fill: [0.80, '#d8a8e0'], cloud: '#ffcf9e', deep: '#6e2f62', haze: '#f59a62', spire: '#84405e',
});
const RED = lit({
  sky: [[0, '#f0644e'], [0.09, '#a83058'], [0.30, '#3c1a5c'], [1, '#0a0a30']], nebula: '#6a2470', mist: 0.60, river: '#d8c4ff',
  star: [[0, '#4a0a26'], [0.28, '#a81c26'], [0.58, '#ee5424'], [0.84, '#ffa04a'], [1, '#ffe0a0']], face: [0.37, 1.35, 4.6], crown: ['#ff9a5a', '#c01e3e', 0.16, 0, 13],
  key: [3.0, '#ff8a5c'], ambient: [0.55, '#6a64c8'], fill: [0.95, '#a9b8ff'], cloud: '#f0a08e', deep: '#40225e', haze: '#c84a52', spire: '#5a2a56',
});
const MORNING = lit({
  sky: [[0, '#7fd8e0'], [0.12, '#3a78b8'], [0.40, '#231e6a'], [1, '#080a30']], nebula: '#5a2a8a', mist: 0.60, river: '#e4dcff',
  star: [[0, '#4a0a26'], [0.28, '#a81c26'], [0.58, '#ee5424'], [0.84, '#ffa04a'], [1, '#ffe0a0']], face: [0.60, 1.10, 4.6], crown: ['#dff0ff', '#4f8cff', 0.12, 0, 0],
  key: [3.0, '#dff2ff'], ambient: [0.62, '#6f7fe6'], fill: [0.95, '#ffd8ec'], cloud: '#d8f0f6', deep: '#3a3a90', haze: '#6fc4dc', spire: '#3f5a9e',
});

const KEYS = [[0, BLUE], [0.09, BLUE], [0.21, WHITE], [0.36, PINK], [0.53, GOLD], [0.67, ORANGE], [0.94, RED], [1, RED]] as const;
export function lightAt(progress: number, finaleMs: number): Light {
  const light = lightIn(KEYS, progress);
  return finaleMs > 0 ? between(light, MORNING, dawnAt(finaleMs)) : light;
}
