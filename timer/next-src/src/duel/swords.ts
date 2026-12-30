// The swords of light: one more with every chapter. They hang in a fan behind the
// fighter and follow a little late. In the last ten seconds one of them flies
// every second, so that those that are left are the seconds that are left.
import { smoothstep } from '../core/ease.ts';
import { mix3, type Vec3 } from '../core/place.ts';
import type { Body } from './fighter.ts';
import type { MarkOf, Shot } from './film.ts';
import { basis, blendWay, cross3, plus, scale3, sub3, unit3, type Joint, type Way } from '../core/rig.ts';
import { SWORDS, swordCome, type Fight } from './story.ts';

/** `power` 0 is not there. */
export interface SwordNow extends Joint { readonly power: number }
const SIZE = 0.80, LATE_MS = 60, LATER_MS = 6, RETURN_MS = 700, GONE: SwordNow = { at: [0, -900, 0], way: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], scale: 0, power: 0 };

/** Its place in the fan, when `count` swords are there. */
function inFan(k: number, count: number, body: Body, seconds: number): Joint {
  const { at, yaw, scale } = body, open = Math.min(1.75, 0.28 * Math.max(1, count - 1)), a = count < 2 ? 0.5 : -open + 2 * open * k / (count - 1), side: Vec3 = [Math.cos(yaw), 0, -Math.sin(yaw)], back: Vec3 = [-Math.sin(yaw), 0, -Math.cos(yaw)];
  const middle = plus(plus(at, [0, 1, 0], (0.70 + 0.012 * Math.sin(seconds * 1.6 + k)) * scale), back, 0.34 * scale), out = plus(scale3(side, Math.sin(a)), [0, 1, 0], Math.cos(a));
  return { at: plus(middle, out, (0.30 + 0.02 * Math.sin(seconds * 2.1 + k * 1.3)) * scale), way: basis(out, cross3(out, back)), scale: SIZE * scale };
}
/** `heroAgo` says where the fighter was, `spot` where a place of the giant is now. */
export function swordsNow(shot: Shot, ms: number, fight: Fight, seconds: number, heroAgo: (agoMs: number) => Body, spot: (at: MarkOf<'spear'>['to']) => Vec3): readonly SwordNow[] {
  const come = Array.from({ length: SWORDS }, (_, k) => swordCome(k, fight)), count = come.filter(c => c > 0).length, spears = shot.marks.filter(m => m.kind === 'spear'), stays = shot.name === 'last breath';
  return come.map((there, k): SwordNow => {
    if (there <= 0 || shot.name === 'finale') return GONE;
    const home = inFan(k, count, heroAgo(LATE_MS + LATER_MS * k), seconds), spear = spears.findLast(s => s.sword === k && s.ms <= ms) ?? null;
    if (!spear) return { ...home, scale: home.scale * (0.4 + 0.6 * there), power: there };
    const t = (ms - spear.ms) / spear.takes, to = spot(spear.to), way = unit3(sub3(to, home.at));
    if (t >= 1) { const again = stays ? 0 : smoothstep(0, RETURN_MS, ms - spear.ms - spear.takes - 200); return again <= 0 ? GONE : { ...home, scale: home.scale * again, power: again }; }
    const turned: Way = blendWay(home.way, basis(way, home.way[2]), smoothstep(0, 0.30, t)), go = Math.max(0, (t - 0.22) / 0.78) ** 2.2, from = plus(home.at, way, -0.5 * home.scale * smoothstep(0, 0.25, t) * (1 - go));
    return { at: mix3(from, plus(to, way, -0.8 * home.scale * 2), go), way: turned, scale: home.scale * (1 + 1.6 * go), power: 1 };
  });
}
