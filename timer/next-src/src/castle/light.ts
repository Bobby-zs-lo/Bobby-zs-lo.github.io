// Morning, afternoon, sunset and night, as a function of the time.
import { hex, mix, type Rgb } from './palette.ts';

export interface Light {
  readonly skyTop: Rgb; readonly skyMid: Rgb; readonly skyLow: Rgb;
  readonly ambient: Rgb; readonly ambientStrength: number;
  readonly sun: Rgb; readonly sunStrength: number;
  /** Direction towards the sun, length 1. */
  readonly sunFrom: Rgb;
  /** 0 by day, 1 at night: lamps, windows and stars follow it. */
  readonly night: number;
}
type Key = Light & { readonly at: number };

const key = (at: number, sky: readonly [string, string, string], ambient: string, ambientStrength: number, sun: string, sunStrength: number, sunFrom: Rgb, night: number): Key =>
  ({ at, skyTop: hex(sky[0]), skyMid: hex(sky[1]), skyLow: hex(sky[2]), ambient: hex(ambient), ambientStrength, sun: hex(sun), sunStrength, sunFrom, night });

const MORNING = key(0, ['#3fa4e6', '#8fd3f2', '#e6f7f3'], '#cfe8ff', 0.62, '#ffe9bb', 3.1, [-0.55, 0.85, 0.75], 0);
const AFTERNOON = key(0.62, ['#3f9be6', '#9fd6f0', '#ffe9bf'], '#d0dcff', 0.58, '#ffd890', 3.4, [-0.8, 0.7, 0.45], 0);
const GOLDEN = key(0.8, ['#4c86d8', '#cdb9d8', '#ffd9a0'], '#cdc4f4', 0.6, '#ffc070', 3.8, [-0.9, 0.5, 0.43], 0.12);
const SUNSET = key(0.915, ['#4a4698', '#e8729a', '#ffc98a'], '#b9a0e8', 0.62, '#ff9b58', 4.4, [-0.95, 0.33, 0.42], 0.62);
const DUSK = key(1, ['#2b2a70', '#8e4f96', '#e59a90'], '#9288e6', 0.5, '#d99a96', 2.2, [-0.75, 0.55, 0.45], 0.88);
const NIGHT = key(1, ['#0f1442', '#33307f', '#8a5bb0'], '#6d7be0', 0.34, '#a9b8ff', 0.75, [-0.5, 0.9, 0.5], 1);
const DAY: readonly Key[] = [MORNING, AFTERNOON, GOLDEN, SUNSET, DUSK];

export const NIGHTFALL_MS = 2_400;

function between(a: Key, b: Key, t: number): Light {
  const n = (p: number, q: number) => p + (q - p) * t;
  const s = mix(a.sunFrom, b.sunFrom, t), length = Math.hypot(...s);
  return {
    skyTop: mix(a.skyTop, b.skyTop, t), skyMid: mix(a.skyMid, b.skyMid, t), skyLow: mix(a.skyLow, b.skyLow, t),
    ambient: mix(a.ambient, b.ambient, t), ambientStrength: n(a.ambientStrength, b.ambientStrength),
    sun: mix(a.sun, b.sun, t), sunStrength: n(a.sunStrength, b.sunStrength),
    sunFrom: [s[0] / length, s[1] / length, s[2] / length], night: n(a.night, b.night),
  };
}

export function lightAt(progress: number, finaleMs: number): Light {
  if (progress >= 1) {
    const t = Math.min(1, Math.max(0, finaleMs / NIGHTFALL_MS));
    return between(DUSK, NIGHT, t * t * (3 - 2 * t));
  }
  const k = Math.max(0, DAY.findLastIndex(d => d.at <= progress));
  const a = DAY[k]!, b = DAY[k + 1]!;
  return between(a, b, Math.max(0, (progress - a.at) / (b.at - a.at)));
}
