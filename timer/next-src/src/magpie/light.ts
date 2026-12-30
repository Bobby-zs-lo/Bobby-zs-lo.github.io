// The light of The Magpie Bridge: a blue dusk that turns violet, then rosy, while
// the moon fills with gold. Colours of the approved drawing.
import { between, lightIn, unit } from '../render/daylight.ts';
import { hex, type Rgb } from '../render/color.ts';
import { crownAt } from './finale.ts';

export interface Light {
  /** From the foot of the night to its top. */
  readonly sky0: Rgb; readonly sky1: Rgb; readonly sky2: Rgb; readonly sky3: Rgb; readonly sky4: Rgb;
  /** Rosy clouds far away, and how many. */
  readonly rose: Rgb; readonly rosy: number;
  /** The light around the moon. */
  readonly halo: Rgb; readonly haloStrength: number;
  /** The river of stars from its depth to its crests. */
  readonly deep: Rgb; readonly flow: Rgb; readonly crest: Rgb;
  readonly cloudLow: Rgb; readonly cloudHigh: Rgb; readonly cloudRim: Rgb;
  /** Gold on every edge that looks at the moon. */
  readonly moonlight: Rgb;
  /** How strongly the silk glows. */
  readonly glow: number;
  readonly keyFrom: Rgb;
}
interface Draft {
  readonly sky: readonly [string, string, string, string, string]; readonly rose: readonly [string, number]; readonly halo: readonly [string, number]; readonly river: readonly [string, string, string];
  readonly clouds: readonly [string, string, string]; readonly moonlight: readonly [string, number]; readonly glow: number;
}
const times = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k];
function lit(d: Draft): Light {
  const [sky0, sky1, sky2, sky3, sky4] = d.sky.map(hex) as [Rgb, Rgb, Rgb, Rgb, Rgb], [deep, flow, crest] = d.river.map(hex) as [Rgb, Rgb, Rgb], [cloudLow, cloudHigh, cloudRim] = d.clouds.map(hex) as [Rgb, Rgb, Rgb];
  return {
    sky0, sky1, sky2, sky3, sky4, rose: hex(d.rose[0]), rosy: d.rose[1], halo: hex(d.halo[0]), haloStrength: d.halo[1], deep, flow, crest, cloudLow, cloudHigh, cloudRim,
    moonlight: times(hex(d.moonlight[0]), d.moonlight[1]), glow: d.glow, keyFrom: unit([0, 0.5, 1]),
  };
}
const DUSK = lit({ sky: ['#0c1250', '#1c2a86', '#3a4ab0', '#1c2c7c', '#070c36'], rose: ['#c86ab8', 0.55], halo: ['#ff9a5a', 0.25], river: ['#0a1c78', '#1f62d0', '#7ad8ff'], clouds: ['#8ab0ff', '#eaf4ff', '#1c3aa0'], moonlight: ['#ffc070', 0.35], glow: 0.98 });
const EVENING = lit({ sky: ['#0e1054', '#2a2590', '#4a3aae', '#2a2480', '#0a0a38'], rose: ['#e070b8', 0.70], halo: ['#ff9a4a', 0.45], river: ['#0c1c80', '#1f78d8', '#86e6ff'], clouds: ['#a0a8ff', '#fff0ff', '#3a30a8'], moonlight: ['#ffbc68', 0.60], glow: 1.0 });
const NIGHT = lit({ sky: ['#140e56', '#40209a', '#6a34aa', '#3a1e84', '#0e0838'], rose: ['#ff78a8', 0.85], halo: ['#ff9040', 0.65], river: ['#10208c', '#1f8ae0', '#96f0ff'], clouds: ['#c8a0ff', '#fff0f4', '#5a28a8'], moonlight: ['#ffb860', 0.90], glow: 1.03 });
const LAST = lit({ sky: ['#1c0c58', '#5a1c98', '#9a349c', '#4e1a82', '#120636'], rose: ['#ff8a90', 0.95], halo: ['#ff8a3a', 0.85], river: ['#14248c', '#2a9ae0', '#aaf6ff'], clouds: ['#ffa0d8', '#fff4e8', '#7a2498'], moonlight: ['#ffb458', 1.15], glow: 1.05 });
const TOGETHER = lit({ sky: ['#1c0a56', '#4c1690', '#a42a90', '#4a147a', '#10042c'], rose: ['#ff8a78', 1.0], halo: ['#ff9a40', 0.95], river: ['#1a2890', '#38a8e8', '#c0fbff'], clouds: ['#ffb0c0', '#fff8e0', '#9a2a90'], moonlight: ['#ffc070', 1.35], glow: 1.08 });

const KEYS = [[0, DUSK], [0.09, DUSK], [0.36, EVENING], [0.67, NIGHT], [0.94, LAST], [1, LAST]] as const;
export function lightAt(progress: number, finaleMs: number): Light {
  const light = lightIn(KEYS, progress);
  return finaleMs > 0 ? between(light, TOGETHER, crownAt(finaleMs)) : light;
}
