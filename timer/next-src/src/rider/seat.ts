// The rider never leaves the saddle. In a leap the old mount and the new one are
// scaled until both saddles are at the same height at every moment; his seat glides
// from one to the other.
import { lerp, smoothstep } from '../core/ease.ts';
import { mix3 } from '../core/place.ts';
import { blendWay, scale3, turned, type Joint } from '../core/rig.ts';
import { carriedBy, jointsOf, upright, type Going } from './beasts.ts';
import { rearAt, turnAt } from './finale.ts';
import { formedAt, highAt, leapOf, type Flow } from './flow.ts';
import type { Life } from './life.ts';
import { MOUNTS, type Body, type Mount } from './mounts.ts';
import { mixPose, POSES, type Pose } from './poses.ts';
import { AHEAD } from './way.ts';

/** Height of the rider in metres. */
export const TALL = 1.85;
/** A leap goes so high: metres for a horse. */
const LEAP = 1.15;

export interface Mounted {
  readonly mount: number; readonly scale: number; /** 1 whole, 0 gone. */ readonly form: number;
  /** One list of joints per body, in the space of the mount at its own size. */
  readonly bodies: readonly { readonly body: Body; readonly joints: readonly Joint[] }[];
}
export interface Seat {
  readonly mounts: readonly Mounted[];
  /** Above the road, in metres. */
  readonly lift: number;
  /** 0 to 1, the middle of the leap is 1. */
  readonly high: number; readonly formed: number;
  /** His hips in the space of the road, without the lift, and how he is turned. */
  readonly saddle: Joint; readonly pose: Pose;
  /** How much room the mount needs. */
  readonly size: number;
}
const heightOf = (m: Mount): number => POSES[m.pose].hips[1] * TALL;

function going(life: Life, leap: number, body: Body, mount: number): Going {
  return { strideMs: life.strideMs + body.late * 500, gait: life.gait, seconds: life.seconds, leap, rear: mount === MOUNTS.length - 1 ? rearAt(life.finaleMs) : 0 };
}
function saddleOf(m: Mount, { bodies, scale }: Mounted): Joint {
  const { body, joints } = bodies[0]!, pose = POSES[m.pose], joint = carriedBy(body.move, joints, m.seat, scale3(pose.hips, TALL));
  return { at: scale3(joint.at, scale), way: upright(joint.way, pose.calm), scale: TALL };
}
export function seatAt(life: Life, flow: Flow): Seat {
  const leap = leapOf(flow), high = life.calm ? 0 : highAt(leap), formed = formedAt(leap), a = MOUNTS[leap.from]!, b = MOUNTS[leap.to]!, still = leap.from === leap.to;
  const height = heightOf(a) ** (1 - formed) * heightOf(b) ** formed;
  const mounted = (m: Mount, k: number, form: number): Mounted => ({ mount: k, scale: height / heightOf(m), form, bodies: m.bodies.map(body => ({ body, joints: jointsOf(body.move, going(life, high, body, k)) })) });
  const first = mounted(a, leap.from, still ? 1 : 1 - formed), size = (m: Mount): number => m.size;
  if (still) return { mounts: [first], lift: 0, high: 0, formed: 1, saddle: saddleOf(a, first), pose: poseAt(life, POSES[a.pose], leap.to), size: size(a) };
  const second = mounted(b, leap.to, formed), p = saddleOf(a, first), q = saddleOf(b, second), wide = size(a) ** (1 - formed) * size(b) ** formed;
  return {
    mounts: [first, second], lift: LEAP * high * wide ** 0.7, high, formed, size: wide, pose: poseAt(life, mixPose(POSES[a.pose], POSES[b.pose], formed), leap.to),
    saddle: { at: mix3(p.at, q.at, formed), way: blendWay(p.way, q.way, formed), scale: TALL },
  };
}
/** At the end the lance goes up, and before the last seconds he leans into the ride. */
function poseAt({ finaleMs }: Life, pose: Pose, mount: number): Pose {
  return mount === MOUNTS.length - 1 ? mixPose(pose, POSES.stars, smoothstep(0, 1, rearAt(finaleMs))) : pose;
}
/** Where the space of mount and rider lies in the world: on the road, in the direction of the ride, lifted by a leap. */
export const rootOf = ({ finaleMs }: Pick<Life, 'finaleMs'>, lift: number): Joint => ({ at: [0, lift, 0], way: turned(0, Math.atan2(AHEAD[0], AHEAD[2]) - (finaleMs > 0 ? turnAt(finaleMs) : 0)), scale: 1 });
/** The camera follows half of a leap. */
export const followed = (lift: number): number => lerp(0, lift, 0.45);
