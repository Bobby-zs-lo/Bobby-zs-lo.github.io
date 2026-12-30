// The four seasons of the bed around the tree. Colours of the approved drawing.
import { lerp, part } from '../core/ease.ts';
import { hex, mix, type Rgb } from '../render/color.ts';
import { blossomAgainAt, meltAt } from './finale.ts';
import type { Life } from './life.ts';

export interface Season { /** Grass at its roots and at its tips. */ readonly low: Rgb; readonly high: Rgb; readonly flower: Rgb; /** Part of all flowers that stand open. */ readonly flowers: number }
const season = (low: string, high: string, flower: string, flowers: number): Season => ({ low: hex(low), high: hex(high), flower: hex(flower), flowers });
const SPRING = season('#4f9a6a', '#9fd08a', '#bfe4ff', 0.4), BLOSSOM = season('#4a9a5a', '#a8d878', '#ffd0e6', 0.7), SUMMER = season('#4f9c46', '#b4d868', '#ffe28a', 1), AUTUMN = season('#a88a3a', '#d8b050', '#ffb85a', 0.2), WINTER = season('#8f8fb8', '#d5dcf5', '#ffffff', 0);
const YEAR: readonly (readonly [at: number, season: Season])[] = [[0.12, SPRING], [0.32, BLOSSOM], [0.52, SUMMER], [0.68, AUTUMN], [0.80, { ...AUTUMN, flowers: 0 }], [0.92, WINTER]];
/** The first morning of the new star. */
const AGAIN = season('#3f9a7a', '#b0f0b8', '#e0f4ff', 1);

const between = (a: Season, b: Season, t: number): Season => ({ low: mix(a.low, b.low, t), high: mix(a.high, b.high, t), flower: mix(a.flower, b.flower, t), flowers: lerp(a.flowers, b.flowers, t) });
export function seasonAt({ progress, finaleMs }: Pick<Life, 'progress' | 'finaleMs'>): Season {
  if (finaleMs > 0) return { ...between(WINTER, AGAIN, meltAt(finaleMs)), flower: AGAIN.flower, flowers: blossomAgainAt(finaleMs) };
  const k = Math.min(YEAR.length - 2, Math.max(0, YEAR.findLastIndex(([at]) => at <= progress))), [from, a] = YEAR[k]!, [to, b] = YEAR[k + 1]!;
  return between(a, b, part(from, to, progress));
}
