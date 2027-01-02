// The light of eleven ages. Colours of the approved drawing; between two ages
// everything is mixed, so lamps, sky and haze never jump.
import { between, unit } from '../render/daylight.ts';
import { lerp, smoothstep } from '../core/ease.ts';
import { hex, mix, type Rgb } from '../render/color.ts';
import type { Daylight } from '../render/lights.ts';
import { earthAt } from './finale.ts';
import { lightsOf, mixOf, type Flow, type Lights } from './flow.ts';
import type { Life } from './life.ts';

export interface Light extends Daylight {
  /** From the horizon to the top of the sky, and where the three middle colours lie. */
  readonly sky0: Rgb; readonly sky1: Rgb; readonly sky2: Rgb; readonly sky3: Rgb; readonly sky4: Rgb; readonly skyA: number; readonly skyB: number; readonly skyC: number;
  /** The trails of the stars. */
  readonly trailA: Rgb; readonly trailB: Rgb; readonly trailC: Rgb; readonly trails: number;
  readonly cloud: Rgb; readonly clouds: number; /** Northern lights. */ readonly aurora: number;
  /** What is far away fades into the haze; and how much of it does. */
  readonly haze: Rgb; readonly thick: number; /** Hills at the horizon, and how much of them there is. */ readonly far: Rgb; readonly hills: number;
  /** The first star: what shines around it, and how far. */
  readonly star: Rgb; readonly glare: number;
  /** Stones of the road, and the light along their edges. */
  readonly road: Rgb; readonly edge: Rgb;
}
type Stop = readonly [number, string];
interface Draft {
  readonly sky: readonly [string, Stop, Stop, Stop, string]; readonly trail: readonly [string, string, string, number]; readonly cloud: readonly [string, number]; readonly aurora?: number;
  readonly haze: readonly [string, number]; readonly far: readonly [string, number]; readonly star: readonly [string, number]; readonly key: readonly [string, number]; readonly ambient: readonly [string, number]; readonly fill: readonly [string, number]; readonly road: readonly [string, string];
}
/** The star is behind everything: the strongest light comes from our side and lets the knight shine. */
const KEY_FROM: Rgb = unit([0.62, 0.70, 0.46]);
function lit({ sky: [s0, a, b, c, s4], ...d }: Draft): Light {
  return {
    sky0: hex(s0), sky1: hex(a[1]), sky2: hex(b[1]), sky3: hex(c[1]), sky4: hex(s4), skyA: a[0], skyB: b[0], skyC: c[0], trailA: hex(d.trail[0]), trailB: hex(d.trail[1]), trailC: hex(d.trail[2]), trails: d.trail[3],
    cloud: hex(d.cloud[0]), clouds: d.cloud[1], aurora: d.aurora ?? 0, haze: hex(d.haze[0]), thick: d.haze[1], far: hex(d.far[0]), hills: d.far[1], star: hex(d.star[0]), glare: d.star[1], road: hex(d.road[0]), edge: hex(d.road[1]),
    key: hex(d.key[0]), keyStrength: d.key[1], keyFrom: KEY_FROM, ambient: hex(d.ambient[0]), ambientStrength: d.ambient[1], rim: hex(d.fill[0]), rimStrength: d.fill[1],
  };
}
export const LIGHTS: readonly Light[] = [
  /* The Last City */ lit({ sky: ['#ff6ec4', [0.10, '#b03ac0'], [0.30, '#4a1c94'], [0.62, '#1c1060'], '#0a0834'], trail: ['#9ff0ff', '#ff9ae6', '#c8b4ff', 0.85], cloud: ['#ff5ab8', 0.45], haze: ['#c244a8', 0.74], far: ['#2a1266', 0.5], star: ['#8fe8ff', 0.055], key: ['#e0b0ff', 3.0], ambient: ['#6a4ae0', 0.75], fill: ['#9ae4ff', 2.6], road: ['#2a2c5c', '#5cf0ff'] }),
  /* The Age of Steam */ lit({ sky: ['#ffc890', [0.11, '#e0845c'], [0.32, '#984658'], [0.62, '#4a2650'], '#1c1236'], trail: ['#ffe0b0', '#ffb080', '#ff9ab0', 0.72], cloud: ['#f0a070', 0.75], haze: ['#d08060', 0.80], far: ['#5c2c44', 0.7], star: ['#ffd8a0', 0.070], key: ['#ffc890', 3.3], ambient: ['#9a5c78', 0.78], fill: ['#a0b8ff', 1.7], road: ['#54405c', '#ffb45a'] }),
  /* The Tall Ships */ lit({ sky: ['#ffd0b4', [0.08, '#ff9e90'], [0.28, '#5aa2d4'], [0.60, '#2a5eac'], '#12245c'], trail: ['#fff0e0', '#a8e0ff', '#ffb8c8', 0.60], cloud: ['#ffc4b0', 0.80], haze: ['#e8a8a8', 0.72], far: ['#4a5e98', 0.5], star: ['#ffe0c8', 0.075], key: ['#ffdcb8', 3.5], ambient: ['#6a94cc', 0.82], fill: ['#a0d0ff', 1.7], road: ['#48588c', '#8fe8ff'] }),
  /* The Knights' Road */ lit({ sky: ['#ffe2a0', [0.10, '#ffb05c'], [0.28, '#ee6e5a'], [0.58, '#8a3a7c'], '#2c1c5e'], trail: ['#fff2c8', '#ffd08a', '#ffc0c8', 0.62], cloud: ['#ffd08a', 0.75], haze: ['#f0a868', 0.76], far: ['#8a3a5c', 0.9], star: ['#ffe6a8', 0.075], key: ['#ffcf8a', 3.5], ambient: ['#a878c8', 0.80], fill: ['#a8c0ff', 1.7], road: ['#54466e', '#ffd87a'] }),
  /* The Marble Empire */ lit({ sky: ['#fff0cc', [0.10, '#b4dcee'], [0.30, '#5caae4'], [0.60, '#2f6cc4'], '#16357e'], trail: ['#ffffff', '#cfeaff', '#ffe6b8', 0.52], cloud: ['#ffffff', 0.70], haze: ['#c4dcea', 0.72], far: ['#6c98c8', 0.9], star: ['#fff0c0', 0.085], key: ['#fff0cc', 3.7], ambient: ['#8cb4dc', 0.84], fill: ['#b8dcff', 1.5], road: ['#6c7cac', '#ffe08a'] }),
  /* The Pyramid Kings */ lit({ sky: ['#ffeab0', [0.10, '#ffc46a'], [0.27, '#d09a72'], [0.55, '#2c8492'], '#103260'], trail: ['#fff4d0', '#ffe09a', '#a8f0e8', 0.62], cloud: ['#ffd89a', 0.42], haze: ['#f0c078', 0.76], far: ['#b87a4c', 0.7], star: ['#fff0b0', 0.090], key: ['#ffdc96', 3.7], ambient: ['#b09a8c', 0.82], fill: ['#c4dcf4', 1.3], road: ['#6c5a60', '#5cf0e0'] }),
  /* The Long Winter */ lit({ sky: ['#dcecff', [0.10, '#98b4ee'], [0.30, '#5664c4'], [0.60, '#2a2a7c'], '#0e0e3c'], trail: ['#ffffff', '#c0e0ff', '#e0c8ff', 0.70], cloud: ['#b8c8f0', 0.50], aurora: 0.9, haze: ['#a4b8ea', 0.78], far: ['#5a70b8', 1], star: ['#d8f0ff', 0.095], key: ['#d8e8ff', 3.2], ambient: ['#7088d0', 0.85], fill: ['#c8a8ff', 1.8], road: ['#4c5c9c', '#a8f0ff'] }),
  /* The Realm of Giants */ lit({ sky: ['#f4f6c0', [0.12, '#b4e49a'], [0.32, '#4cae9a'], [0.62, '#1c6484'], '#0c2c54'], trail: ['#f4ffd8', '#a8ffe0', '#ffe9a0', 0.66], cloud: ['#f0ffd0', 0.60], haze: ['#b4dc98', 0.78], far: ['#1c6a5c', 0.8], star: ['#eaffc0', 0.110], key: ['#fff0b0', 3.5], ambient: ['#5ab0a0', 0.80], fill: ['#a8e8ff', 1.6], road: ['#3e5e62', '#c8ffb0'] }),
  /* The Drowned World */ lit({ sky: ['#7af0e0', [0.10, '#2cb4b4'], [0.30, '#127490'], [0.62, '#0a3a62'], '#041634'], trail: ['#d8fff4', '#7ae8ff', '#c0a8ff', 0.66], cloud: ['#4ad8d0', 0.42], haze: ['#22989c', 0.84], far: ['#0c4c64', 0.6], star: ['#c0fff0', 0.120], key: ['#a8fff0', 2.9], ambient: ['#2c8ca0', 0.85], fill: ['#7ad0ff', 1.8], road: ['#2c5c74', '#7affe8'] }),
  /* The Burning Earth */ lit({ sky: ['#ffb04a', [0.08, '#f2541e'], [0.24, '#9c1a26'], [0.55, '#3e0c2e'], '#12061e'], trail: ['#ffe0b0', '#ff9a6a', '#ffc0e0', 0.95], cloud: ['#ff5a22', 0.85], haze: ['#e0501c', 0.74], far: ['#3a0c1e', 1], star: ['#ffd48a', 0.160], key: ['#ff9a50', 3.0], ambient: ['#8a3050', 0.70], fill: ['#8ab4ff', 2.0], road: ['#3c2c44', '#ffc46a'] }),
  /* The First Light */ lit({ sky: ['#3a2a9a', [0.20, '#2c1c84'], [0.50, '#170f54'], [0.75, '#0e0938'], '#070522'], trail: ['#ffffff', '#b8e0ff', '#ffd8f0', 1.2], cloud: ['#8a5cff', 0.50], haze: ['#4a3cb0', 0.70], far: ['#1c1458', 0], star: ['#fff0c8', 0.130], key: ['#fff0d0', 3.3], ambient: ['#6a6ae8', 0.80], fill: ['#ffb8ea', 1.9], road: ['#34347c', '#bfe4ff'] }),
];
/** The mean light of a moment, for lamps, haze and everything that is not painted into the sky. */
export function lightAt(flow: Flow): Light { const l = lightsOf(flow); return between(LIGHTS[l.from]!, LIGHTS[l.to]!, mixOf(l)); }
/** The sky turns from the horizon upwards (the shader of the sky does the same): how far it has come at this height, 0 to 1. */
const turnedAt = (high: number, { share, front }: Pick<Lights, 'share' | 'front'>): number => lerp(share, 1, smoothstep(0.55 * high, 0.55 * high + 0.45, front));
/** Up to this height, as a share of the sky, the mist knows the colours behind it. */
export const MIST_SKY = 0.2;
/** Where the sky ends for its colours: the steepness of a look at it. */
export const SKY_HIGH = 0.5706;
/** What hides the last land has the colour of the sky behind it: below the horizon, at the horizon, and above it. */
export function mistHues(flow: Flow): readonly [below: Rgb, low: Rgb, high: Rgb] {
  const l = lightsOf(flow), a = LIGHTS[l.from]!, b = LIGHTS[l.to]!, k = turnedAt(0, l), h = turnedAt(MIST_SKY, l);
  return [mix(a.haze, b.haze, k), mix(a.sky0, b.sky0, k), mix(a.sky1, b.sky1, h)];
}
/** How much of hills and ground is left. */
export const landLeft = ({ finaleMs }: Pick<Life, 'finaleMs'>): number => finaleMs > 0 ? earthAt(finaleMs) : 1;
