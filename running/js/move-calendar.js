// The calendar a session is moved with (drawn by js/views/move-dialog.js). Pure: dates are
// 'YYYY-MM-DD' strings in UTC as everywhere in the app, `plan` is the /api/plan document, and
// nothing here touches the DOM. A session can move to any day of the plan before the race, ahead
// or back; the server checks the same (workoutAction in functions/src/service.js).
import { addDays, mondayOf, toISODate, formatDate, workoutAmount } from './format.js';

const RUNS = new Set(['run', 'race']);
const isKeyRun = (w) => !!w.key && RUNS.has(w.sport);

/** The month `n` months from 'YYYY-MM'. */
export function shiftMonth(month, n) {
  const [y, m] = month.split('-').map(Number);
  return toISODate(new Date(Date.UTC(y, m - 1 + n, 1))).slice(0, 7);
}

/** 'YYYY-MM' as whole weeks from Monday: [[{ date, inMonth }, …7], …]. */
export function monthWeeks(month) {
  const last = addDays(`${shiftMonth(month, 1)}-01`, -1);
  const weeks = [];
  for (let monday = mondayOf(`${month}-01`); monday <= last; monday = addDays(monday, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, i) => {
      const date = addDays(monday, i);
      return { date, inMonth: date.slice(0, 7) === month };
    }));
  }
  return weeks;
}

/** The first and last month holding a day a session can move to: the plan's start to the day before the race. */
export function monthBounds(plan) {
  return { min: plan.startDate.slice(0, 7), max: addDays(plan.raceDate, -1).slice(0, 7) };
}

/** What is planned on each date, rest days left out (an empty day is what rest looks like here). */
export function workoutsByDate(plan) {
  const byDate = new Map();
  for (const week of plan.weeks || []) {
    for (const w of week.workouts || []) {
      if (w.sport === 'rest') continue;
      if (!byDate.has(w.date)) byDate.set(w.date, []);
      byDate.get(w.date).push(w);
    }
  }
  return byDate;
}

/** Why `date` cannot take the session `w`, or '' when it can. */
export function moveBlock(plan, w, date) {
  if (w.sport === 'race' && w.date === plan.raceDate) return 'The race moves with its date in Settings';
  if (date === w.date) return 'The session is on this day now';
  if (date < plan.startDate) return 'Before the plan starts';
  if (date === plan.raceDate) return 'Race day';
  if (date > plan.raceDate) return 'After the race';
  return '';
}

/**
 * Another key run on the day before or after `date`, when `w` is a key run itself: the plan never
 * puts two in a row, and the coach may not either. Bobby may; the calendar only says so.
 */
export function keyNeighbour(byDate, w, date) {
  if (!isKeyRun(w)) return null;
  for (const [day, when] of [[addDays(date, -1), 'the day before'], [addDays(date, 1), 'the day after']]) {
    const other = (byDate.get(day) || []).find((x) => x.id !== w.id && isKeyRun(x));
    if (other) return { workout: other, when };
  }
  return null;
}

/** The sessions of a day other than the one being moved. */
const othersOn = (byDate, w, date) => (byDate.get(date) || []).filter((x) => x.id !== w.id);
const sessionLine = (x) => [x.title, workoutAmount(x)].filter(Boolean).join(' · ');

/** A day as a screen reader hears it: 'Tuesday 1 December: Tempo run 7 km, key session'. */
export function dayLabel(plan, byDate, w, date, today) {
  const head = `${date === today ? 'Today, ' : ''}${formatDate(date, { long: true })}`;
  if (date === w.date) return `${head}: the session is on this day now`;
  const planned = othersOn(byDate, w, date).map((x) => `${[x.title, workoutAmount(x)].filter(Boolean).join(' ')}${x.key ? ', key session' : ''}`);
  const block = moveBlock(plan, w, date);
  return `${head}: ${planned.length ? planned.join('; ') : 'nothing planned'}${block ? `. ${block}` : ''}`;
}

const STEP = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/** The date a key moves the focus to from `date`, or null for a key the calendar does not use. */
export function nextFocus(date, key) {
  if (key in STEP) return addDays(date, STEP[key]);
  if (key === 'Home') return mondayOf(date);
  if (key === 'End') return addDays(mondayOf(date), 6);
  if (key === 'PageUp' || key === 'PageDown') {
    const month = shiftMonth(date.slice(0, 7), key === 'PageUp' ? -1 : 1);
    const lastDay = addDays(`${shiftMonth(month, 1)}-01`, -1);
    const day = `${month}-${date.slice(8)}`; // the same day of the month, or the month's last day
    return day <= lastDay ? day : lastDay;
  }
  return null;
}

/** What the line under the calendar says about the day picked, or null before one is. */
export function moveSummary(plan, byDate, w, date, today) {
  if (!date) return null;
  const near = keyNeighbour(byDate, w, date);
  return {
    day: formatDate(date),
    planned: othersOn(byDate, w, date).map(sessionLine),
    warning: near ? `${near.workout.title} is ${near.when}: two key sessions in a row` : '',
    past: date < today,
  };
}
