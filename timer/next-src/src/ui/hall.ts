// What stands on the page while somebody is in the hall: the touch on the doors, the name of the
// window in front, the row of small windows, and the finger that turns the hall.
import type { Where } from '../hall/visit.ts';
import { byId, whenChanged } from './page.ts';
import { Swipe } from './swipe.ts';

export interface HallActions {
  knock(): void;
  skip(): void;
  enter(): void;
  turn(by: number): void;
  go(index: number): void;
  drag(by: number): void;
  letGo(speed: number): void;
}
export interface WindowText { readonly id: string; readonly name: string; readonly line: string }

const EDGE = 0.2;                            // a tap this close to the side of the screen is meant for the next window

/** One window is about this wide on the screen. */
const windowWidth = (): number => Math.min(innerWidth * 0.75, innerHeight * 0.8);

function connectGlass(glass: HTMLElement, actions: HallActions): void {
  const swipe = new Swipe(windowWidth());
  let swiped = false;
  glass.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    swiped = false; swipe.width = windowWidth(); swipe.down(e.clientX, e.timeStamp);
  });
  glass.addEventListener('pointermove', e => {
    if (!e.isPrimary) return;
    const by = swipe.move(e.clientX, e.timeStamp);
    if (by === 0) return;
    if (!swiped) { swiped = true; glass.setPointerCapture(e.pointerId); }
    actions.drag(by);
  });
  const end = (e: PointerEvent): void => {
    if (!e.isPrimary) return;
    const how = swipe.up(e.timeStamp);
    if (how && 'speed' in how) actions.letGo(how.speed);
  };
  glass.addEventListener('pointerup', end);
  glass.addEventListener('pointercancel', end);
  glass.addEventListener('contextmenu', e => e.preventDefault());
  glass.addEventListener('click', e => {
    if (swiped && e.detail !== 0) { swiped = false; return; }
    const x = e.clientX / innerWidth;
    if (e.detail !== 0 && x < EDGE) actions.turn(-1);
    else if (e.detail !== 0 && x > 1 - EDGE) actions.turn(1);
    else actions.enter();
  });
}

function smallWindow({ name }: WindowText, k: number, count: number, go: (k: number) => void): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button'; b.setAttribute('aria-label', name);
  b.style.setProperty('--at', String(count > 1 ? k / (count - 1) : 0)); b.style.setProperty('--count', String(count));
  b.append(document.createElement('i'));
  b.addEventListener('click', () => go(k));
  return b;
}

export function createHallPage(windows: readonly WindowText[], actions: HallActions) {
  const { body } = document, glass = byId('glass'), row = byId('row'), name = byId('window-name'), line = byId('window-line'), plate = byId('plate'), news = byId('news');
  let where: Where = 'away';
  row.append(...windows.map((w, k) => smallWindow(w, k, windows.length, actions.go)));
  byId('knock').addEventListener('click', actions.knock);
  byId('skip').addEventListener('click', actions.skip);
  connectGlass(glass, actions);
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && (where === 'door' || where === 'film')) actions.skip();
    if (where !== 'hall' || e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;       // Alt and an arrow is the browser's way back
    e.preventDefault();
    actions.turn(e.key === 'ArrowRight' ? 1 : -1);
  });

  const showFront = whenChanged<number>((k, before) => {
    const { name: title, line: words } = windows[k]!;
    name.textContent = title; line.textContent = words;
    glass.setAttribute('aria-label', `Enter ${title}. ${words}`);
    [...row.children].forEach((b, i) => { if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (before === undefined) return;
    if (where === 'hall') news.textContent = `${title}, window ${k + 1} of ${windows.length}`;
    plate.classList.remove('new');
    void plate.offsetWidth;                  // starts the animation again
    plate.classList.add('new');
  });
  const showWhere = whenChanged<Where>((next, before) => {
    where = next;
    if (next === 'away') delete body.dataset['hall']; else body.dataset['hall'] = next;
    if (next === 'film') byId('skip').focus({ preventScroll: true });
    if (next === 'hall' && before) glass.focus({ preventScroll: true });
    if (next === 'away' && before) byId('start').focus({ preventScroll: true });
  });
  return { show(next: Where, front: number): void { showWhere(next); showFront(front); } };
}
