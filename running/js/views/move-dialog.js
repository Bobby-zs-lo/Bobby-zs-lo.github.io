// Move… on a session (Today and the session page): a month calendar of the plan in a modal
// <dialog>, to pick any day before the race, ahead or back. Each day shows what is planned on it;
// the line under the calendar says what the day holds and warns of two key sessions in a row.
// Esc, Cancel and the backdrop close it without a move, and focus goes back to the Move… button.
// The calendar's logic is js/move-calendar.js; the server checks the day again.
import { html, raw, toString } from '../dom.js';
import { api } from '../api.js';
import { getPlan } from '../store.js';
import { toast, busy } from '../ui.js';
import { formatDate, formatMonth, dayShort, weekDates } from '../format.js';
import {
  shiftMonth, monthWeeks, monthBounds, workoutsByDate, moveBlock, dayLabel, nextFocus, moveSummary,
} from '../move-calendar.js';

const WEEKDAYS = weekDates('2026-11-30'); // a Monday: the column heads, Monday first
const MAX_MARKS = 3;

/** The small marks under a day's number: one for each session planned there. */
function marks(sessions) {
  const kind = (w) => (w.sport === 'race' ? 'race' : w.key && w.sport === 'run' ? 'key' : w.sport === 'run' ? 'run' : 'other');
  return html`<span class="mv-marks" aria-hidden="true">${sessions.slice(0, MAX_MARKS).map((w) => html`<i class="mv-mark mv-mark--${kind(w)}"></i>`)}</span>`;
}

function grid(s) {
  const head = WEEKDAYS.map((d) => html`<th scope="col" abbr="${formatDate(d, { long: true }).split(' ')[0]}">${dayShort(d).slice(0, 2)}</th>`);
  const rows = monthWeeks(s.month).map((week) => html`<tr>${week.map(({ date, inMonth }) => {
    if (!inMonth) return html`<td class="mv-out"></td>`;
    const blocked = moveBlock(s.plan, s.workout, date);
    const cls = ['mv-day',
      date === s.workout.date && 'is-now', date === s.today && 'is-today', date === s.picked && 'is-picked',
      date < s.today && 'is-past', blocked && date !== s.workout.date && 'is-blocked'].filter(Boolean).join(' ');
    const others = (s.byDate.get(date) || []).filter((w) => w.id !== s.workout.id);
    return html`<td><button type="button" class="${cls}" data-date="${date}" tabindex="${date === s.focus ? '0' : '-1'}"
      aria-pressed="${date === s.picked ? 'true' : 'false'}"${blocked ? raw(' aria-disabled="true"') : ''}${date === s.today ? raw(' aria-current="date"') : ''}
      aria-label="${dayLabel(s.plan, s.byDate, s.workout, date, s.today)}"><span class="mv-num">${Number(date.slice(8))}</span>${marks(others)}</button></td>`;
  })}</tr>`);
  return html`<table class="mv-cal" aria-labelledby="move-month"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

function summary(s) {
  const m = moveSummary(s.plan, s.byDate, s.workout, s.picked, s.today);
  if (!m) return html`<p class="muted">Pick a day, ahead or back. On a day gone by, a run you recorded that day counts for the session.</p>`;
  return html`<p><strong>${m.day}</strong> · ${m.planned.length ? `Also that day: ${m.planned.join(', ')}` : 'Nothing else planned'}</p>
    ${m.warning ? html`<p class="move-warn">${m.warning}</p>` : ''}
    ${m.past ? html`<p class="help">A day gone by: a run you recorded that day will count for the session.</p>` : ''}`;
}

function frame(s) {
  return html`<form method="dialog" class="move-frame">
    <header class="move-head">
      <p class="eyebrow">Move session</p>
      <h2 id="move-h">${s.workout.title}</h2>
      <p class="help">Now on ${formatDate(s.workout.date, { long: true })}</p>
    </header>
    <div class="mv-nav">
      <button type="button" class="icon-btn" data-month="-1" aria-label="Previous month">${raw('<span aria-hidden="true">‹</span>')}</button>
      <h3 class="mv-title" id="move-month" aria-live="polite"></h3>
      <button type="button" class="icon-btn" data-month="1" aria-label="Next month">${raw('<span aria-hidden="true">›</span>')}</button>
    </div>
    <div data-cal></div>
    <p class="mv-legend" aria-hidden="true"><span><i class="mv-mark mv-mark--key"></i>Key session</span><span><i class="mv-mark mv-mark--run"></i>Run</span><span><i class="mv-mark mv-mark--other"></i>Other</span><span><i class="mv-key-now"></i>Now</span></p>
    <div class="move-pick" aria-live="polite" data-summary></div>
    <div class="actions">
      <button type="submit" class="btn" value="">Cancel</button>
      <button type="button" class="btn btn--primary" data-confirm disabled>Move</button>
    </div>
  </form>`;
}

/** The day picked in the calendar, or null when it is closed without one. */
export function pickMoveDay({ workout, plan, today, opener }) {
  const bounds = monthBounds(plan);
  const clampMonth = (m) => (m < bounds.min ? bounds.min : m > bounds.max ? bounds.max : m);
  const s = { workout, plan, today, byDate: workoutsByDate(plan), picked: null, focus: workout.date, month: clampMonth(workout.date.slice(0, 7)) };
  if (s.focus.slice(0, 7) !== s.month) s.focus = `${s.month}-01`;

  const dlg = document.createElement('dialog');
  dlg.className = 'move-dlg';
  dlg.setAttribute('aria-labelledby', 'move-h');
  dlg.innerHTML = toString(frame(s));
  document.body.append(dlg);
  const $ = (sel) => dlg.querySelector(sel);
  const confirm = $('[data-confirm]');

  const draw = ({ focusDay = false } = {}) => {
    $('#move-month').textContent = formatMonth(s.month);
    $('[data-cal]').innerHTML = toString(grid(s));
    $('[data-summary]').innerHTML = toString(summary(s));
    $('[data-month="-1"]').disabled = s.month <= bounds.min;
    $('[data-month="1"]').disabled = s.month >= bounds.max;
    confirm.disabled = !s.picked;
    confirm.textContent = s.picked ? `Move to ${formatDate(s.picked)}` : 'Move';
    if (focusDay) $(`[data-date="${s.focus}"]`)?.focus();
  };

  const goTo = (date, opts) => {
    const month = date.slice(0, 7);
    if (month < bounds.min || month > bounds.max) return;
    s.month = month;
    s.focus = date;
    draw(opts);
  };

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) { dlg.close(''); return; } // the backdrop: the frame fills the dialog's box
    const day = e.target.closest('[data-date]');
    if (day && day.getAttribute('aria-disabled') !== 'true') {
      s.picked = day.dataset.date;
      goTo(s.picked, { focusDay: true });
      return;
    }
    const step = e.target.closest('[data-month]');
    if (step && !step.disabled) {
      const month = shiftMonth(s.month, Number(step.dataset.month));
      const day = `${month}-${s.focus.slice(8)}`;
      goTo(monthWeeks(month).flat().some((d) => d.date === day && d.inMonth) ? day : `${month}-01`);
      // At the first or last month the button is now disabled: focus goes to the calendar, not to the page.
      if (step.disabled) $(`[data-date="${s.focus}"]`)?.focus();
    }
  });
  $('[data-cal]').addEventListener('keydown', (e) => {
    const day = e.target.closest('[data-date]');
    const next = day && nextFocus(day.dataset.date, e.key);
    if (!next) return;
    e.preventDefault();
    goTo(next, { focusDay: true });
  });
  confirm.addEventListener('click', () => dlg.close(s.picked));

  // The phone's back button changes the page under a modal: the move is then given up.
  const leave = () => { if (dlg.open) dlg.close(''); };
  window.addEventListener('hashchange', leave);

  return new Promise((resolve) => {
    dlg.addEventListener('close', () => {
      window.removeEventListener('hashchange', leave);
      dlg.remove();
      if (opener && opener.isConnected) opener.focus();
      resolve(dlg.returnValue || null);
    }, { once: true });
    draw();
    dlg.showModal();
    $(`[data-date="${s.focus}"]`)?.focus();
  });
}

/**
 * Move… on `workout`: opens the calendar, moves the session to the day picked and says so.
 * Resolves to the moved workout, or null when nothing moved (closed, or refused: the toast says why).
 */
export async function moveSession(btn, workout, { today }) {
  let plan;
  try { plan = await getPlan(); } catch (e) { toast(e.message, { kind: 'error' }); return null; }
  const w = plan.weeks.flatMap((wk) => wk.workouts).find((x) => x.id === workout.id) || workout;
  if (w.sport === 'race' && w.date === plan.raceDate) {
    toast('The race moves with its date in Settings', { kind: 'info' });
    return null;
  }
  const toDate = await pickMoveDay({ workout: w, plan, today, opener: btn });
  if (!toDate) return null;
  return busy(btn, async () => {
    try {
      const res = await api.post(`/api/workouts/${encodeURIComponent(w.id)}/action`, { action: 'move', toDate });
      toast(`Moved to ${formatDate(toDate)}`, { kind: 'ok' });
      try { await getPlan({ force: true }); } catch { /* the next page read fetches it */ }
      return (res && res.workout) || { ...w, date: toDate };
    } catch (e) {
      toast(e.message, { kind: 'error' });
      return null;
    }
  });
}
