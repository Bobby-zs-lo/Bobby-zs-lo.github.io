// The Cowherd and the Weaver Girl. Each is one piece of silk that knows two poses,
// the way it flutters, and which of its points belong to which foot.
import { Group, Vector2, Vector4, type BufferGeometry } from 'three';
import type { Model } from '../../render/glb.ts';
import { place, toGeometry } from '../../render/models.ts';
import { loverAt, stepsAt } from '../bridge.ts';
import { eyesShut, handsAt } from '../finale.ts';
import type { Night } from '../night.ts';
import { createSilk, type Shared } from './materials.ts';

const HEAD = 'uniform float uMeet; uniform vec4 uFeet; uniform vec2 uWind;       // feet: front ahead and up, back ahead and up; wind: strength, phase';
const BEND = /* glsl */`
  p.xy += uv * uMeet;
  float code = color.a * 255.0;
  if (code < 127.5) {
    float loose = code / 126.0, wave = uTime * 2.1 + p.x * 1.5 + p.y * 0.8 + uWind.y;
    p.y += loose * uWind.x * 0.17 * sin(wave); p.x += loose * uWind.x * 0.07 * cos(wave * 0.7); p.z += loose * uWind.x * 0.10 * cos(wave);
    n = normalize(n + vec3(0.35 * loose * cos(wave), 0.25 * loose * sin(wave), 0.0));
    p.y += 0.014 * sin(uTime * 1.5 + uWind.y) * smoothstep(2.6, 4.4, p.y);
  } else if (code < 191.5) p.xy += uFeet.xy * (code - 128.0) / 63.0;
  else p.xy += uFeet.zw * (code - 192.0) / 63.0;
`;
/** A blink every few seconds. */
const BLINK = { every: 4.3, long: 0.16 } as const;
const blinks = (seconds: number, shift: number): boolean => seconds > 0 && (seconds + shift) % BLINK.every < BLINK.long;

interface Body { readonly who: 'he' | 'she'; readonly model: string; readonly eye: string; readonly lid: string; readonly phase: number }
const BODIES: readonly Body[] = [{ who: 'he', model: 'cowherd', eye: 'his-eye', lid: 'his-lid', phase: 0 }, { who: 'she', model: 'weaver', eye: 'her-eye', lid: 'her-lid', phase: 2.1 }];

export function createLovers(models: ReadonlyMap<string, Model>, shared: Shared) {
  const group = new Group(), shape = (name: string): BufferGeometry => toGeometry(models.get(name)!);
  const all = BODIES.map(({ who, model, eye, lid, phase }) => {
    const uniforms = { uMeet: { value: 0 }, uFeet: { value: new Vector4() }, uWind: { value: new Vector2(1, phase) } }, silk = createSilk(shared, { uniforms, head: HEAD, bend: BEND });
    const body = new Group(), open = place(shape(eye), silk), shut = place(shape(lid), silk);
    body.add(place(shape(model), silk), open, shut);
    body.traverse(item => { item.frustumCulled = false; });
    group.add(body);
    return { who, phase, uniforms, body, open, shut };
  });
  return {
    group,
    update(night: Night): void {
      const { front, back, bob } = stepsAt(night), meet = handsAt(night.finaleMs);
      for (const { who, phase, uniforms, body, open, shut } of all) {
        const { at, roll } = loverAt(who, night), asleep = who === 'she' && eyesShut(night.finaleMs) || !night.finaleMs && blinks(night.seconds, phase);
        body.position.set(...at); body.rotation.z = roll; body.scale.x = who === 'he' ? 1 : -1;
        uniforms.uMeet.value = meet;
        uniforms.uFeet.value.set(front.ahead, front.lift - bob, back.ahead, back.lift - bob);
        uniforms.uWind.value.x = night.calm ? 0.6 : 1;
        open.visible = !asleep; shut.visible = asleep;
      }
    },
  };
}
