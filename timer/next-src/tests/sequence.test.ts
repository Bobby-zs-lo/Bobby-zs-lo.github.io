import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSequencer, type Due, type Moment } from '../src/audio/sequence.ts';
import type { Note } from '../src/audio/score.ts';
import { BAR_MS } from '../src/audio/tune.ts';
import { BUILD_UP_MS } from '../src/core/schedule.ts';
import { WORLDS } from '../src/worlds.ts';

const DURATION = 300_000, AHEAD = 350, EVERY = 90;
const score = WORLDS[0]!.music(DURATION);

/** Asks for notes as the player does, and says when each one is heard. */
function listen(realMs: number, momentAt: (t: number) => Moment, hear = createSequencer(), every = EVERY) {
  hear.setScore(score);
  const heard: { note: Note; t: number }[] = [], cuts: number[] = [];
  for (let t = 0; t < realMs; t += every) {
    const { cut, due } = hear.next(momentAt(t), 5_000 + t, AHEAD);
    if (cut) cuts.push(t);
    heard.push(...due.map(({ note, inMs }: Due) => ({ note, t: t + inMs })));
  }
  return { heard, cuts };
}
const run = (rate: number, from = 0) => (t: number): Moment => ({ playing: true, ms: from + t * rate, rate });

test('at normal speed every note is handed over once, exactly on time', () => {
  const { heard, cuts } = listen(20_000, run(1, 60_000)), until = 60_000 + 19_980 + AHEAD;
  assert.deepEqual(heard.map(h => h.note), listenAll(60_000, until));
  assert.ok(heard.every(h => Math.abs(60_000 + h.t - h.note.at) < 1e-6)); assert.deepEqual(cuts, [0]);
});
/** What the score has in this time, asked for in the same small steps. */
function listenAll(from: number, until: number): Note[] {
  const all: Note[] = [];
  let done = from;
  for (let t = 0; done < until; t += EVERY) { const to = Math.min(until, from + t + AHEAD); if (to > done) { all.push(...score.between(done, to)); done = to; } }
  return all;
}

test('fast forward keeps the beat: whole bars, one after the other, at their own tempo', () => {
  for (const rate of [2, 5, 10]) {
    const { heard } = listen(10 * BAR_MS, run(rate, 100_000)), band = heard.filter(h => h.note.part !== 'chime');
    for (let bar = 0; bar < 10; bar++) {
      const now = band.filter(h => h.t >= bar * BAR_MS && h.t < (bar + 1) * BAR_MS), from = Math.floor(now[0]!.note.at / BAR_MS);
      assert.equal(from, Math.floor((100_000 + bar * BAR_MS * rate) / BAR_MS), `bar ${bar} at ${rate}`);
      assert.deepEqual(now.map(h => h.note), score.bar!(from));
      assert.ok(now.every(h => Math.abs(h.t - bar * BAR_MS - (h.note.at - from * BAR_MS)) < 1e-6));
    }
  }
});

test('the sound of single stones is left out, the bells of a new chapter are not', () => {
  const { heard } = listen(24_000, run(10)), parts = new Set(heard.map(h => h.note.part));
  assert.ok(parts.has('chime') && !parts.has('stones') && !parts.has('hammer'), [...parts].join());
  const chimes = heard.filter(h => h.note.part === 'chime');
  assert.equal(new Set(chimes.map(h => h.note)).size, chimes.length, 'each once');
  const firsts = chimes.filter((h, k) => k === 0 || h.note.at - chimes[k - 1]!.note.at > 1_000);
  assert.ok(firsts.length >= 5 && firsts.every(h => Math.abs(h.t * 10 - h.note.at) < 1e-6), 'when the chapter begins');
  for (const { note, t } of chimes) {
    const first = firsts.findLast(f => f.note.at <= note.at)!;
    assert.ok(Math.abs(t - first.t - (note.at - first.note.at)) < 1e-6, 'one after the other, not all at once');
  }
});

test('back at normal speed for the last ten seconds, nothing of the climb is missed', () => {
  const first = DURATION - BUILD_UP_MS, climb = score.between(first, DURATION);
  for (let late = 0; late < 3 * EVERY; late += 7) {             // a busy page looks later than it should
    const every = Math.max(EVERY, late + 10), quick = 30 * every - late;
    const momentAt = (t: number): Moment => t < quick ? { playing: true, ms: first - (quick - t) * 10, rate: 10 } : { playing: true, ms: first + t - quick, rate: 1 };
    const heard = listen(quick + 11_000, momentAt, createSequencer(), every).heard.filter(h => h.t >= quick - late && h.note.at >= first && h.note.at < DURATION);
    assert.deepEqual(heard.map(h => h.note.at).toSorted((a, b) => a - b), climb.map(n => n.at).toSorted((a, b) => a - b), `${late} ms late`);
  }
});

test('a change of speed, a pause and a jump silence what was handed over', () => {
  const momentAt = (t: number): Moment => t < 1_000 ? run(1)(t) : t < 2_000 ? { playing: true, ms: 1_000 + (t - 1_000) * 5, rate: 5 } : t < 3_000 ? { playing: false, ms: 6_000, rate: 5 } : { playing: true, ms: 6_000 + (t - 3_000) * 5, rate: 5 };
  assert.deepEqual(listen(4_000, momentAt).cuts, [0, 1_080, 2_070, 3_060]);
  assert.deepEqual(listen(2_000, t => ({ playing: true, ms: t < 1_000 ? t : t + 60_000, rate: 1 })).cuts, [0, 1_080]);
});

test('a page that slept while hurrying goes on with the present bar, not with all it missed', () => {
  const hear = createSequencer(); hear.setScore(score);
  hear.next(run(5)(0), 0, AHEAD);
  const { due } = hear.next(run(5)(30_000), 30_000, AHEAD), band = due.filter(d => d.note.part !== 'chime');
  assert.deepEqual(band.map(d => d.note), score.bar!(75));
});

test('after a page was stuck nothing comes too late in a heap', () => {
  for (const stuck of [400, 1_500, 2_600, 3_900, 20_000]) {
    const hear = createSequencer(); hear.setScore(score);
    for (let t = 0; t <= 900; t += EVERY) hear.next(run(10)(t), t, AHEAD);
    const { due } = hear.next(run(10)(900 + stuck), 900 + stuck, AHEAD);
    assert.ok(due.every(d => d.inMs >= -EVERY), `${stuck} ms: ${Math.min(...due.map(d => d.inMs))}`);
  }
});
