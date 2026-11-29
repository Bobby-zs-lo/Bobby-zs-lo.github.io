// Tests for js/move-calendar.js: the calendar a session is moved with. Every plan here is invented.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  shiftMonth, monthWeeks, monthBounds, workoutsByDate, moveBlock, keyNeighbour, dayLabel, nextFocus, moveSummary,
} from '../js/move-calendar.js';

const run = (date, kind, km, extra = {}) => ({
  id: `w-${date}-run`, date, sport: 'run', kind, title: `${kind[0].toUpperCase()}${kind.slice(1)} run`,
  distanceKm: km, durationMin: null, key: ['long', 'tempo', 'intervals', 'hills'].includes(kind), status: 'planned', ...extra,
});
const PLAN = {
  startDate: '2026-11-25', raceDate: '2027-01-10',
  weeks: [
    { startDate: '2026-11-23', workouts: [run('2026-11-25', 'easy', 5), run('2026-11-28', 'long', 10)] },
    { startDate: '2026-11-30', workouts: [
      run('2026-12-01', 'tempo', 7), run('2026-12-03', 'easy', 6),
      { id: 'w-2026-12-04-rest', date: '2026-12-04', sport: 'rest', kind: 'rest', title: 'Rest', key: false, status: 'planned' },
      run('2026-12-05', 'long', 12),
    ] },
    { startDate: '2027-01-04', workouts: [run('2027-01-06', 'easy', 4), { id: 'w-2027-01-10-race', date: '2027-01-10', sport: 'race', kind: 'race', title: 'City Half', distanceKm: 21.1, key: true, status: 'planned' }] },
  ],
};
const EASY = PLAN.weeks[1].workouts[1];   // Thu 3 Dec
const TEMPO = PLAN.weeks[1].workouts[0];  // Tue 1 Dec
const LONG = PLAN.weeks[1].workouts[3];   // Sat 5 Dec
const RACE = PLAN.weeks[2].workouts[1];

test('months step across the turn of the year', () => {
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2027-01', -1), '2026-12');
  assert.equal(shiftMonth('2026-11', 14), '2028-01');
});

test('a month is laid out as whole weeks from Monday, the days of the months around it marked as such', () => {
  const weeks = monthWeeks('2026-12');
  assert.equal(weeks.length, 5);
  assert.deepEqual(weeks[0].map((d) => d.date), ['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
  assert.deepEqual(weeks[0].map((d) => d.inMonth), [false, true, true, true, true, true, true]);
  assert.deepEqual(weeks.at(-1).map((d) => d.date).slice(-1), ['2027-01-03']);
  assert.equal(monthWeeks('2027-02').length, 4, 'February 2027 starts on a Monday and has 28 days');
  assert.equal(monthWeeks('2026-03').length, 6, 'March 2026 starts on a Sunday');
});

test('the calendar shows the months a session can move in: the plan, up to the day before the race', () => {
  assert.deepEqual(monthBounds(PLAN), { min: '2026-11', max: '2027-01' });
  const lastDay = { ...PLAN, raceDate: '2027-02-01' };
  assert.deepEqual(monthBounds(lastDay), { min: '2026-11', max: '2027-01' }, 'a race on the 1st leaves nothing to pick in its month');
});

test('what is planned, day by day, without rest days', () => {
  const byDate = workoutsByDate(PLAN);
  assert.deepEqual(byDate.get('2026-12-01').map((w) => w.id), [TEMPO.id]);
  assert.equal(byDate.has('2026-12-04'), false);
  assert.equal(byDate.get('2027-01-10')[0].sport, 'race');
});

test('which days cannot take the session, in the words of the server', () => {
  assert.equal(moveBlock(PLAN, EASY, '2026-12-02'), '');
  assert.equal(moveBlock(PLAN, EASY, '2026-11-25'), '', 'a day gone by is his to pick');
  assert.equal(moveBlock(PLAN, EASY, EASY.date), 'The session is on this day now');
  assert.equal(moveBlock(PLAN, EASY, '2026-11-24'), 'Before the plan starts');
  assert.equal(moveBlock(PLAN, EASY, '2027-01-10'), 'Race day');
  assert.equal(moveBlock(PLAN, EASY, '2027-01-11'), 'After the race');
  assert.equal(moveBlock(PLAN, RACE, '2027-01-09'), 'The race moves with its date in Settings');
});

test('a key session put next to another key session is pointed out; the session itself is never its own neighbour', () => {
  const byDate = workoutsByDate(PLAN);
  assert.deepEqual(keyNeighbour(byDate, LONG, '2026-12-02'), { workout: TEMPO, when: 'the day before' });
  assert.deepEqual(keyNeighbour(byDate, TEMPO, '2026-12-04'), { workout: LONG, when: 'the day after' });
  assert.equal(keyNeighbour(byDate, LONG, '2026-12-06'), null, 'Sunday: the long run itself was Saturday');
  assert.equal(keyNeighbour(byDate, EASY, '2026-12-02'), null, 'an easy run is no key session');
});

test('each day says what it is to a screen reader', () => {
  const byDate = workoutsByDate(PLAN);
  const today = '2026-11-29';
  assert.equal(dayLabel(PLAN, byDate, EASY, '2026-12-01', today), 'Tuesday 1 December: Tempo run 7 km, key session');
  assert.equal(dayLabel(PLAN, byDate, EASY, '2026-12-02', today), 'Wednesday 2 December: nothing planned');
  assert.equal(dayLabel(PLAN, byDate, EASY, EASY.date, today), 'Thursday 3 December: the session is on this day now');
  assert.equal(dayLabel(PLAN, byDate, EASY, today, today), 'Today, Sunday 29 November: nothing planned');
  assert.equal(dayLabel(PLAN, byDate, EASY, '2027-01-10', today), 'Sunday 10 January: City Half 21.1 km, key session. Race day');
});

test('arrow keys walk the days, page keys the months, Home and End the week', () => {
  assert.equal(nextFocus('2026-12-03', 'ArrowRight'), '2026-12-04');
  assert.equal(nextFocus('2026-12-03', 'ArrowLeft'), '2026-12-02');
  assert.equal(nextFocus('2026-12-03', 'ArrowDown'), '2026-12-10');
  assert.equal(nextFocus('2026-12-03', 'ArrowUp'), '2026-11-26');
  assert.equal(nextFocus('2026-12-03', 'Home'), '2026-11-30');
  assert.equal(nextFocus('2026-12-03', 'End'), '2026-12-06');
  assert.equal(nextFocus('2026-12-31', 'PageDown'), '2027-01-31');
  assert.equal(nextFocus('2027-01-31', 'PageDown'), '2027-02-28', 'the last day of a shorter month');
  assert.equal(nextFocus('2026-12-03', 'PageUp'), '2026-11-03');
  assert.equal(nextFocus('2026-12-03', 'Enter'), null);
});

test('the line under the calendar says what is on the day picked and what to mind', () => {
  const byDate = workoutsByDate(PLAN);
  const today = '2026-11-29';
  assert.deepEqual(moveSummary(PLAN, byDate, EASY, '2026-12-02', today), { day: 'Wed 2 Dec', planned: [], warning: '', past: false });
  assert.deepEqual(moveSummary(PLAN, byDate, EASY, '2026-12-01', today).planned, ['Tempo run · 7 km']);
  assert.deepEqual(moveSummary(PLAN, byDate, LONG, '2026-12-02', today).warning,
    'Tempo run is the day before: two key sessions in a row');
  assert.equal(moveSummary(PLAN, byDate, EASY, '2026-11-26', today).past, true, 'a day gone by: what he ran then will count');
  assert.equal(moveSummary(PLAN, byDate, EASY, null, today), null);
});
