// The dragon. Asleep it lies on the gold: every point of its body knows which
// place of the heap carries it, so it sinks as the heap sinks. Awake it is a
// second model, reared up; the bursting gold hides the change.
import { DoubleSide, Group, Matrix4, Mesh, Vector3 } from 'three';
import { smoothstep } from '../../core/ease.ts';
import type { Model } from '../../render/glb.ts';
import { place as put, toGeometry } from '../../render/models.ts';
import { wakeAt, type Wake } from '../finale.ts';
import { HEAP_AT, HEAP_SHAPE, heapHeight } from '../heap.ts';
import type { Night } from '../night.ts';
import { place, pointOn, type Place, type Vec3 } from '../../core/place.ts';
import { eyeAt } from '../story.ts';
import { nightMaterial, shadowMaterial, type Dress, type Shared } from './materials.ts';
import { toMatrix } from '../../render/place3.ts';

const SIZE = 0.98, HEAD_ASLEEP: Vec3 = [-1.35, 0.60, 3.12], HEAD_AWAKE: Vec3 = [0.42, 9.10, 0.72], AWAKE_AT: Vec3 = [-0.2, -0.15, 0.3];
const JAW_AT: Vec3 = [0, -0.24, 0.34], EYE_AT: Vec3 = [0.505, 0.245, 0.76];
const WIDE = 0.62, SHOULDER: Vec3 = [0.80, 5.35, -0.75], DEPTH = 6.2;
const EYE_SHUT = 0.016, EYE_OPEN = 0.105;
const LAST_SECONDS_MS = 10_000;

/** Skin between the bones lets some light through, more so against the rising sun. The chest glows. */
const SCALES = /* glsl */`
{
  float web = smoothstep(0.12, 0.17, gloss) * (1.0 - smoothstep(0.24, 0.29, gloss));
  own += diffuseColor.rgb * (web * (0.14 + 0.40 * uSunrise) + 0.05 + 0.07 * uSunrise);
  own += diffuseColor.rgb * glow * uEmber;
  glow = 0.0;
}
`;
const LYING: Dress = {
  name: 'dragon-asleep', vertexTop: HEAP_SHAPE, color: SCALES,
  shape: `transformed.y += heapHeight(uv * ${SIZE}) / ${SIZE};
    transformed += objectNormal * 0.085 * uBreath * smoothstep(2.9, 0.2, distance(uv, vec2(-0.2, -0.9))) + vec3(0.0, 0.05 * uBreath * smoothstep(0.8, 3.0, position.y), 0.0);`,
};
const REARED: Dress = { name: 'dragon-awake', color: SCALES, shape: 'transformed += objectNormal * 0.07 * uBreath * smoothstep(2.2, 0.4, distance(position, vec3(0.0, 4.3, 0.0)));' };
const SPREAD: Dress = {
  name: 'dragon-wing', color: SCALES,
  shape: `{ float far = max(0.0, length(position.xy - vec2(${SHOULDER[0]}, ${SHOULDER[1]})) - 0.8);
    transformed.z += sin(uTime * 1.5 - far * 0.35) * 0.018 * far * far; transformed.y += sin(uTime * 1.5 - far * 0.25) * 0.006 * far * far; }`,
};

/** Wings are thin: they are seen from both sides. */
function solid(model: Model, shared: Shared, dress: Dress, thin = false): Mesh {
  const mesh = put(toGeometry(model), nightMaterial(shared, dress, thin ? { side: DoubleSide } : {}), { casts: true, receives: true, shape: shadowMaterial(shared, dress) });
  mesh.frustumCulled = false; mesh.matrixAutoUpdate = false;
  return mesh;
}
const setTo = (mesh: Mesh, matrix: Matrix4): void => { mesh.matrix.copy(matrix); mesh.matrixWorldNeedsUpdate = true; };

/** Skull, jaw and two eyes, used by the sleeping and by the waking dragon. */
function createHead(models: ReadonlyMap<string, Model>, shared: Shared) {
  const still: Dress = { name: 'dragon-head', color: SCALES }, group = new Group(), matrix = new Matrix4(), part = new Matrix4();
  const skull = solid(models.get('skull')!, shared, still), jaw = solid(models.get('jaw')!, shared, still), eyes = [1, -1].map(() => solid(models.get('eye')!, shared, still));
  group.add(skull, jaw, ...eyes);
  return {
    group,
    set(at: Place, mouth: number, open: number): void {
      setTo(skull, toMatrix(matrix, at));
      setTo(jaw, part.multiplyMatrices(matrix, toMatrix(new Matrix4(), place(JAW_AT, 0, 1, 0, mouth * WIDE))));
      eyes.forEach((eye, k) => {
        const s = k === 0 ? 1 : -1;
        toMatrix(part, place([EYE_AT[0] * s, EYE_AT[1], EYE_AT[2]], -0.30 * s, 1, 0, -0.24)).scale(new Vector3(s, EYE_SHUT + (EYE_OPEN - EYE_SHUT) * open, 1));
        setTo(eye, part.premultiply(matrix));
      });
    },
  };
}

export interface Mouth {
  /** Where fire, breath and sparks come out, and which way. */
  readonly at: Vec3;
  readonly aim: Vec3;
}

function headAsleep(night: Night, breath: number): Place {
  const [x, y, z] = HEAD_ASLEEP, ground = heapHeight(x * SIZE, z * SIZE, night.heap), stir = night.finaleMs > 0 ? smoothstep(0, 700, night.finaleMs) : 0;
  const shiver = night.finaleMs > 0 || (night.started && night.durationMs - night.elapsedMs < LAST_SECONDS_MS) ? 0.012 * Math.sin(night.seconds * 31) : 0;
  return { at: [HEAP_AT[0] + x * SIZE + shiver, HEAP_AT[1] + ground + (y + 0.045 * breath + 0.5 * stir) * SIZE, HEAP_AT[2] + z * SIZE], yaw: 1.02 - 0.3 * stir, pitch: 0.06 - 0.03 * breath - 0.22 * stir, roll: -0.06, scale: 1.16 * SIZE };
}
/** The whole reared body: it comes up out of the gold, and sways while it stands. */
function bodyAwake(night: Night, wake: Wake): Place {
  const s = night.seconds;
  return place([HEAP_AT[0] + AWAKE_AT[0], HEAP_AT[1] + night.heap.height * 0.85 + AWAKE_AT[1] - (1 - wake.rise) * DEPTH, HEAP_AT[2] + AWAKE_AT[2]], 0.05 * Math.sin(s * 0.7), 1, 0.012 * Math.sin(s * 0.9));
}
function headAwake(night: Night, wake: Wake, body: Place): Place {
  const s = night.seconds, sweep = night.calm ? 0 : 0.42 * Math.sin(wake.fireS * 1.5 - 0.6) * wake.fire + 0.16 * Math.sin(s * 0.8) * (1 - wake.fire);
  return { at: pointOn(body, HEAD_AWAKE), yaw: 0.72 + sweep, pitch: 0.30 - 0.35 * wake.mouth * (1 - wake.fire) + 0.04 * Math.sin(s * 1.3), roll: 0.05, scale: 1.34 };
}

export function createDragon(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), asleep = new Group(), awake = new Group(), matrix = new Matrix4(), part = new Matrix4(), hinge = new Matrix4();
  const lying = ['sleep-body', 'sleep-wing-0', 'sleep-wing-1'].map(name => solid(models.get(name)!, shared, LYING, name !== 'sleep-body'));
  const body = solid(models.get('wake-body')!, shared, REARED), wings = [1, -1].map(() => solid(models.get('wake-wing')!, shared, SPREAD, true)), head = createHead(models, shared);
  const bed = matrix.makeScale(SIZE, SIZE, SIZE).setPosition(...HEAP_AT);
  for (const mesh of lying) setTo(mesh, bed);
  asleep.add(...lying); awake.add(body, ...wings); group.add(asleep, awake, head.group);

  /** Folded back along the body at first, then thrown open. */
  function spreadWings(wake: Wake, beat: number): void {
    wings.forEach((wing, k) => {
      const s = k === 0 ? 1 : -1, shut = 1 - wake.wings;
      hinge.makeTranslation(...SHOULDER).multiply(part.makeRotationZ(-0.55 * shut + beat)).multiply(part.makeRotationY(1.25 * shut)).multiply(part.makeScale(1 - 0.35 * shut, 1 - 0.25 * shut, 1)).multiply(part.makeTranslation(-SHOULDER[0], -SHOULDER[1], -SHOULDER[2]));
      setTo(wing, part.makeScale(s, 1, 1).multiply(hinge).premultiply(matrix));
    });
  }

  return {
    group,
    update(night: Night, breath: number): Mouth {
      const wake = night.finaleMs > 0 ? wakeAt(night.finaleMs) : null, up = wake !== null && !wake.asleep;
      asleep.visible = !up; awake.visible = up;
      if (!wake || !up) {
        const at = headAsleep(night, breath);
        head.set(at, night.finaleMs > 0 ? 0.25 * smoothstep(300, 800, night.finaleMs) : 0.03 * breath, eyeAt(night.progress, night.elapsedMs, night.durationMs, night.finaleMs));
        return { at: pointOn(at, [0, 0.05, 2.15]), aim: [Math.sin(at.yaw), 0.1, Math.cos(at.yaw)] };
      }
      const stand = bodyAwake(night, wake), at = headAwake(night, wake, stand);
      setTo(body, toMatrix(matrix, stand));
      spreadWings(wake, night.calm ? 0 : 0.07 * Math.sin(night.seconds * 1.5) + 0.20 * (1 - wake.fire) * Math.max(0, Math.sin(night.seconds * 1.5)) * wake.wings * 0.4);
      head.set(at, wake.mouth, 1);
      const down = at.pitch + 0.12;
      return { at: pointOn(at, [0, -0.32, 1.55]), aim: [Math.sin(at.yaw) * Math.cos(down), 0.22 - Math.sin(down), Math.cos(at.yaw) * Math.cos(down)] };
    },
  };
}
