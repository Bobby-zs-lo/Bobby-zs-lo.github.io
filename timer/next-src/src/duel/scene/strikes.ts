// Turns what a shot says about its blows into light, sparks and flying stone.
// Nothing is remembered: every spark follows from the time since its blow.
import { Group } from 'three';
import { clamp01, smoothstep } from '../../core/ease.ts';
import { mix3, type Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { hex, mix as mixColor, type Rgb } from '../../render/color.ts';
import { createGlow, createStreaks } from '../../render/glow.ts';
import type { Hit, Mark, MarkOf, Shot } from '../film.ts';
import { hueOf } from '../light.ts';
import { cross3, dot3, long3, plus, scale3, sub3, unit3, type Way } from '../../core/rig.ts';
import type { WardenPlace, WardenPlaces } from '../warden.ts';
import { createBeams } from './blaze.ts';
import { createDecals } from '../../render/decals.ts';
import { drawLightning } from './lightning.ts';
import type { Shared } from './materials.ts';
import type { Stones } from './stones.ts';

const HOT: Rgb = hex('#ffb04a'), PALE: Rgb = hex('#fff0c0'), EMBER: Rgb = hex('#ff7a2a'), WHITE: Rgb = hex('#fff6dc'), GOLD: Rgb = hex('#ffdf94');
const HIT_MS = 620, CUT_MS = 560, RING_MS = 650, SLAM_MS = 1_100, BOLT_MS = 380, SPLINTER_MS = 1_500;
/** A burst is never larger than this share of its distance, so that it does not fill the picture when it is near. */
const MOST = 0.20;
const FEWER = 0.9;
/** The light of cuts and rings: weaker, the more of the picture they fill. */
const calmer = (size: number, far: number): number => 1 - 0.62 * smoothstep(0.30, 0.95, size / far);

export interface Seen { readonly shot: Shot; readonly ms: number; readonly places: WardenPlaces; /** The camera: its directions right, up and back, and its place. */ readonly eye: Way; readonly from: Vec3; readonly tip: Vec3; readonly dust: Rgb; /** How fast all rushes past, 0 to 1: then fewer sparks fly, because many small lights that cross the picture flicker. */ readonly rush: number }
const flat = (d: Vec3): Vec3 => unit3(cross3(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [0, 0, 1]));

export function createStrikes(shared: Shared, stones: Stones) {
  const group = new Group(), decals = createDecals(150), streaks = createStreaks(900), puffs = createGlow(90, 'puff'), beams = createBeams(shared);
  group.add(decals.mesh, streaks.mesh, puffs.mesh, beams.mesh);
  const spotOf = (places: WardenPlaces, at: Vec3 | WardenPlace): Vec3 => typeof at === 'string' ? places[at] : at;
  /** The camera's right and up, turned by `roll`. */
  const turned = ([right, up]: Way, roll: number, size: number): readonly [Vec3, Vec3] => { const c = Math.cos(roll) * size, s = Math.sin(roll) * size; return [plus(scale3(right, c), up, s), plus(scale3(up, c), right, -s)]; };

  function sparks(at: Vec3, way: Vec3, count: number, far: number, t: number, seed: number, tones: readonly [Rgb, Rgb]): void {
    for (let i = 0; i < count; i++) {
      const r = (k: number): number => randomAt(seed, i * 6 + k), d = unit3(plus([r(0) * 2 - 1, r(1) * 2 - 1, r(2) * 2 - 1], way, 0.45)), life = 0.45 + 0.55 * r(3);
      if (t >= life || t < 0.015) continue;
      const go = (u: number): Vec3 => plus(plus(at, d, far * (0.15 + 0.85 * r(4)) * (1 - (1 - u) ** 2.6)), [0, -1, 0], far * 0.45 * u * u), u = t / life;
      const wide = far * (0.0025 + 0.004 * r(5)), tone = mixColor(WHITE, r(5) > 0.4 ? tones[0] : tones[1], smoothstep(0, 0.5, u)), tail = Math.max(0, u - 0.16), neck = go(u - (u - tail) * 0.25);
      streaks.add(go(tail), wide * 0.15, neck, wide, tone, (1 - u) ** 0.7); streaks.add(neck, wide, go(u), wide * 0.2, tone, (1 - u) ** 0.7);
    }
  }
  function splinters(at: Vec3, way: Vec3, count: number, far: number, size: number, ms: number, seed: number, hot: number): void {
    const t = ms / 1_000;
    for (let i = 0; i < count; i++) {
      const r = (k: number): number => randomAt(seed, i * 7 + k), d = unit3(plus([r(0) * 2 - 1, r(1) * 2 - 1, r(2) * 2 - 1], way, 0.7)), p = plus(plus(at, d, far * (0.4 + r(3)) * (1 - Math.exp(-2.4 * t))), [0, 1, 0], far * 0.9 * r(4) * t - 11 * t * t);
      stones.add(p, size * (0.35 + 0.9 * r(5)) * (1 - smoothstep(0.7, 1, ms / SPLINTER_MS)), r(6) * 6 + t * 5 * (r(0) - 0.5), r(2) * 6 + t * 7 * (r(1) - 0.5), hot * (1 - t * 0.5));
    }
  }
  function hit({ ms, on, force, hurts, size }: Hit, k: number, { ms: now, places, eye, from, rush }: Seen): void {
    const since = now - ms, great = typeof on === 'string', at = spotOf(places, on), r = Math.min(size ?? (great ? 4.6 : 1.5) * force, MOST * long3(sub3(at, from))), t = since / HIT_MS, seed = Math.round(ms) + k * 31;
    if (since < 0 || since > SPLINTER_MS) return;
    if (t < 1) {
      const [x, y] = turned(eye, 0.4 * k, r * (0.75 + 0.85 * (1 - (1 - t) ** 3))), power = (1 - t) ** 1.8;
      decals.add({ ink: 'star', at, x, y, color: hurts ? HOT : PALE, power: power * 0.95, age: t, seed: seed % 17, pull: great ? 0.10 : 0.03 });
      const [sx, sy] = turned(eye, 1.3 + k, r * (0.45 + 0.4 * (1 - (1 - t) ** 3))); decals.add({ ink: 'star', at, x: sx, y: sy, color: PALE, power: power * 0.7, age: t, seed: (seed + 5) % 17, pull: great ? 0.10 : 0.03 });
      const [hx, hy] = turned(eye, 0, r * 1.5); decals.add({ ink: 'halo', at, x: hx, y: hy, color: EMBER, power: power * 0.34, age: t, pull: 0.12 });
      sparks(plus(at, eye[2], great ? 1.5 : 0.2), eye[2], Math.round((great ? 44 : 38) * (1 - FEWER * rush)), r * 2.3, t, seed, [EMBER, PALE]);
    }
    if (great && hurts) splinters(plus(at, eye[2], 1.5), eye[2], Math.round(7 * force), 9 * force, 0.55 + 0.25 * force, since, seed, 0.7);
  }
  function wave(m: MarkOf<'wave'>, { ms, places, eye }: Seen): void {
    const t = (ms - m.ms) / m.takes, to = spotOf(places, m.to);
    if (t < 0 || t > 1) return;
    const dir = unit3(sub3(to, m.from)), at = mix3(m.from, to, t ** 1.25), [, up] = turned(eye, m.roll, 1), perp = unit3(plus(up, dir, -dot3(up, dir)), flat(dir)), front = unit3(plus(scale3(dir, 0.45), perp, 0.9)), side = unit3(cross3(front, dir), flat(dir)), size = m.size * (0.55 + 0.8 * t);
    decals.add({ ink: 'crescent', at, x: scale3(side, size), y: scale3(front, size), color: hueOf(m.hue), power: smoothstep(0, 0.12, t) * 1.1, age: 0.24, seed: m.ms % 13 });
    decals.add({ ink: 'crescent', at: plus(at, dir, -size * 0.35), x: scale3(side, size * 0.82), y: scale3(front, size * 0.82), color: hueOf(m.hue), power: smoothstep(0.1, 0.3, t) * 0.4, age: 0.3, seed: m.ms % 7 });
  }
  function cut(m: MarkOf<'cut'>, { ms, places, eye, from }: Seen): void {
    const t = (ms - m.ms) / (m.lasts ?? CUT_MS);
    if (t < 0 || t > 1) return;
    const at = spotOf(places, m.at), [x, y] = turned(eye, m.roll, m.size * (0.92 + 0.14 * t)), power = (1 - smoothstep(0.35, 1, t)) * calmer(m.size, long3(sub3(at, from)));
    decals.add(m.line ? { ink: 'slash', at, x, y: scale3(y, 0.085), color: hueOf(m.hue), power, age: t, pull: 0.12 } : { ink: 'crescent', at: plus(at, y, -0.45), x, y, color: hueOf(m.hue), power, age: t, seed: m.ms % 11, pull: 0.08 });
  }
  function ring(m: MarkOf<'ring'>, { ms, places, from }: Seen): void {
    const t = (ms - m.ms) / RING_MS;
    if (t < 0 || t > 1) return;
    const at = spotOf(places, m.at), n = unit3(m.up), x = flat(n), y = cross3(n, x), size = m.size * (0.18 + 0.82 * (1 - (1 - t) ** 2.6));
    decals.add({ ink: 'ring', at, x: scale3(x, size), y: scale3(y, size), color: m.hue === undefined ? GOLD : hueOf(m.hue), power: 0.8 * (1 - t) ** 1.4 * calmer(m.size, long3(sub3(at, from))), age: t, seed: m.ms % 9, pull: 0.02 });
  }
  const bolt = (m: MarkOf<'bolt'>, { ms, from: eye }: Seen): void => drawLightning(streaks, { from: m.from, to: m.to, hue: hueOf(m.hue), age: (ms - m.ms) / (m.lasts ?? BOLT_MS), seed: m.ms, eye });
  function slam({ ms: from, at, size }: MarkOf<'slam'>, { ms, dust }: Seen): void {
    const since = ms - from, t = since / SLAM_MS;
    if (since < 0 || since > SPLINTER_MS) return;
    splinters(plus(at, [0, 1, 0], 0.4), [0, 1.2, 0], 26, size * 1.5, 0.22 + size * 0.05, since, Math.round(from), 0);
    if (t > 1) return;
    const grown = size * (0.25 + 0.95 * (1 - (1 - t) ** 3)), low = plus(at, [0, 1, 0], 0.12);
    decals.add({ ink: 'ring', at: low, x: [grown, 0, 0], y: [0, 0, -grown], color: HOT, power: (1 - t) ** 2, age: t, seed: 4 });
    decals.add({ ink: 'halo', at: low, x: [size * 0.9, 0, 0], y: [0, 0, -size * 0.9], color: EMBER, power: (1 - t) ** 2.4, age: t });
    for (let i = 0; i < 20; i++) { const a = i * 0.93 + from, r = randomAt(Math.round(from), i), far = grown * (0.65 + 0.4 * r); puffs.add(at[0] + Math.sin(a) * far, at[1] + 0.3 + (1.2 + 1.6 * r) * t * size * 0.16, at[2] + Math.cos(a) * far, size * (0.10 + 0.20 * t) * (0.7 + 0.6 * r), dust, 0.34 * (1 - t) ** 1.3); }
  }
  function fire(m: MarkOf<'fire'>, { ms, places, eye, tip }: Seen): void {
    if (ms < m.ms || ms > m.until) return;
    const power = smoothstep(m.ms, m.ms + 160, ms) * (1 - smoothstep(m.until - 220, m.until, ms)), from = places.mouth, reach = smoothstep(m.ms, m.ms + 330, ms), split = ms >= m.splitFrom, to = split ? tip : mix3(from, m.to, reach), way = unit3(sub3(to, from)), side = flat(way);
    beams.add(from, 1.4, to, split ? 1.9 : 2.8, power, split ? 0.02 : 0.10);
    if (split) for (const s of [1, -1]) for (const [out, up] of [[0.62, 0.25], [0.95, -0.10]] as const) beams.add(plus(tip, way, -0.6), 1.3, plus(plus(plus(tip, way, 13), side, s * out * 13), [0, 1, 0], up * 13), 3.2, power * 0.95, 0.75);
    const [x, y] = turned(eye, 0, 5); decals.add({ ink: 'halo', at: from, x, y, color: EMBER, power, age: 0, pull: 0.05 });
    if (split) { const [sx, sy] = turned(eye, ms * 0.0004, 2.2); decals.add({ ink: 'star', at: tip, x: sx, y: sy, color: PALE, power: power * 0.8, age: 0.2, seed: 3, pull: 0.04 }); sparks(tip, eye[2], 10, 4, (ms % 420) / 420, 91, [EMBER, PALE]); }
  }
  function stone(m: MarkOf<'stone'>, k: number, { ms, eye }: Seen): void {
    const t = clamp01((ms - m.ms) / (m.lands - m.ms)), was = (u: number): Vec3 => plus(mix3(m.from, m.to, u), [0, 1, 0], 14 * u * (1 - u));
    if (ms < m.ms || ms > m.cutAt + 1_300) return;
    if (ms < m.cutAt) {
      const at = was(t), [x, y] = turned(eye, 0, m.size * 2.6);
      stones.add(at, m.size, ms * 0.004 + k, ms * 0.005, 1); decals.add({ ink: 'halo', at, x, y, color: EMBER, power: 0.75, age: 0 });
      for (let i = 1; i < 12; i++) { const p = was(Math.max(0, t - i * 0.022)); puffs.add(p[0], p[1], p[2], m.size * (1 - i * 0.05), i < 5 ? HOT : EMBER, 0.42 * (1 - i / 12)); }
      return;
    }
    const since = (ms - m.cutAt) / 1_000, half = was(clamp01((m.cutAt - m.ms) / (m.lands - m.ms))), run = scale3(sub3(m.to, m.from), 0.35);
    for (const s of [1, -1]) stones.add(plus(plus(plus(half, eye[0], s * (0.3 + 7 * since) * m.size * 0.7), run, since), [0, 1, 0], s * 2 * since - 7 * since * since), m.size * 0.72 * (1 - smoothstep(0.8, 1.3, since)), k + s * since * 4, since * 5 * s, 1 - since * 0.5, 0.8);
  }
  const draw = (m: Mark, k: number, seen: Seen): void => {
    switch (m.kind) {
      case 'wave': return wave(m, seen); case 'cut': return cut(m, seen); case 'ring': return ring(m, seen); case 'bolt': return bolt(m, seen);
      case 'slam': return slam(m, seen); case 'fire': return fire(m, seen); case 'stone': return stone(m, k, seen);
      case 'ghost': case 'spear': return;                      // the hero and the swords show these
    }
  };
  return {
    group, decals,
    begin(): void { decals.begin(); streaks.begin(); puffs.begin(); beams.begin(); },
    update(seen: Seen): void {
      seen.shot.hits.forEach((h, k) => hit(h, k, seen)); seen.shot.marks.forEach((m, k) => draw(m, k, seen));
      for (const r of seen.shot.rocks) stones.add(r.at, r.size, r.size * 3, 0, 0, 0.55);
    },
    end(): void { decals.end(); streaks.end(); puffs.end(); beams.end(); },
  };
}
export type Strikes = ReturnType<typeof createStrikes>;
