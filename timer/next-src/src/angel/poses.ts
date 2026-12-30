// The poses of the mech. Drawn eleven high, front is +z, its left hand is at +x.
// A pose says where hands and feet are and where the swords point; elbows and
// knees follow (mech.ts).
import { lerp } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';

export interface Arm {
  readonly hand: Vec3; readonly elbow: Vec3;
  /** Where the sword points, and where its flat side looks. */
  readonly blade: Vec3; readonly flat: Vec3;
}
export interface Leg { readonly foot: Vec3; readonly knee: Vec3; readonly toe: Vec3 }
export interface Pose {
  /** Turn of the chest against the hips: nods forward, turns to its left, tilts. */
  readonly chest: Vec3;
  /** The same for the head. */
  readonly head: Vec3;
  readonly left: Arm; readonly right: Arm; readonly leftLeg: Leg; readonly rightLeg: Leg;
  /** How far the guards at the hips swing out. */
  readonly flare: number;
  /** How far the wings are spread: at the hips, the middle pair, the great pair. */
  readonly open: Vec3;
  /** 0: both swords are held as one, a tuning fork. 1: one in each hand. */
  readonly apart: number;
  /** Turns of the swords around the hands. */
  readonly whirl: number;
  /** Light in the eyes. */
  readonly eyes: number;
}

const FLAT: Vec3 = [0, 0, 1], UP: Vec3 = [0, 1, 0];
const arm = (hand: Vec3, elbow: Vec3, blade: Vec3, flat: Vec3 = FLAT): Arm => ({ hand, elbow, blade, flat });
const leg = (foot: Vec3, knee: Vec3, toe: Vec3): Leg => ({ foot, knee, toe });
const flip = ([x, y, z]: Vec3): Vec3 => [-x, y, z];
const otherArm = (a: Arm): Arm => ({ hand: flip(a.hand), elbow: flip(a.elbow), blade: flip(a.blade), flat: flip(a.flat) });
const otherLeg = (l: Leg): Leg => ({ foot: flip(l.foot), knee: flip(l.knee), toe: flip(l.toe) });
/** Both arms alike. */
const pair = (a: Arm): Pick<Pose, 'left' | 'right'> => ({ left: a, right: otherArm(a) });
/** As in a mirror. */
export const mirrored = (p: Pose): Pose => ({ ...p, chest: [p.chest[0], -p.chest[1], -p.chest[2]], head: [p.head[0], -p.head[1], -p.head[2]], left: otherArm(p.right), right: otherArm(p.left), leftLeg: otherLeg(p.rightLeg), rightLeg: otherLeg(p.leftLeg) });

// ── legs ────────────────────────────────────────────────────────────────────
const FLOATS = { leftLeg: leg([0.42, 1.55, -0.12], [0.25, 0, 1], [0.05, -1, 0.28]), rightLeg: leg([-0.40, 1.30, 0.02], [-0.25, 0, 1], [-0.05, -1, 0.28]) } as const;
/** On the ice, wide apart; the left foot in front. */
const STANCE = { leftLeg: leg([1.25, 1.45, 1.35], [0.45, 0, 1], [0.35, -0.05, 1]), rightLeg: leg([-1.55, 1.45, -1.05], [-0.70, 0, 0.8], [-0.75, -0.05, 0.7]) } as const;
const LUNGE = { leftLeg: leg([0.95, 2.05, 2.00], [0.35, 0.2, 1], [0.15, -0.05, 1]), rightLeg: leg([-1.35, 2.05, -2.45], [-0.45, -0.2, 0.9], [-0.35, -0.55, 0.8]) } as const;
/** In the air: one knee drawn up, the other leg trails. */
const LEAPS = { leftLeg: leg([0.75, 3.60, -0.45], [0.35, 0.55, 1], [0.05, -1, 0.05]), rightLeg: leg([-0.65, 1.35, -1.35], [-0.25, 0, 1], [-0.05, -1, -0.15]) } as const;
/** One knee nearly on the ice. */
const KNEELS = { leftLeg: leg([1.05, 3.10, 1.45], [0.40, 0.75, 1], [0.20, -0.05, 1]), rightLeg: leg([-1.10, 3.15, -2.30], [-0.35, -0.75, 0.6], [-0.15, -0.70, 0.45]) } as const;

// ── asleep, and in the song ─────────────────────────────────────────────────
const HOLD: Vec3 = [0, -1, 0];
export const SLEEP: Pose = {
  ...FLOATS, chest: [0, 0, 0], head: [0.44, 0, 0], left: arm([0.10, 6.86, 1.30], [1, -0.55, -0.35], HOLD), right: arm([-0.10, 7.18, 1.30], [-1, -0.55, -0.35], HOLD),
  flare: 0, open: [0, 0, 0], apart: 0, whirl: 0, eyes: 0,
};
/** The last pose, held until somebody presses a button: one sword up, one down, a knee drawn up, six wings. */
export const RISE: Pose = {
  chest: [0, 0, 0], head: [0.08, 0, 0], left: arm([2.75, 6.05, 0.95], [0.8, -0.7, -0.5], [0.50, -0.86, 0.22]), right: arm([-2.65, 7.35, 1.35], [-0.8, -0.7, -0.5], [-0.50, 0.84, 0.20]),
  leftLeg: leg([1.05, 3.05, -1.55], [0.55, 0.35, 1], [0.12, -1, -0.10]), rightLeg: leg([-0.62, 1.10, -0.45], [-0.30, 0.1, 1], [-0.08, -1, 0.25]), flare: 0.55, open: [1, 1, 1], apart: 1, whirl: 0, eyes: 1,
};

// ── the fight ───────────────────────────────────────────────────────────────
const FIGHTS = { flare: 0.35, open: [0.55, 0.55, 0.42] as Vec3, apart: 1, whirl: 0, eyes: 1, head: [0, 0, 0] as Vec3 } as const;
const pose = (p: Partial<Pose> & Pick<Pose, 'left' | 'right' | 'leftLeg' | 'rightLeg'>): Pose => ({ ...FIGHTS, chest: [0, 0, 0], ...p });

/** Both hands still at the hilt, but the wings are up and it looks at the cage. */
const defies = pose({ ...FLOATS, left: SLEEP.left, right: SLEEP.right, apart: 0, head: [-0.10, 0, 0], open: [0.50, 0.55, 0.40], flare: 0.2 });
/** The tuning fork parts: a sword to either side. */
const parts = pose({ ...STANCE, chest: [0.10, 0, 0], head: [-0.05, 0, 0], ...pair(arm([3.05, 6.35, 1.20], [0.9, -0.6, -0.5], [0.80, -0.38, 0.45])), open: [0.70, 0.70, 0.58], flare: 0.45 });

/** Flat across, from its right to its left. */
const flatRaised = pose({ ...STANCE, chest: [0.08, -0.85, 0], head: [0, 0.60, 0], right: arm([-3.05, 7.75, -1.15], [-0.7, 0.2, -0.7], [-0.55, 0.30, -0.78], UP), left: arm([0.95, 6.70, 1.95], [0.8, -0.6, 0.2], [0.75, -0.30, 0.55]) });
const flatPassing = pose({ ...LUNGE, chest: [0.16, -0.20, 0], head: [0, 0.15, 0], right: arm([-2.45, 7.35, 2.25], [-0.9, 0, -0.3], [-0.86, 0.06, 0.50], UP), left: arm([1.60, 6.60, 1.55], [0.9, -0.5, 0], [0.80, -0.35, 0.35]) });
const flatHit = pose({ ...LUNGE, chest: [0.20, 0.35, 0], head: [0, -0.20, 0], right: arm([-0.35, 7.15, 3.10], [-0.9, -0.1, 0.1], [-0.05, 0.00, 1], UP), left: arm([2.30, 6.30, 0.60], [0.9, -0.4, -0.3], [0.80, -0.45, -0.20]) });
const flatThrough = pose({ ...LUNGE, chest: [0.18, 0.95, 0], head: [0, -0.60, 0], right: arm([2.35, 6.75, 2.10], [-0.6, -0.4, 0.7], [0.94, -0.10, -0.15], UP), left: arm([2.60, 5.60, -0.90], [0.8, -0.2, -0.6], [0.45, -0.70, -0.55]) });

/** From low at its left up over the right shoulder. */
const riseRaised = pose({ ...LUNGE, chest: [0.24, 0.80, 0], head: [0, -0.45, 0], left: arm([2.55, 5.10, -0.95], [0.8, -0.1, -0.6], [0.40, -0.72, -0.56], [0.6, 0, 0.8]), right: arm([1.70, 6.40, 2.10], [-0.7, -0.5, 0.5], [0.80, -0.20, 0.10], UP) });
const risePassing = pose({ ...LUNGE, chest: [0.12, 0.35, 0], head: [-0.10, -0.15, 0], left: arm([2.60, 5.70, 2.05], [0.9, -0.3, -0.2], [0.55, -0.45, 0.70], [0.7, 0.2, -0.7]), right: arm([-0.40, 6.40, 2.30], [-0.8, -0.5, 0.3], [-0.30, -0.10, 0.90], UP) });
const riseHit = pose({ ...LUNGE, chest: [-0.02, -0.10, 0], head: [-0.15, 0.05, 0], left: arm([1.45, 7.90, 2.95], [0.9, -0.3, 0], [0.05, 0.25, 0.97], [1, 0, 0]), right: arm([-2.20, 6.20, 1.20], [-0.9, -0.4, -0.2], [-0.80, -0.30, 0.30], UP) });
const riseThrough = pose({ ...STANCE, chest: [-0.16, -0.60, 0], head: [-0.05, 0.40, 0], left: arm([-0.55, 10.10, 1.30], [0.9, 0.3, 0.3], [-0.66, 0.72, -0.20], [0, 0, 1]), right: arm([-3.00, 5.90, -0.50], [-0.8, -0.2, -0.6], [-0.75, -0.45, -0.45], UP) });

/** Both swords stretched out: it spins like a wheel. */
const wheel = pose({ ...LEAPS, chest: [0, 0, 0.10], ...pair(arm([4.35, 7.70, 0.35], [0, -1, -0.3], [0.96, -0.02, -0.28], UP)), open: [0.35, 0.40, 0.30], flare: 0.75 });
/** Down on its heels before the leap. */
const coils = pose({ ...KNEELS, chest: [0.45, 0, 0], head: [-0.45, 0, 0], ...pair(arm([2.65, 5.70, -1.35], [0.8, 0, -0.6], [0.45, -0.10, -0.88])), open: [0.10, 0.20, 0.18], flare: 0.55 });
/** Through the air with swords and wings behind it. */
const dash = pose({ leftLeg: leg([0.55, 1.35, -0.55], [0.20, 0, 1], [0.05, -1, -0.10]), rightLeg: leg([-0.60, 2.15, -1.15], [-0.25, 0.2, 1], [-0.05, -1, -0.20]), chest: [0.10, 0, 0], head: [-0.75, 0, 0], ...pair(arm([2.55, 5.45, -0.95], [0.8, 0, -0.6], [0.35, -0.86, -0.35])), open: [0.05, 0.12, 0.16], flare: 0.15 });
/** A dash that cuts: the right sword goes through, then the left. */
const dashRight = pose({ ...dash, chest: [0.10, 0.70, 0], head: [-0.55, -0.45, 0], right: arm([-0.10, 8.70, 2.70], [-0.8, 0.2, 0.4], [0.55, 0.62, 0.55], [0.5, -0.7, 0.4]), left: arm([2.80, 5.70, -1.00], [0.8, 0, -0.6], [0.45, -0.80, -0.40]), open: [0.15, 0.25, 0.26] });
const dashLeft = mirrored(dashRight);
/** High above: both swords crossed over its head, all wings open, and everything holds its breath. */
const aloft = pose({ ...LEAPS, chest: [-0.26, 0, 0], head: [0.34, 0, 0], left: arm([-0.42, 10.95, 0.75], [1, 0.2, 0.3], [-0.62, 0.77, -0.12]), right: arm([0.42, 10.95, 0.55], [-1, 0.2, 0.3], [0.62, 0.77, -0.12]), open: [1, 1, 1], flare: 0.75 });
const falls = pose({ ...aloft, chest: [0.22, 0, 0], head: [-0.30, 0, 0], open: [0.30, 0.35, 0.34], flare: 0.9 });
/** The cross is cut; low over the ice, swords wide apart, and it does not look back. */
const cross = pose({ ...KNEELS, chest: [0.42, 0, 0], head: [-0.40, 0, 0], ...pair(arm([3.30, 5.75, 0.90], [0.7, 0.4, -0.6], [0.86, -0.14, 0.42], [0, 1, 0.2])), open: [0.20, 0.30, 0.36], flare: 0.7 });
const rests = pose({ ...cross, chest: [0.36, 0, 0], head: [-0.16, 0, 0], ...pair(arm([3.55, 5.95, -0.15], [0.6, 0.3, -0.7], [0.90, -0.06, -0.38], [0, 1, 0.2])), open: [0.25, 0.35, 0.40] });
/** Rising again; the swords wheel around its hands. */
const wheels = pose({ ...RISE, chest: [-0.08, 0, 0], head: [-0.05, 0, 0], left: arm([2.95, 6.50, 1.20], [0.8, -0.7, -0.5], RISE.left.blade), right: arm([-2.95, 6.90, 1.40], [-0.8, -0.7, -0.5], RISE.right.blade), open: [0.40, 0.40, 0.34], flare: 0.3, whirl: 1 });
const hangs = pose({ ...wheels, whirl: 0 });
/** Drawn together for a moment, before all six wings snap open. */
const gathers = pose({ ...wheels, chest: [0.12, 0, 0], head: [0.24, 0, 0], open: [0.12, 0.15, 0.16], whirl: 2 });

export const POSES = { defies, parts, flatRaised, flatPassing, flatHit, flatThrough, riseRaised, risePassing, riseHit, riseThrough, wheel, coils, dash, dashRight, dashLeft, aloft, falls, cross, rests, hangs, wheels, gathers, rise: { ...RISE, whirl: 2 } } as const satisfies Readonly<Record<string, Pose>>;
export type PoseName = keyof typeof POSES;

const mixArm = (a: Arm, b: Arm, t: number): Arm => ({ hand: mix3(a.hand, b.hand, t), elbow: mix3(a.elbow, b.elbow, t), blade: mix3(a.blade, b.blade, t), flat: mix3(a.flat, b.flat, t) });
const mixLeg = (a: Leg, b: Leg, t: number): Leg => ({ foot: mix3(a.foot, b.foot, t), knee: mix3(a.knee, b.knee, t), toe: mix3(a.toe, b.toe, t) });
export const mixPose = (a: Pose, b: Pose, t: number): Pose => t === 0 ? a : t === 1 ? b : {
  chest: mix3(a.chest, b.chest, t), head: mix3(a.head, b.head, t), left: mixArm(a.left, b.left, t), right: mixArm(a.right, b.right, t), leftLeg: mixLeg(a.leftLeg, b.leftLeg, t), rightLeg: mixLeg(a.rightLeg, b.rightLeg, t),
  flare: lerp(a.flare, b.flare, t), open: mix3(a.open, b.open, t), apart: lerp(a.apart, b.apart, t), whirl: lerp(a.whirl, b.whirl, t), eyes: lerp(a.eyes, b.eyes, t),
};
