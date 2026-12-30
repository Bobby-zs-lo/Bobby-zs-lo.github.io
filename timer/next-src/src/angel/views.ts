// Where we stand on every screen, and how the camera flies with the fight.
import { lerp, smoothstep } from '../core/ease.ts';
import type { Vec3 } from '../core/place.ts';
import { valuesFor, viewFor, type View, type Views } from '../render/camera.ts';
import { SCREENS, viewOf } from '../render/shot.ts';
import type { Moment } from '../render/stage.ts';
import { CAGE_MS, camAt, RISES_MS } from './combo.ts';

const PHONE_UP = 390 / 844, TABLET_UP = 820 / 1180, TABLET_SIDE = 1180 / 820, PHONE_SIDE = 844 / 390, RAD = Math.PI / 180;
export const CLIP = [0.5, 420] as const;
/** Any width: only the shape counts. */
const AHEAD = 10, WIDE = 1_000;
/** From an eye over the lake behind the violinist, looking `up` by so many degrees. */
const standing = (eye: Vec3, up: number, fov: number): View => ({ target: [eye[0], eye[1] + Math.sin(up * RAD) * AHEAD, eye[2] - Math.cos(up * RAD) * AHEAD], azimuth: 0, elevation: -up, fov, distance: AHEAD });
/** Upright, the ring hangs in the middle under the ten lamps. On a wide screen we stand further left: then mech and violinist are at the right, and the clock has the left. */
export const ANGEL_VIEWS: Views = [[PHONE_UP, standing([0, 2.2, 8.5], 3.5, 50)], [TABLET_UP, standing([0, 2.2, 8.5], 4.5, 48.5)], [TABLET_SIDE, standing([-1.75, 2.1, 8.5], 2.3, 39.5)], [PHONE_SIDE, standing([-0.95, 2.1, 8.5], 2.3, 39.5)]];

/** The last pose with its spread wings and swords is wider and higher than the ring: we stand a little further back and look up. */
const POSE_VIEWS: Views = [[PHONE_UP, standing([0, 2.2, 10.8], 3.6, 54)], [TABLET_UP, standing([0, 2.2, 8.5], 4.5, 48.5)], [TABLET_SIDE, standing([-1.75, 2.1, 9.6], 5.6, 41)], [PHONE_SIDE, standing([-0.95, 2.1, 9.6], 5.6, 41)]];
/** The mech is large and stands whole in the picture: on a wide screen we see almost as much of it as upright, and look up instead of down. */
const FILM_SCREENS: typeof SCREENS = SCREENS.map(([shape], k) => [shape, ([[1, 0], [0.95, 0], [0.88, -0.10], [0.84, -0.12]] as const)[k]!]);

/** Until the start the choices must hide nothing: on a wide screen they stand at the left, on an upright one above and below. */
const ASIDE: readonly (readonly [number, readonly [turn: number, step: number, wider: number]])[] = [[PHONE_UP, [0, 0, 1.04]], [TABLET_UP, [0, 0, 1.12]], [TABLET_SIDE, [3.6, -0.3, 1]], [PHONE_SIDE, [1.6, -0.2, 1]]];
export const GLIDE_MS = 2_800;
export const choosingAt = ({ phase, elapsedMs, calm }: Pick<Moment, 'phase' | 'elapsedMs' | 'calm'>): number => phase === 'ready' ? 1 : calm ? 0 : 1 - smoothstep(0, GLIDE_MS, elapsedMs);

/** After the fight we see so much of the wide view at first, and all of it from this moment on. */
const NEARER = 0.93;
export const RESTS_MS = 8_500;
/** True while the film of the fight has the camera. The picture is cut to it when the ice shoots up, and cut back when the mech rises; the wide view then only draws back a little more, slowly. A fast flight there or back would make every edge in the picture flicker. */
export const filmAt = (finaleMs: number): boolean => finaleMs >= CAGE_MS && finaleMs < RISES_MS;
/** `choosing`: 1 until the start, 0 soon after it. */
export function lookAt(from: View, shape: number, finaleMs: number, choosing = 0): View {
  const [turn, step, wider] = valuesFor(ASIDE, shape) as unknown as readonly [number, number, number], [x, y, z] = from.target;
  const still: View = { ...from, target: [x + step * choosing, y, z], azimuth: from.azimuth + turn * choosing, fov: from.fov * lerp(1, wider, choosing) };
  if (finaleMs < CAGE_MS) return still;
  if (filmAt(finaleMs)) return viewOf(camAt(finaleMs), shape, FILM_SCREENS);
  const pose = viewFor(POSE_VIEWS, shape * WIDE, WIDE);
  return { ...pose, fov: pose.fov * lerp(NEARER, 1, smoothstep(RISES_MS - 1_500, RESTS_MS, finaleMs)) };
}
