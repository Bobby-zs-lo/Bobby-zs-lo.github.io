import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Vec3 } from '../src/core/place.ts';
import { createTrail, TRAIL_MS } from '../src/render/trail.ts';

const BLADE: readonly [Vec3, Vec3] = [[0, 0, 0], [0, 1, 0]];
/** How often the trail asks where the blade was, if its light was so bright. */
function asked(strengthAt: (agoMs: number) => number): { readonly times: number; readonly visible: boolean } {
  const trail = createTrail(); let times = 0;
  trail.update(() => { times++; return BLADE; }, strengthAt, [1, 1, 1], 0);
  return { times, visible: trail.mesh.visible };
}

test('a trail that cannot be seen costs nothing: nobody asks where the blade was', () => {
  assert.deepEqual(asked(() => 0), { times: 0, visible: false });
});
test('a trail is drawn as soon as any part of its light can be seen', () => {
  for (const seen of [asked(() => 1), asked(ago => ago === 0 ? 1 : 0), asked(ago => ago > TRAIL_MS * 0.9 ? 1 : 0)]) { assert.ok(seen.visible); assert.ok(seen.times > 20); }
});
