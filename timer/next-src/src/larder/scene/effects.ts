// Light in the air: fireflies, the halos of the jars, the golden rays around the
// cheese, crumbs, and the letters of the sleepers. Everything follows from the time.
import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, ShaderMaterial, Vector3 } from 'three';
import { part, smoothstep } from '../../core/ease.ts';
import { pointOn, type Vec3 } from '../../core/place.ts';
import { randomAt } from '../../core/rng.ts';
import { sinceStart } from '../../core/standstill.ts';
import { hex, type Rgb } from '../../render/color.ts';
import type { Model } from '../../render/glb.ts';
import { createGlow } from '../../render/glow.ts';
import { placeMany, toGeometry } from '../../render/models.ts';
import type { Evening } from '../evening.ts';
import type { Party } from '../family.ts';
import { CHEESE_CUT_MS, DOME_FROM_MS, NAP_FROM_MS, PARTY_UNTIL_MS, goldAt } from '../finale.ts';
import type { House } from '../house.ts';
import type { Light } from '../light.ts';
import { mealAt, type Food } from '../story.ts';
import { softMaterial, type Shared } from './materials.ts';

const FLIES = 54, BITE_CRUMBS = 7, GLITTER = 70, CUT_CRUMBS = 26, LETTERS = 3, MOST_LETTERS = 10 * LETTERS;
const FIREFLY = hex('#ffe27a'), JAR = hex('#ffc46a'), GOLD = hex('#ffd35a'), CONFETTI = ['#ff8f7a', '#ffd35a', '#7fe0b0', '#8fc0ff', '#f7a8d8'].map(hex);
const CRUMBS: Readonly<Record<Food, Rgb>> = {
  strawberry: hex('#ff6a6a'), acorn: hex('#ffdf9c'), carrot: hex('#ff9a3c'), pear: hex('#dcec8a'), cupcake: hex('#ffc4d0'), corn: hex('#ffd84a'), honey: hex('#ffc23a'), apple: hex('#fff0c8'), bun: hex('#f0bd74'), pie: hex('#e2405a'),
};
const chance = (seed: number, i: number): number => randomAt(seed, i), wide = (seed: number, i: number): number => chance(seed, i) * 2 - 1;

/** Slowly turning rays of light behind the cheese. */
function createRays() {
  const geometry = new BufferGeometry(), strength = { value: 0 }, turn = { value: 0 };
  geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); geometry.setIndex([0, 1, 2, 0, 2, 3]);
  const mesh = new Mesh(geometry, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uStrength: strength, uTurn: turn },
    vertexShader: 'varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uStrength, uTurn; varying vec2 vAt;
      void main() {
        float r = length(vAt), a = atan(vAt.y, vAt.x), ray = smoothstep(0.35, 0.75, 0.5 + 0.5 * cos(a * 14.0 + uTurn)) * (0.75 + 0.25 * cos(a * 5.0 - uTurn * 0.6));
        float k = (ray * 0.42 * smoothstep(1.0, 0.1, r) + 0.45 * exp(-r * 6.0)) * smoothstep(1.0, 0.8, r) * uStrength;
        gl_FragColor = vec4(vec3(1.0, 0.80, 0.36) * k, 1.0);
      }`,
  }));
  mesh.scale.setScalar(7.5); mesh.renderOrder = 12;
  return { mesh, update(at: Vec3, k: number, seconds: number): void { mesh.position.set(at[0], at[1] + 0.55, at[2] - 0.9); strength.value = k; turn.value = seconds * 0.35; mesh.visible = k > 0.002; } };
}

/** Three letters rise from every sleeper, one after the other. */
function createLetters(models: ReadonlyMap<string, Model>, shared: Shared) {
  const mesh = placeMany(toGeometry(models.get('letter')!), softMaterial(shared, { name: 'letter', color: 'diffuseColor.rgb = vec3(1.0); glow = 0.85;' }), MOST_LETTERS), matrix = new Matrix4(), turn = new Matrix4(), size = new Vector3();
  function rise([x, y, z]: Vec3, big: number, own: number, seconds: number): void {
    for (let k = 0; k < LETTERS; k++) {
      const t = (seconds / 4.2 + own * 0.37 + (k + 0.6) / LETTERS) % 1, s = big * (0.17 + 0.16 * t) * smoothstep(0, 0.14, t) * (1 - smoothstep(0.80, 1, t));
      if (s < 0.004 || mesh.count >= MOST_LETTERS) continue;
      turn.makeRotationZ(-0.20 + 0.16 * Math.sin(t * 5 + own));
      mesh.setMatrixAt(mesh.count++, matrix.makeTranslation(x + big * (0.10 + 0.72 * t + 0.05 * Math.sin(t * 9)), y + big * 0.72 * t, z).multiply(turn).scale(size.setScalar(s)));
    }
  }
  return {
    mesh,
    update(e: Evening, party: Party): void {
      mesh.count = 0;
      party.asleep.forEach(({ at, size: s }, i) => rise([at[0] - 0.42 * s, at[1] + 1.95 * s, at[2] + 0.75 * s], 1.0, i, e.seconds));
      const [barley] = party.figures;
      if (barley && e.finaleMs > NAP_FROM_MS + 400) { const [x, y, z] = pointOn(barley.place, barley.pose.head.at); rise([x, y + 0.9, z + 0.8], 2.4, 0.2, e.seconds); }
      mesh.visible = mesh.count > 0; mesh.instanceMatrix.needsUpdate = true;
    },
  };
}

type Glow = ReturnType<typeof createGlow>;
function fireflies(sparks: Glow, e: Evening, light: Light): void {
  const s = e.seconds, reach = e.tall ? 6 : 11, high = e.tall ? 15.5 : 11;
  for (let i = 0; i < FLIES; i++) {
    const out = smoothstep(0, 1, light.fireflies * FLIES - i), blink = 0.55 + 0.45 * Math.sin(s * (0.8 + chance(41, i)) + i * 2.4);
    if (out <= 0) continue;
    sparks.add(wide(42, i) * reach + 0.6 * Math.sin(s * 0.31 + i), 0.6 + high * chance(43, i) ** 1.3 + 0.4 * Math.sin(s * 0.43 + i * 1.7), 2 + 5 * chance(44, i) + 0.5 * Math.cos(s * 0.27 + i), 0.10 + 0.09 * chance(45, i), FIREFLY, out * blink);
  }
}

/** A few crumbs fly at every bite, on every full second. */
function bite(bits: Glow, e: Evening, party: Party): void {
  const [barley] = party.figures, second = Math.floor(e.elapsedMs / 1_000), t = sinceStart(e, second * 1_000) / 620;
  if (!barley || e.calm || !e.started || e.finaleMs > 0 || second === 0 || t >= 1) return;
  const { food } = mealAt(e.elapsedMs, e.durationMs), from = pointOn(barley.place, [0, 1.42, 1.25]);
  for (let i = 0; i < BITE_CRUMBS; i++) {
    const k = second * 8 + i;
    bits.add(from[0] + wide(61, k) * 0.95 * t, from[1] + (0.5 + 0.6 * chance(62, k)) * t - 1.9 * t * t, from[2] + 0.15 + 0.4 * chance(63, k) * t, 0.045 + 0.045 * chance(64, k), CRUMBS[food], 1 - smoothstep(0.75, 1, t));
  }
}

/** Golden sparks when the dome lifts, crumbs when the cheese is cut, and paper confetti for the party. */
function celebrate(sparks: Glow, bits: Glow, e: Evening, house: House): void {
  const ms = e.finaleMs, [x, y, z] = house.table;
  if (ms <= 0 || ms > PARTY_UNTIL_MS + 4_000) return;
  for (let i = 0; i < GLITTER; i++) {
    const life = 2_600 + 1_800 * chance(71, i), t = (ms - DOME_FROM_MS - 500 - 900 * chance(72, i)) / life, a = wide(73, i) * 1.4, far = 1.2 + 3.6 * chance(74, i);
    if (t > 0 && t < 1) sparks.add(x + Math.sin(a) * far * t ** 0.5, y + 0.8 + (3.2 * Math.cos(a) + 1.4) * t ** 0.55 - 2.6 * t * t, z + 0.9 + wide(75, i) * 1.2 * t, 0.13 + 0.08 * chance(76, i), GOLD, (1 - t) * smoothstep(0, 0.1, t));
    const fall = (ms - 2_400) / 7_500 + chance(81, i), k = Math.floor(fall), u = fall - k, seen = part(2_400, 4_400, ms) * (1 - part(PARTY_UNTIL_MS - 6_000, PARTY_UNTIL_MS, ms)), reach = e.tall ? 5.5 : 9.5, high = e.tall ? 13 : 9;
    if (seen > 0) bits.add(wide(82, i + 97 * k) * reach + 0.35 * Math.sin(u * 14 + i), high * (1 - u) + 0.2, 2.5 + 4 * chance(83, i), 0.075, CONFETTI[i % CONFETTI.length]!, seen * smoothstep(0, 0.08, u) * (1 - smoothstep(0.92, 1, u)) * 0.95);
  }
  for (let i = 0; i < CUT_CRUMBS; i++) {
    const t = (ms - CHEESE_CUT_MS + 260) / 900;
    if (t > 0 && t < 1) bits.add(x + wide(91, i) * (0.5 + 1.3 * t), y + 0.7 + (0.9 + 1.2 * chance(92, i)) * t - 2.2 * t * t, z + 0.8 + 0.6 * chance(93, i), 0.10 + 0.12 * chance(94, i), GOLD, 1 - smoothstep(0.7, 1, t));
  }
}

export function createEffects(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), halos = createGlow(12, 'halo'), sparks = createGlow(FLIES + GLITTER + 20, 'spark'), bits = createGlow(BITE_CRUMBS + CUT_CRUMBS + GLITTER, 'puff'), rays = createRays(), letters = createLetters(models, shared);
  group.add(halos.mesh, bits.mesh, sparks.mesh, rays.mesh, letters.mesh);
  return {
    group,
    update(e: Evening, house: House, light: Light, now: Party): void {
      halos.begin(); sparks.begin(); bits.begin();
      house.jars.forEach(([x, y, z], k) => halos.add(x, y - 0.05, z + 0.5, 1.55 + 0.06 * Math.sin(e.seconds * 1.9 + k * 2), JAR, 0.16 + 0.16 * light.lamps));
      const gold = goldAt(e), [x, y, z] = house.table;
      if (gold > 0) halos.add(x, y + 0.6, z + 0.6, 4.2, GOLD, 0.16 * gold);
      fireflies(sparks, e, light); bite(bits, e, now); celebrate(sparks, bits, e, house);
      halos.end(); sparks.end(); bits.end();
      rays.update(house.table, gold, e.seconds); letters.update(e, now);
    },
  };
}
