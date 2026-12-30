// The tower crane, as a function of the time. Every eight seconds it takes a
// stone from the pile and sets it down where that stone belongs.
import { BUILT_AT, type CastlePlan, type Stone } from './plan.ts';
import { smoothstep } from './ground.ts';

export const CRANE = [3.1, -3.1] as const;
export const TOWER_TOP = 12.9;
export const ARM = 12;
/** Height of the rail that the trolley runs on. */
export const RAIL_Y = TOWER_TOP + 0.35;
export const CYCLE_MS = 8_000;
/** From the end of the rope to the middle of the stone below it. */
export const HOOK_TO_STONE = 0.62;

export interface CranePose {
  /** Direction of the arm: 0 points along +z, a quarter turn along +x. */
  readonly azimuth: number;
  readonly reach: number;
  readonly hookY: number;
  readonly loaded: boolean;
  /** Size of the balloons that carry it away, 0 to 1. */
  readonly balloons: number;
  readonly lift: number;
  readonly gone: boolean;
}
interface Spot { readonly azimuth: number; readonly reach: number; readonly y: number }

const PICK_UP = [2.9, 8.6] as const;
const WEST = -82 * Math.PI / 180, EAST = 30 * Math.PI / 180;
const NEAREST = 2.2;
const SEARCH = 60;            // stones to look through, earlier and later, for one within reach
const RISE_AFTER_MS = 1_000, RISE_FOR_MS = 3_600, RISE_BY = 18;

function spotAt(x: number, z: number, y: number): Spot {
  const dx = x - CRANE[0], dz = z - CRANE[1];
  return { azimuth: Math.atan2(dx, dz), reach: Math.hypot(dx, dz), y };
}

const canReach = ({ azimuth, reach }: Spot) => reach >= NEAREST && reach <= ARM - 0.2 && azimuth >= WEST && azimuth <= EAST;

export function createCrane(plan: CastlePlan) {
  const { stones, pile } = plan;

  const landing = (s: Stone) => spotAt(s.at[0], s.at[2], s.at[1] + 0.05 + HOOK_TO_STONE);

  /** The stone that lands around this moment and that the arm can reach. */
  function targetAt(progress: number): Spot {
    const middle = Math.max(0, stones.findIndex(s => s.birth >= Math.min(progress, BUILT_AT - 0.001)));
    for (let d = 0; d <= SEARCH; d++) {
      for (const i of [middle + d, middle - d]) {
        const spot = stones[i] && landing(stones[i]);
        if (spot && canReach(spot)) return spot;
      }
    }
    return spotAt(0, 4.5, 4.4);
  }

  const known = new Map<string, Spot>();
  function targetOf(cycle: number, durationMs: number): Spot {
    const id = `${durationMs}:${cycle}`;
    const found = known.get(id) ?? targetAt((cycle + 0.5) * CYCLE_MS / durationMs);
    if (known.size > 500) known.clear();
    known.set(id, found);
    return found;
  }

  function pileTop(progress: number): number {
    const left = pile.reduce((n, b) => n + (b.gone > progress ? 1 : 0), 0);
    return 0.4 + left / pile.length * 2;
  }

  return function craneAt(elapsedMs: number, durationMs: number, finaleMs: number): CranePose {
    const builtMs = durationMs * BUILT_AT;
    const working = Math.min(elapsedMs, builtMs);
    const cycle = Math.floor(working / CYCLE_MS);
    const t = working / CYCLE_MS - cycle;
    const target = targetOf(cycle, durationMs);
    const pick = spotAt(PICK_UP[0], PICK_UP[1], pileTop((cycle * CYCLE_MS) / durationMs) + HOOK_TO_STONE);
    const next = pileTop(((cycle + 1) * CYCLE_MS) / durationMs) + HOOK_TO_STONE;
    const travel = Math.min(TOWER_TOP - 0.7, Math.max(6.4, target.y + 2.4));

    const over = t < 0.5 ? smoothstep(0.08, 0.4, t) : 1 - smoothstep(0.58, 0.9, t);      // 0 above the pile, 1 above the castle
    const low = t < 0.5 ? smoothstep(0.34, 0.5, t) : 1 - smoothstep(0.5, 0.62, t);        // lowered over the castle
    const down = t < 0.5 ? 1 - smoothstep(0, 0.2, t) : smoothstep(0.8, 1, t);           // lowered over the pile
    const pickY = t < 0.5 ? pick.y : next;

    const since = Math.max(0, elapsedMs - builtMs) + finaleMs;
    const reeled = smoothstep(0, RISE_AFTER_MS, since);
    const hookY = travel + (target.y - travel) * low + (pickY - travel) * down;
    const rise = Math.max(0, since - RISE_AFTER_MS) / RISE_FOR_MS;
    return {
      azimuth: pick.azimuth + (target.azimuth - pick.azimuth) * over,
      reach: pick.reach + (target.reach - pick.reach) * over,
      hookY: hookY + (TOWER_TOP - 1 - hookY) * reeled,
      loaded: since === 0 && t < 0.5,
      balloons: smoothstep(0, 700, since),
      lift: Math.min(1, rise) ** 2 * RISE_BY,
      gone: rise >= 1,
    };
  };
}
export type CraneAt = ReturnType<typeof createCrane>;
