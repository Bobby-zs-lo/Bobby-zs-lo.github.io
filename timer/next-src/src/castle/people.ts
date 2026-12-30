// Who stands where, and what they do. Calculated from the time like everything else.
import { groundY } from './ground.ts';
import type { Cloth } from './palette.ts';
import { BUILT_AT, type CastlePlan, type Vec3 } from './plan.ts';
import type { Role } from './poses.ts';

export type Phase = 'ready' | 'working' | 'paused' | 'finale';
export interface CrewState {
  readonly phase: Phase;
  readonly progress: number;
  readonly elapsedMs: number;
  readonly durationMs: number;
  readonly ambientMs: number;
  readonly finaleMs: number;
  /** Reduced motion: no walking and no jumping. */
  readonly calm: boolean;
}
export interface Member {
  readonly cloth: Cloth;
  readonly role: Role;
  readonly at: Vec3;
  /** Direction the badger faces: 0 is +z. */
  readonly turn: number;
  /** Distance walked, in world units. */
  readonly walked: number;
  readonly jumping: boolean;
}
type Station = readonly [role: Role, x: number, z: number, turn: number];
interface Spot { readonly role: Role; readonly at: Vec3; readonly turn: number; readonly walked: number }

const KEEP = -0.7;
const CREW: readonly Cloth[] = ['coral', 'plum', 'teal', 'moss', 'sun', 'coral', 'teal', 'plum', 'sun', 'moss'];
const WORKERS = 8, CARRIERS: readonly number[] = [2, 3], FIRST_ON_THE_WALL = 4;

const READY: readonly Station[] = [
  ['wave', 1.2, 10.35, 0.5], ['plan', -1.75, 9.35, 0.6], ['wave', 0.25, 9.1, 0.45], ['rest', -0.35, 7.2, 0.4],
  ['wave', 1.7, 2.3, 0.5], ['rest', -1.4, 1.3, 0.5], ['wave', 3.1, 0.3, 0.55], ['rest', -2.9, 3, 0.4],
];
const YARD: readonly Station[] = [['hammer', 1.25, 10.35, 0.9], ['plan', -1.75, 9.35, 0.75]];
const FRONT: readonly Station[] = [['lay', 2.65, 4.5, 0.3], ['lay', -2.7, 4.5, 0.1], ['hammer', 4.5, 0.8, 1.2], ['lay', 4.5, -2.2, 1.3]];
const KEEP_WORK: readonly Station[] = [['lay', KEEP + 1, KEEP + 1.75, 0.2], ['hammer', KEEP + 1.75, KEEP - 0.2, 1.2], ['wave', -0.4, 4.8, 0.3], ['lay', 2.65, 4.5, -1.5]];
/** Four builders on the walls, for each of the ten chapters. */
const ON_THE_WALLS: readonly (readonly Station[])[] = [
  [['lay', 2.6, 3.55, 0.2], ['lay', -2.6, 3.55, 0.1], ['hammer', 3.55, 0.7, 1.3], ['lay', 3.55, -2.2, 1.4]],
  FRONT, FRONT,
  [['lay', 2.7, 4.5, -0.4], ['lay', -2.7, 4.5, 0.7], ['hammer', 0, 4.6, 0.2], ['lay', 4.5, -0.6, 1.2]],
  [['lay', 4.5, 5.5, 0.4], ['lay', -4.5, 5.5, 0.2], ['hammer', 5.5, -4.5, 1.2], ['lay', 5.5, 4.5, 1.1]],
  [['lay', 2.65, 4.5, 0.3], ['lay', -2.7, 4.5, 0.1], ['wave', -0.4, 4.8, 0.3], ['hammer', 4.5, 0.8, 1.2]],
  KEEP_WORK, KEEP_WORK,
  [['wave', 0, 4.8, 0.3], ['hammer', 2.65, 4.5, -1.5], ['hammer', -2.7, 4.5, 0.3], ['lay', 4.5, 0.8, 0]],
  [['lay', 0, 4.8, 0.3], ['wave', 2.65, 4.5, 0.4], ['lay', -2.7, 4.5, 0.3], ['wave', 4.5, 0.8, 0.8]],
];
const PARTY: readonly Station[] = [
  ['cheer', 1.75, 9.5, 0.5], ['cheer', -1.75, 9.35, 0.55], ['cheer', 0.1, 9.3, 0.4], ['wave', 3.3, 9.3, 0.55],
  ['wave', -2.5, 4.5, 0.3], ['cheer', 0, 4.8, 0.4], ['cheer', 2.5, 4.5, 0.4], ['cheer', 4.5, 1.2, 0.9],
  ['cheer', 4.9, 8.9, 0.6], ['cheer', 4.5, -1.4, 0.9],
];
const FROM_THE_GATE: Vec3 = [0, 0, 5.6];

// ── carriers ────────────────────────────────────────────────────────────────
const PATH_IN: readonly (readonly [number, number])[] = [[1.55, 9.05], [0.4, 8.75], [0.42, 5.85]];
const PATH_BACK: readonly (readonly [number, number])[] = [[0.42, 5.85], [-0.42, 6.1], [-0.42, 8.9], [0.7, 9.75], [1.55, 9.05]];
const WALK_SPEED = 1.15 / 1000;        // world units per millisecond
const HURRY = 1.45;                    // faster once the roofs go on
const HURRY_FROM_CHAPTER = 8;
const PICK_MS = 800, DROP_MS = 700;
const BADGER_SCALE = 1.25;

function lengthOf(path: readonly (readonly [number, number])[]): number {
  return path.slice(1).reduce((sum, [x, z], i) => sum + Math.hypot(x - path[i]![0], z - path[i]![1]), 0);
}

function alongPath(path: readonly (readonly [number, number])[], distance: number): readonly [number, number] {
  let left = Math.max(0, distance);
  for (let i = 1; i < path.length; i++) {
    const [x0, z0] = path[i - 1]!, [x1, z1] = path[i]!;
    const part = Math.hypot(x1 - x0, z1 - z0);
    if (left <= part) return [x0 + (x1 - x0) * left / part, z0 + (z1 - z0) * left / part];
    left -= part;
  }
  return path[path.length - 1]!;
}

const IN_LENGTH = lengthOf(PATH_IN), BACK_LENGTH = lengthOf(PATH_BACK);
const IN_MS = IN_LENGTH / WALK_SPEED, BACK_MS = BACK_LENGTH / WALK_SPEED;
const ROUND_MS = PICK_MS + IN_MS + DROP_MS + BACK_MS;
const LOOK_AHEAD = 0.3;

/** Height of the ground, or of the bridge where it crosses the moat. */
function floorY(x: number, z: number): number {
  const onBridge = Math.abs(x) < 1.05 && z > 5.15 && z < 8.6;
  return onBridge ? 0.07 + 0.1 * Math.sin((z - 5.2) / 3.3 * Math.PI) : Math.max(groundY(x, z), 0);
}

function heading(path: readonly (readonly [number, number])[], distance: number, length: number): number {
  const a = alongPath(path, Math.min(distance, length - LOOK_AHEAD * 2) - LOOK_AHEAD), b = alongPath(path, Math.max(distance, LOOK_AHEAD) + LOOK_AHEAD);
  return Math.atan2(b[0] - a[0], b[1] - a[1]);
}

function carrierAt(workMs: number, round: number): Spot {
  const t = ((workMs + round * ROUND_MS) % ROUND_MS + ROUND_MS) % ROUND_MS;
  const spot = (role: Role, path: typeof PATH_IN, distance: number, length: number): Spot => {
    const [x, z] = alongPath(path, distance);
    return { role, at: [x, floorY(x, z), z], turn: heading(path, distance, length), walked: distance };
  };
  if (t < PICK_MS) return spot('carry', PATH_IN, 0, IN_LENGTH);
  if (t < PICK_MS + IN_MS) return spot('carry', PATH_IN, (t - PICK_MS) * WALK_SPEED, IN_LENGTH);
  if (t < PICK_MS + IN_MS + DROP_MS) return spot('walk', PATH_BACK, 0, BACK_LENGTH);
  return spot('walk', PATH_BACK, (t - PICK_MS - IN_MS - DROP_MS) * WALK_SPEED, BACK_LENGTH);
}

// ── standing on the castle ─────────────────────────────────────────────────
const FEET = 0.4;                      // half the width of the place a badger needs
const CLIMB_MS = 240;
interface Rise { readonly birth: number; readonly y: number }

/** Every moment at which a new stone lifts whoever stands at this place. */
function risesAt(plan: CastlePlan, x: number, z: number): readonly Rise[] {
  const rises: Rise[] = [];
  let top = Math.max(groundY(x, z), 0);
  for (const s of plan.stones) {
    const under = s.kind === 'stone' && Math.abs(s.at[0] - x) < FEET && Math.abs(s.at[2] - z) < FEET;
    const y = s.at[1] + s.size[1] / 2;
    if (!under || y <= top) continue;
    top = y;
    rises.push({ birth: s.birth, y });
  }
  return rises;
}

const JUMP_MS = 1_100;
const smooth = (t: number) => { const c = Math.min(1, Math.max(0, t)); return c * c * (3 - 2 * c); };

function jump(from: Vec3, to: Vec3, t: number): Vec3 {
  const s = smooth(t);
  const far = Math.hypot(to[0] - from[0], to[2] - from[2]);
  const high = 0.7 + far * 0.14 + Math.abs(to[1] - from[1]) * 0.12;
  return [from[0] + (to[0] - from[0]) * s, from[1] + (to[1] - from[1]) * s + 4 * high * s * (1 - s), from[2] + (to[2] - from[2]) * s];
}

const near = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.05;

export function createCrew(plan: CastlePlan) {
  const starts = plan.chapters.map(c => c.start);
  const known = new Map<string, readonly Rise[]>();
  const rises = (x: number, z: number) => {
    const id = `${x},${z}`;
    const found = known.get(id) ?? risesAt(plan, x, z);
    known.set(id, found);
    return found;
  };

  /** Height at a place, climbing gently onto each new stone. */
  function heightAt(x: number, z: number, elapsedMs: number, durationMs: number): number {
    const list = rises(x, z);
    const k = list.findLastIndex(r => r.birth * durationMs <= elapsedMs);
    const before = list[k - 1]?.y ?? Math.max(groundY(x, z), 0);
    const now = list[k];
    return now ? before + (now.y - before) * smooth((elapsedMs - now.birth * durationMs) / CLIMB_MS) : before;
  }

  const stand = ([role, x, z, turn]: Station, elapsedMs: number, durationMs: number): Spot =>
    ({ role, at: [x, heightAt(x, z, elapsedMs, durationMs), z], turn, walked: 0 });

  /** The carriers' own clock: it runs faster near the end. */
  function carryClock(elapsedMs: number, durationMs: number): number {
    const from = (starts[HURRY_FROM_CHAPTER] ?? 1) * durationMs;
    return elapsedMs + Math.max(0, elapsedMs - from) * (HURRY - 1);
  }

  function workSpot(i: number, chapter: number, elapsedMs: number, durationMs: number): Spot {
    if (CARRIERS.includes(i)) return carrierAt(carryClock(elapsedMs, durationMs), i === CARRIERS[0] ? 0.3 : 0.8);
    const station = i < FIRST_ON_THE_WALL ? YARD[i] : ON_THE_WALLS[chapter]?.[i - FIRST_ON_THE_WALL];
    return stand(station ?? YARD[0]!, elapsedMs, durationMs);
  }

  function memberAt(i: number, state: CrewState): Member {
    const { elapsedMs, durationMs, calm, phase } = state;
    const cloth = CREW[i]!;
    const settled = (s: Spot): Member => ({ cloth, ...s, jumping: false });
    if (phase === 'ready') return settled(stand(READY[i]!, 0, durationMs));

    const builtMs = BUILT_AT * durationMs;
    const chapter = Math.max(0, starts.findLastIndex(s => s <= Math.min(state.progress, BUILT_AT)));
    const startMs = (starts[chapter] ?? 0) * durationMs;
    const done = elapsedMs >= builtMs;
    const sinceMs = done ? elapsedMs - builtMs + state.finaleMs : elapsedMs - startMs;

    let to = done ? stand(PARTY[i]!, elapsedMs, durationMs) : workSpot(i, chapter, elapsedMs, durationMs);
    if (done && phase !== 'finale') to = { ...to, role: to.role === 'cheer' ? 'wave' : 'rest' };
    if (phase === 'paused') to = { ...to, role: to.role === 'carry' || to.role === 'walk' ? to.role : 'rest' };
    if (calm && CARRIERS.includes(i) && !done) to = { ...carrierAt(0, i === CARRIERS[0] ? 0.3 : 0.8), role: 'rest' };
    const keepsWalking = CARRIERS.includes(i) && !done && chapter > 0;
    if (calm || keepsWalking || sinceMs >= JUMP_MS) return settled(to);

    const from = done
      ? i < WORKERS ? workSpot(i, starts.length - 1, builtMs, durationMs).at : FROM_THE_GATE
      : chapter === 0 ? stand(READY[i]!, 0, durationMs).at : workSpot(i, chapter - 1, startMs, durationMs).at;
    if (near(from, to.at)) return settled(to);
    return { cloth, role: 'cheer', at: jump(from, to.at, sinceMs / JUMP_MS), turn: to.turn, walked: 0, jumping: true };
  }

  return function crewAt(state: CrewState): Member[] {
    const party = state.phase !== 'ready' && state.elapsedMs >= BUILT_AT * state.durationMs;
    return Array.from({ length: party ? CREW.length : WORKERS }, (_, i) => memberAt(i, state));
  };
}
export type CrewAt = ReturnType<typeof createCrew>;
export { BADGER_SCALE };
