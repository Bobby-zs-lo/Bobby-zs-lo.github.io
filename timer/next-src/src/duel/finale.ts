// After zero: a thin white line runs through giant and storm. A breath of
// silence. Then both come apart along it, the giant turns into light, and
// morning breaks in. All as a function of the time since zero.
import { smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';

/** The picture that stands still after zero with reduced motion: the approved drawing. */
const STILL_MS = 4_300;
export const stillOr = (finaleMs: number, calm: boolean): number => calm && finaleMs > 0 ? STILL_MS : finaleMs;

/** The last cut goes from low on the left to high on the right, as the camera of that shot sees it: along the line, and away from it. */
const TILT = 0.50, UP: Vec3 = [0, 0.958, 0.287];
export const CUT_LINE: Vec3 = [Math.sin(TILT), UP[1] * Math.cos(TILT), UP[2] * Math.cos(TILT)];
export const CUT_WAY: Vec3 = [Math.cos(TILT), -UP[1] * Math.sin(TILT), -UP[2] * Math.sin(TILT)];
/** Half its length, and how far it stays in front of the giant. */
export const CUT_LONG = 95;
/** How far the white line has run across the picture. */
export const lineAt = (ms: number): number => ms <= 0 ? 0 : 1 - (1 - Math.min(1, ms / 420)) ** 3;
/** The light of the line: hard at first, then only a glow. */
export const lineLightAt = (ms: number): number => ms <= 0 ? 0 : 1 - 0.55 * smoothstep(400, 1_100, ms) - 0.45 * smoothstep(4_800, 8_500, ms);
/** How far the halves have come apart, 0 to 1: nothing at first, then with a crack, then slowly. */
export const openAt = (ms: number): number => 0.35 * smoothstep(1_150, 1_600, ms) + 0.65 * smoothstep(1_300, 7_500, ms);
/** How much of the giant has turned into light. */
export const goneAt = (ms: number): number => 0.30 * smoothstep(1_200, 2_600, ms) + 0.20 * smoothstep(2_200, 4_600, ms) + 0.50 * smoothstep(4_400, 9_500, ms);
/** Storm to morning. */
export const dawnAt = (ms: number): number => smoothstep(1_200, 5_600, ms);
/** The storm that is left dissolves as well. */
export const clearAt = (ms: number): number => smoothstep(5_000, 11_000, ms);
