// How the bridge is seen on every screen. The camera comes closer as the two do.
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { onScreen, viewFor, type View, type Views } from '../render/camera.ts';
import type { Moment } from '../render/stage.ts';
import { nearerAt } from './finale.ts';
import { LOTUS_COUNT } from './story.ts';

const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;
export const MOON: Vec3 = [0, 4.9, -7], MOON_R = 6.1;

const FOV = 24, HALF = Math.tan(FOV * Math.PI / 360);
/** `high`: how much is seen from top to bottom at the bridge; `middle`: height of the middle of the picture. */
const seen = (high: number, middle: number): View => ({ target: [0, middle, 0], azimuth: 0, elevation: 0, fov: FOV, distance: high / 2 / HALF });
export const MAGPIE_VIEWS: Views = [[PHONE_UP, seen(51.9, -1.3)], [TABLET_UP, seen(37.4, -0.2)], [TABLET_SIDE, seen(30, -0.5)], [PHONE_SIDE, seen(25, 1.0)]];
const NEAR: Views = [[PHONE_UP, seen(29.9, 2.5)], [TABLET_UP, seen(25.2, 2.7)], [TABLET_SIDE, seen(19, 2.6)], [PHONE_SIDE, seen(16.2, 3.0)]];
/** Any height will do: only the shape counts. */
const SCREEN = 1_000;
const part = (shape: number, from: number, to: number): number => Math.min(1, Math.max(0, Math.log(shape / from) / Math.log(to / from)));

/** On a wide screen the choices stand at the left. Until the start the camera looks further left, so that they hide neither of the two. */
const ASIDE = { square: 6.95, broad: 3.1, back: 1.06 } as const;
export const GLIDE_MS = 2_800;
export const choosingAt = ({ phase, elapsedMs, calm }: Pick<Moment, 'phase' | 'elapsedMs' | 'calm'>): number => phase === 'ready' ? 1 : calm ? 0 : 1 - smoothstep(0, GLIDE_MS, elapsedMs);
/** `choosing`: 1 until the start, 0 soon after it. */
export function lookAt(from: View, shape: number, progress: number, finaleMs: number, choosing = 0): View {
  const to = viewFor(NEAR, shape * SCREEN, SCREEN), t = progress ** 1.15, f = (a: number, b: number) => lerp(a, b, t), broad = part(shape, TABLET_SIDE, PHONE_SIDE), aside = isTall(shape) ? 0 : choosing;
  const back = lerp(1, lerp(ASIDE.back, 1, broad), aside);
  return { ...from, target: [-aside * lerp(ASIDE.square, ASIDE.broad, broad), f(from.target[1], to.target[1]), 0], fov: f(from.fov, to.fov), distance: f(from.distance, to.distance) * (1 - nearerAt(finaleMs)) * back };
}
export const isTall = (shape: number): boolean => shape < 1;

/** Lotus lamps on the river: the light climbs from our feet up to the bridge. x, y, z, size. */
const ON_RIVER: readonly (readonly [number, number, number, number])[] = [
  [3.0, -19.9, 5.1, 1.12], [-1.7, -19.4, 5.0, 1.08], [0.6, -17.3, 4.9, 0.96], [-3.6, -16.6, 4.8, 0.92], [2.0, -15.1, 4.7, 0.84],
  [-2.0, -13.9, 4.6, 0.78], [1.3, -12.5, 4.5, 0.72], [-1.9, -11.1, 4.4, 0.66], [1.5, -9.8, 4.3, 0.62], [-1.0, -8.4, 4.2, 0.58],
];
/** A tablet shows less of the river than a phone. */
const RIVER_TOP = -7, SHORTER = 0.62;
const shortened = (shape: number): number => lerp(1, SHORTER, part(shape, PHONE_UP, TABLET_UP));
const onRiver = (y: number, short: number): number => RIVER_TOP + (y - RIVER_TOP) * short;
const POND = { from: -0.80, to: 0.80, y: -0.845, dip: 0.035, depth: -9, size: 0.118 } as const;
/** Half of what is seen from top to bottom, `depth` behind the bridge. */
const halfHigh = (view: View, depth: number): number => Math.tan(view.fov * Math.PI / 360) * (view.distance + depth);

export interface Spot { readonly at: Vec3; readonly size: number }
/** Where a lotus lamp floats, and how big it is. Sideways they stand in the pond at the lower edge. */
export function lotusAt(lamp: number, view: View, shape: number): Spot {
  if (isTall(shape)) {
    const [x, y, z, size] = ON_RIVER[lamp]!, short = shortened(shape);
    return { at: [x, onRiver(y, short), z], size: size * lerp(0.86, 1, (short - SHORTER) / (1 - SHORTER)) };
  }
  const { at } = onScreen(view, shape, lerp(POND.from, POND.to, lamp / (LOTUS_COUNT - 1)), POND.y - POND.dip * (lamp % 2), POND.depth);
  return { at, size: POND.size * halfHigh(view, POND.depth) * Math.min(1, shape / PHONE_SIDE * 1.2) };
}
/** Curling waves: at our feet, or along the lower edge of a wide picture, behind and in front of the lotus lamps. */
const AT_OUR_FEET: readonly (readonly [number, number, number, number])[] = [[-9.0, -24.4, 5.6, 1.15], [-3.2, -25.6, 5.6, 1.0], [3.2, -25.6, 5.6, 1.0], [9.0, -24.2, 5.6, 1.15]];
const ROWS = [{ y: -0.915, depth: -8 }, { y: -0.985, depth: -10 }] as const, WAVE_WIDE = 7, IN_A_ROW = { square: 5, broad: 7, broadFrom: 1.8 } as const;
export const MOST_WAVES = ROWS.length * IN_A_ROW.broad;
export function wavesAt(view: View, shape: number): readonly Spot[] {
  if (isTall(shape)) return AT_OUR_FEET.map(([x, y, z, size]) => ({ at: [x, onRiver(y, shortened(shape)), z], size }));
  const count = shape > IN_A_ROW.broadFrom ? IN_A_ROW.broad : IN_A_ROW.square;
  return ROWS.flatMap(({ y, depth }, row) => Array.from({ length: count }, (_, k): Spot => ({
    at: onScreen(view, shape, ((k + 0.5 + 0.13 * row) / count * 2 - 1) * 1.04, y, depth).at, size: 2.16 * halfHigh(view, depth) * shape / (count * WAVE_WIDE),
  })));
}
