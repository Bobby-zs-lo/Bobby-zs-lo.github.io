// The violinist: eight parts on joints. The coat bends as the body leans, and
// the wind of the lake moves its hem.
import type { Model } from '../../render/glb.ts';
import { BONES_NORMAL, bonesTop, createBones, hangParts } from '../../render/bones.ts';
import { place } from '../../render/models.ts';
import type { Life } from '../life.ts';
import { leanAt, PLAYER_BONES, playerJoints, soundAt } from '../player.ts';
import { angelMaterial, angelShadow, KINDS, type Dress, type Shared } from './materials.ts';

/** The same rule as leansBy in src/angel/player.ts; only the coat bends, all else hangs on joints that are told. */
const LEANS = /* glsl */`
uniform float uLean;
vec3 leaning(vec3 p) {
  if (int(aBone + 0.5) != 0) return p;
  float hem = pow(clamp((0.52 - p.y) / 0.45, 0.0, 1.0), 1.5), blown = hem * (0.026 * sin(uTime * 1.5 + p.y * 7.0 + p.z * 5.0) + 0.012 * sin(uTime * 3.3 + p.x * 11.0));
  return p + vec3(uLean * pow(max(0.0, p.y - 0.1), 1.4) + blown, 0.0, blown * 0.7);
}
`;
const BODY: Dress = {
  name: 'player', vertexTop: `${bonesTop(PLAYER_BONES.length)}${LEANS}`, normal: BONES_NORMAL, shape: 'transformed = leaning(transformed); vLocal = transformed; transformed = hung(transformed, 1.0);', fragmentTop: `${KINDS}uniform float uSound;`,
  color: '{ if (isKind(SONG)) { own += diffuseColor.rgb * uSound; glow = 0.0; } own += rimmed() * (isKind(CLOTH) ? 0.55 : 0.40); }',
};
const MODELS: Readonly<Record<typeof PLAYER_BONES[number], string>> = { coat: 'player-coat', face: 'player-face', violin: 'player-violin', bow: 'player-bow', upper_left: 'player-upper', upper_right: 'player-upper', fore_left: 'player-fore', fore_right: 'player-fore' };
export function createPlayer(models: ReadonlyMap<string, Model>, shared: Shared) {
  const bones = createBones(PLAYER_BONES.length), uLean = { value: 0 }, uSound = { value: 0 }, dress: Dress = { ...BODY, uniforms: { uBones: bones.uniform, uLean, uSound } };
  const mesh = place(hangParts(models, PLAYER_BONES.map((b, i) => [MODELS[b], i] as const)), angelMaterial(shared, dress), { casts: true, receives: true, shape: angelShadow(shared, dress) });
  mesh.frustumCulled = false;
  return {
    mesh,
    update(life: Life): void {
      const joints = playerJoints(life);
      PLAYER_BONES.forEach((b, i) => bones.set(i, joints[b])); uLean.value = leanAt(life); uSound.value = soundAt(life);
    },
  };
}
