// The tower crane in 3D, its driver's place, and the balloons that carry it away.
import { BoxGeometry, BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, SphereGeometry, type BufferGeometry } from 'three';
import type { Model } from '../../render/glb.ts';
import { ARM, CRANE, HOOK_TO_STONE, RAIL_Y, TOWER_TOP, type CranePose } from '../crane.ts';
import { CONFETTI, type Rgb } from '../palette.ts';
import { toyMaterial, type Shared } from './materials.ts';
import { place, placeMany, toGeometry } from '../../render/models.ts';

const SEGMENT = 1.075;                 // height of one piece of the tower, as in art/crane.py
const SEGMENTS = Math.round(TOWER_TOP / SEGMENT);
const BALLOONS: readonly (readonly [x: number, y: number, z: number, size: number])[] = [
  [0, 4.6, 0, 1.05], [-1.35, 3.9, 0.5, 0.85], [1.3, 4, -0.4, 0.88], [0.45, 3.5, 1.25, 0.78], [-0.4, 3.6, -1.3, 0.8], [0.1, 6, 0.2, 0.7], [1.05, 5.4, 0.8, 0.62],
];
const TETHER: Rgb = [0.1, 0.07, 0.09];

/** Gives a plain shape one colour, in the same form as the painted models. */
export function painted(geometry: BufferGeometry, color: Rgb): BufferGeometry {
  const points = geometry.getAttribute('position').count;
  const colors = new Float32Array(points * 4);
  for (let i = 0; i < points; i++) colors.set([...color, 0], i * 4);
  geometry.setAttribute('color', new BufferAttribute(colors, 4));
  return geometry;
}

function balloonBunch(shared: Shared): Group {
  const bunch = new Group();
  const skin = toyMaterial(shared, {
    name: 'balloon',
    glow: `{ vec3 toEye = normalize(vViewPosition);
      vec3 lightFrom = normalize((viewMatrix * vec4(-0.5, 0.8, 0.5, 0.0)).xyz);
      totalEmissiveRadiance += diffuseColor.rgb * 0.18 + vec3(0.5) * pow(saturate(dot(normal, normalize(toEye + lightFrom))), 40.0); }`,
  });
  const cord = toyMaterial(shared, { name: 'plain' });
  BALLOONS.forEach(([x, y, z, size], i) => {
    const ball = place(painted(new SphereGeometry(size, 20, 14), CONFETTI[i % CONFETTI.length]!), skin, { casts: true });
    ball.scale.y = 1.16;
    ball.position.set(x, y, z);
    const length = Math.hypot(x, y - 1.9 - size, z);
    const line = place(painted(new BoxGeometry(0.03, length, 0.03).translate(0, length / 2, 0), TETHER), cord);
    line.position.set(0, 1.9, 0);
    line.quaternion.setFromUnitVectors(line.up.clone(), ball.position.clone().setY(y - 1.9 - size).normalize());
    bunch.add(ball, line);
  });
  return bunch;
}

export interface Machinery {
  readonly group: Group;
  /** Where the driver stands: x, height, z and direction. */
  update(pose: CranePose, seconds: number): { readonly at: readonly [number, number, number]; readonly turn: number };
}

export function createMachinery(models: ReadonlyMap<string, Model>, shared: Shared): Machinery {
  const group = new Group();
  const plain = toyMaterial(shared, { name: 'plain' });
  const solid = { casts: true, receives: true };
  const make = (name: string): Mesh => place(toGeometry(models.get(name)!), plain, solid);

  const tower: InstancedMesh = placeMany(toGeometry(models.get('crane-tower')!), plain, SEGMENTS, solid);
  const matrix = new Matrix4();
  for (let k = 0; k < SEGMENTS; k++) tower.setMatrixAt(k, matrix.makeRotationY(k % 2 * Math.PI / 2).setPosition(0, k * SEGMENT, 0));

  const arm = make('crane-arm'), trolley = make('crane-trolley'), rope = make('crane-rope'), hook = make('crane-hook'), load = make('badger-prop-stone');
  const turning = new Group(), balloons = balloonBunch(shared);
  turning.position.y = TOWER_TOP;
  load.position.y = -HOOK_TO_STONE;
  hook.add(load);
  turning.add(arm, trolley, rope, hook);
  balloons.position.y = TOWER_TOP;
  group.position.set(CRANE[0], 0, CRANE[1]);
  group.add(tower, turning, balloons);

  return {
    group,
    update(pose, seconds) {
      group.visible = !pose.gone;
      const sway = pose.lift > 0 ? Math.sin(seconds * 1.4) * 0.035 : 0;
      group.position.y = pose.lift;
      group.rotation.z = sway;
      turning.rotation.y = pose.azimuth;
      const reach = Math.min(ARM, pose.reach), rail = RAIL_Y - TOWER_TOP, end = pose.hookY - TOWER_TOP;
      trolley.position.set(0, rail, reach);
      rope.position.set(0, rail - 0.15, reach);
      rope.scale.y = Math.max(0.1, rail - 0.15 - end);
      hook.position.set(0, end, reach);
      hook.rotation.y = -pose.azimuth;
      load.visible = pose.loaded;
      balloons.visible = pose.balloons > 0;
      balloons.scale.setScalar(Math.max(0.001, pose.balloons));
      const cab = pose.azimuth + 1.2;
      return { at: [CRANE[0] + Math.sin(cab) * 0.1, TOWER_TOP + 0.18 + pose.lift, CRANE[1] + Math.cos(cab) * 0.1], turn: pose.azimuth + 0.25 };
    },
  };
}
