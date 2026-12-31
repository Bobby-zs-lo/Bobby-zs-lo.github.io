// Everything on top of the picture: the clock, the chapter, the lamps and the buttons.
// `show` may be called for every picture; the page is only touched when something changed.
import type { Phase } from '../app/play.ts';
import { QUICK_PICKS } from '../app/settings.ts';
import { createFoe } from './foe.ts';
import { byId, whenChanged } from './page.ts';
import { onHold, onRepeat } from './press.ts';

export interface Face {
  readonly phase: Phase;
  readonly clock: string;
  readonly chapter: number;
  /** The last ten seconds. */
  readonly soon: boolean;
  /** Full seconds since the start, and how many there are: every one of them is a blow. */
  readonly second: number;
  readonly seconds: number;
  /** How many times faster than a clock the timer runs. */
  readonly rate: number;
  readonly canHurry: boolean;
}
export interface Actions {
  start(): void;
  /** Pause, continue or again, whichever fits now. */
  main(): void;
  /** The next speed. */
  fast(): void;
  home(): void;
  sound(): void;
  step(by: number): void;
  pick(minutes: number): void;
  /** Back to the hall, to choose another window. */
  hall(): void;
}
/** What the present world says. */
export interface Texts {
  readonly id: string;
  readonly name: string;
  readonly chapters: readonly { readonly name: string }[];
  readonly finished: string;
  readonly allDone: string;
  readonly foe?: { readonly name: string; readonly rank: string; readonly beaten: string };
  readonly look?: 'night';
  readonly sky: string;
}

const HINT_MS = 1_400;
/** How long the veil takes to cover the picture. */
export const VEIL_MS = 330;
const MAIN: Record<Phase, readonly [icon: string, label: string]> = {
  ready: ['pause', 'Pause'], working: ['pause', 'Pause'], paused: ['play', 'Continue'], finale: ['again', 'Again'],
};

function setIcon(button: HTMLElement, icon: string, label: string): void {
  button.querySelector('use')?.setAttribute('href', `#i-${icon}`);
  button.setAttribute('aria-label', label);
}
/** Every digit gets the same width, so the clock does not wobble. */
function digits(text: string): HTMLElement[] {
  return [...text].map(c => { const s = document.createElement('span'); s.className = c === ':' ? 'colon' : 'digit'; s.textContent = c; return s; });
}

function pickButtons(actions: Actions): HTMLButtonElement[] {
  return QUICK_PICKS.map(m => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = String(m); b.setAttribute('aria-label', `${m} ${m === 1 ? 'minute' : 'minutes'}`);
    b.addEventListener('click', () => actions.pick(m));
    return b;
  });
}

function connect(actions: Actions, phase: () => Phase): void {
  const hint = byId('hint');
  let hintTimer = 0;
  byId<HTMLFormElement>('chooser').addEventListener('submit', e => { e.preventDefault(); if (phase() === 'ready') actions.start(); });
  onRepeat(byId('less'), () => actions.step(-1));
  onRepeat(byId('more'), () => actions.step(1));
  byId('windows').addEventListener('click', () => actions.hall());
  byId('main').addEventListener('click', () => actions.main());
  byId('fast').addEventListener('click', () => actions.fast());
  byId('sound').addEventListener('click', () => actions.sound());
  onHold(byId('home'), () => phase() === 'working' || phase() === 'paused', () => actions.home(), () => {
    hint.classList.add('shown');
    clearTimeout(hintTimer);
    hintTimer = window.setTimeout(() => hint.classList.remove('shown'), HINT_MS);
  });
}

export function createScreen(first: Texts, actions: Actions) {
  const time = byId('time'), chapter = byId('chapter'), lamps = byId('lamps'), news = byId('news');
  const home = byId('home'), main = byId('main'), sound = byId('sound'), fast = byId<HTMLButtonElement>('fast'), minutes = byId<HTMLOutputElement>('minutes'), unit = byId('unit'), picks = byId('picks');
  const world = byId('world'), windows = byId('windows'), browser = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const foe = createFoe();
  let phase: Phase = 'ready', texts = first, veils = 0;

  picks.append(...pickButtons(actions));
  connect(actions, () => phase);

  const showPhase = whenChanged<Phase>((next, before) => {
    phase = next;
    document.body.dataset['phase'] = next;
    setIcon(main, ...MAIN[next]);
    home.setAttribute('aria-label', next === 'finale' ? 'Choose a new time' : 'Stop and choose a new time');
    if (next === 'finale') news.textContent = `Time's up! ${texts.finished}`;
    if (next === 'paused') news.textContent = 'Paused';
    if (next === 'working' && before) main.focus({ preventScroll: true });       // the Start button is gone now
    if (next === 'ready' && before) byId('start').focus({ preventScroll: true });
  });
  const showClock = whenChanged<string>(text => { time.replaceChildren(...(text.includes(':') ? digits(text) : [text])); });
  const lightLamps = (at: number): void => {
    [...lamps.children].forEach((lamp, k) => { lamp.className = k < at ? 'lit' : k === at ? 'here' : ''; });
    lamps.setAttribute('aria-label', at >= texts.chapters.length ? texts.allDone : `Part ${at + 1} of ${texts.chapters.length}`);
  };
  let showLamps = whenChanged(lightLamps);
  const showName = whenChanged<string>((text, before) => {
    chapter.textContent = text;
    if (before === undefined) return;
    chapter.classList.remove('new');
    void chapter.offsetWidth;                       // starts the animation again
    chapter.classList.add('new');
  });
  /** Not in fast forward: names that follow each other this quickly cannot be read out. */
  const tellPart = whenChanged<number>(at => { if (phase === 'working' && !fast.hasAttribute('data-on')) news.textContent = texts.chapters[at]?.name ?? ''; });
  const showSoon = whenChanged<boolean>(soon => { document.body.toggleAttribute('data-soon', soon); });

  const showRate = whenChanged<number>((rate, before) => {
    byId('rate').textContent = rate > 1 ? `×${rate}` : '';
    fast.toggleAttribute('data-on', rate > 1);
    fast.setAttribute('aria-label', rate > 1 ? `Fast forward, now ${rate} times as fast` : 'Fast forward');
    if (before !== undefined && phase !== 'ready') news.textContent = rate > 1 ? `${rate} times as fast` : 'Normal speed';
  });
  const allowFast = whenChanged<boolean>(can => {
    if (!can && document.activeElement === fast) main.focus({ preventScroll: true });       // a button that is switched off loses the focus
    fast.disabled = !can;
  });

  /** What the browser shows around the page. */
  function nameTab(title: string, color: string): void { document.title = title; if (browser) browser.content = color; }
  function showWorld(next: Texts): void {
    texts = next;
    document.body.dataset['world'] = next.id;
    if (next.look) document.body.dataset['look'] = next.look; else delete document.body.dataset['look'];
    nameTab(`${next.name} · Pixel Timer`, next.sky);
    world.textContent = next.name;
    windows.setAttribute('aria-label', `${next.name}. Choose another window`);
    lamps.replaceChildren(...next.chapters.map(() => document.createElement('i')));
    showLamps = whenChanged(lightLamps);
    lamps.hidden = next.foe !== undefined;
    foe.showWorld(next.foe);
  }
  showWorld(first);

  return {
    showWorld, nameTab,
    show(face: Face): void {
      const over = face.phase === 'finale';
      showPhase(face.phase);
      showClock(over ? "Time's up!" : face.clock);
      showName(over ? texts.finished : face.phase === 'paused' ? 'Paused' : texts.chapters[face.chapter]?.name ?? '');
      showLamps(over ? texts.chapters.length : face.chapter);
      foe.show(face.second, face.seconds, over);
      tellPart(face.chapter);
      showSoon(face.soon);
      showRate(face.rate);
      allowFast(face.canHurry);
    },
    showMinutes(value: number): void {
      minutes.value = String(value);
      unit.textContent = value === 1 ? 'minute' : 'minutes';
      [...picks.children].forEach((b, k) => { b.setAttribute('aria-pressed', String(QUICK_PICKS[k] === value)); });
    },
    showSound(muted: boolean): void { setIcon(sound, muted ? 'quiet' : 'sound', muted ? 'Turn the sound on' : 'Turn the sound off'); },
    /** Covers the picture while it changes to a very different one, with the sky of the world or with light. Opens again when `change` is done. */
    veil(change: () => void | Promise<void>, made: 'sky' | 'light' = 'sky'): void {
      const round = ++veils;
      document.body.dataset['veiled'] = made;
      setTimeout(async () => {
        await change();
        if (round === veils) requestAnimationFrame(() => { delete document.body.dataset['veiled']; });
      }, VEIL_MS);
    },
    loaded(): void { delete document.body.dataset['loading']; },
    /** Says what is wrong, or nothing any more. */
    trouble(text: string): void { const box = byId('trouble'); box.textContent = text; box.hidden = text === ''; },
  };
}
