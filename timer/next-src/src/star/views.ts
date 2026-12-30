// Where we stand, and where the ring hangs in the sky, on every screen.
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { onScreen, valuesFor, viewFor, type View, type Views } from '../render/camera.ts';
import type { Moment } from '../render/stage.ts';

const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390;
/** Nearest and furthest distance that is drawn: from the paving at our feet to the clouds at the horizon. */
export const CLIP = [1.2, 420] as const;
const AHEAD = 10;
/** From an eye behind the keeper, looking `up` by so many degrees. */
const standing = (eye: Vec3, up: number, fov: number): View => {
  const e = up * Math.PI / 180;
  return { target: [eye[0], eye[1] + Math.sin(e) * AHEAD, eye[2] - Math.cos(e) * AHEAD], azimuth: 0, elevation: -up, fov, distance: AHEAD };
};
export const STAR_VIEWS: Views = [[PHONE_UP, standing([0, 1.95, 9.6], 5, 52)], [TABLET_UP, standing([0.10, 1.95, 9.4], 5.5, 47)], [TABLET_SIDE, standing([0.15, 1.9, 9.4], 6, 43)], [PHONE_SIDE, standing([0.10, 1.9, 8.8], 5.2, 41)]];

export const STANDS: Vec3 = [-0.48, 0, 0.30];
/** The bed of the tree; on a wide screen it lies further from the star. */
const TREE_X: readonly (readonly [number, readonly number[]])[] = [[PHONE_UP, [1.96]], [TABLET_UP, [2.45]], [TABLET_SIDE, [4.05]], [PHONE_SIDE, [4.55]]];
export const TREE_AT = (shape: number): Vec3 => [valuesFor(TREE_X, shape)[0]!, 0, -1.75];

/** Middle of the ring in the picture, and its inner radius in halves of the height of the picture. */
export const RINGS: readonly (readonly [number, readonly [x: number, y: number, radius: number]])[] = [[PHONE_UP, [0, 0.112, 0.352]], [TABLET_UP, [0, 0.070, 0.372]], [TABLET_SIDE, [0.115, 0.345, 0.500]], [PHONE_SIDE, [0.055, 0.350, 0.520]]];
/** How far behind the middle of the scene it hangs. */
export const RING_DEPTH = 50;
export interface RingSpot { readonly at: Vec3; readonly radius: number; /** In the picture: from -1 to 1 across and up, and halves of its height. */ readonly x: number; readonly y: number; readonly r: number }
export function ringOn(shape: number): RingSpot {
  const [x, y, r] = valuesFor(RINGS, shape) as unknown as readonly [number, number, number], view = viewFor(STAR_VIEWS, shape * 1_000, 1_000), { at } = onScreen(view, shape, x, y, RING_DEPTH);
  return { at, x, y, r, radius: r * Math.tan(view.fov * Math.PI / 360) * (view.distance + RING_DEPTH) };
}

/** Until the start the choices must hide neither star nor keeper. On a wide screen they stand at the left, so we look further left; on an upright one above and below, so we see a little more. */
const ASIDE: readonly (readonly [number, readonly [turn: number, step: number, wider: number]])[] = [[PHONE_UP, [0, 0, 1.06]], [TABLET_UP, [0, 0, 1.16]], [TABLET_SIDE, [7.2, -0.75, 1]], [PHONE_SIDE, [4.2, -0.35, 1]]];
export const GLIDE_MS = 2_800;
export const choosingAt = ({ phase, elapsedMs, calm }: Pick<Moment, 'phase' | 'elapsedMs' | 'calm'>): number => phase === 'ready' ? 1 : calm ? 0 : 1 - smoothstep(0, GLIDE_MS, elapsedMs);
export const isTall = (shape: number): boolean => shape < 1;
/** `choosing`: 1 until the start, 0 soon after it. After zero we look up a little more. */
export function lookAt(from: View, shape: number, finaleMs: number, choosing = 0): View {
  const [turn, step, wider] = valuesFor(ASIDE, shape) as unknown as readonly [number, number, number], [x, y, z] = from.target;
  return { ...from, target: [x + step * choosing, y, z], azimuth: from.azimuth + turn * choosing, fov: from.fov * lerp(1, wider, choosing), distance: from.distance * lerp(1, 1.03, smoothstep(0, 9_000, finaleMs)) };
}
