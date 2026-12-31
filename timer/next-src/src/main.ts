// Puts the parts together: the timer, the picture, the sound and the buttons.
import { createPlayer } from './audio/player.ts';
import type { Moment } from './audio/sequence.ts';
import { Play } from './app/play.ts';
import { createReadout } from './app/readout.ts';
import { readSettings, saveSettings, stepMinutes, type Settings } from './app/settings.ts';
import { openStorage } from './app/storage.ts';
import { createTheatre, LONGEST_LOAD_MS, type Theatre } from './app/theatre.ts';
import { browserScreen, createWakeLock } from './app/wake.ts';
import { clockText } from './core/clock.ts';
import { SECOND_MS } from './core/pace.ts';
import { createSchedule, type Schedule } from './core/schedule.ts';
import { ENTERING, hallMusic, KNOCK, windowNote } from './hall/music.ts';
import { hallOf } from './hall/open.ts';
import { ENTER_MS, Visit } from './hall/visit.ts';
import { startQuality, stepQuality } from './render/quality.ts';
import { createStage, type Stage } from './render/stage.ts';
import { createHallPage } from './ui/hall.ts';
import { createScreen, VEIL_MS } from './ui/screen.ts';
import { isWorld, worldOf, WORLDS, type World } from './worlds.ts';

const MINUTE_MS = 60_000;
const AWAKE_AFTER_MS = 180_000;              // how long the screen stays on after zero
const HUSH_AFTER_MS = 1_000;                  // from then on any touch stops the alarm
const FIRST_FRAME_MS = 16;
const LOOKED_MS = 900;                        // whoever looks at a window this long probably enters: fetch its world
const HALL_SKY = '#0a0a26';

const storage = openStorage(() => localStorage), still = matchMedia('(prefers-reduced-motion: reduce)');
let settings: Settings = readSettings(storage);
const play = new Play({ storage, worldId: worldOf(settings.world).id, isWorld });
let world: World = worldOf(play.worldId);
const visit = new Visit({ count: WORLDS.length, calm: () => still.matches }), hall = hallOf(visit, WORLDS.map(w => w.id)), hallSong = hallMusic();
let stage: Stage | null = null, theatre: Theatre | null = null;
/** A timer is heard in a hidden tab too, for its alarm. The hall is only heard by those who see it. */
function heard(): Moment {
  if (visit.where === 'away') return play.moment();
  const hallNow = visit.sound();
  return { ...hallNow, playing: hallNow.playing && !document.hidden };
}
const sound = createPlayer(heard, () => document.hidden);
const awake = createWakeLock(browserScreen);
let schedule: Schedule = createSchedule(MINUTE_MS, { chapterStarts: world.chapters.map(c => c.start) });

function prepare(): void {
  const { durationMs } = play.view();
  schedule = createSchedule(durationMs, { chapterStarts: world.chapters.map(c => c.start) });
  sound.setScore(visit.where === 'away' ? world.music(durationMs) : hallSong);
}
function remember(change: Partial<Settings>): void {
  settings = { ...settings, ...change };
  saveSettings(storage, settings);
}
function choose(minutes: number): void {
  remember({ minutes });
  play.choose(minutes * MINUTE_MS);
  screen.showMinutes(minutes);
  sound.tap();
}

// ── the hall ────────────────────────────────────────────────────────────────
function visitHall(film: boolean): void {
  visit.come(WORLDS.indexOf(world), { film });
  screen.nameTab('Pixel Timer', HALL_SKY);
  sound.setScore(hallSong);
}
/** Through the window in front. The panes part, and behind the light stands the world. */
function enterWorld(): void {
  if (!visit.enter()) return;
  world = WORLDS[visit.front]!;
  theatre?.ahead(world);
  play.enter(world.id);
  remember({ world: world.id });
  screen.showWorld(world);
  sound.cue(ENTERING);
  setTimeout(() => screen.veil(() => { visit.leave(); prepare(); return showScene(); }, 'light'), still.matches ? 0 : ENTER_MS - VEIL_MS);
}
const hallPage = createHallPage(WORLDS, {
  knock() { visit.knock(); sound.cue(KNOCK); },
  skip() { visit.skip(); sound.tap(); },
  enter: enterWorld,
  turn(by) { visit.turn(by); },
  go(index) { visit.go(index); },
  drag(by) { visit.drag(by); },
  letGo(speed) { visit.letGo(speed); },
});
let looked = { front: -1, since: 0 };
function showHall(now: number): void {
  const { where, front } = visit;
  hallPage.show(where, front);
  if (where === 'away') { looked = { front: -1, since: 0 }; return; }
  if (front !== looked.front) { if (where === 'hall' && looked.front >= 0) sound.cue(windowNote(front)); looked = { front, since: now }; }
  else if (isHallUp && now - looked.since > LOOKED_MS) theatre?.ahead(WORLDS[front]!);
}

const screen = createScreen(world, {
  start() { prepare(); play.start(); },
  main() {
    const { phase } = play;
    if (phase === 'working') play.pause();
    else if (phase === 'paused') play.start();
    else if (phase === 'finale') screen.veil(() => { play.again(); return showScene(); });
    sound.tap();
  },
  fast() { play.faster(); sound.tap(); },
  home() { screen.veil(() => { play.home(); play.choose(settings.minutes * MINUTE_MS); return showScene(); }); sound.tap(); },
  sound() { remember({ muted: !settings.muted }); sound.setMuted(settings.muted); screen.showSound(settings.muted); },
  step(by) { choose(stepMinutes(settings.minutes, by)); },
  pick(minutes) { choose(minutes); },
  // Whoever was quicker than the veil and pressed Start stays with the timer.
  hall() { screen.veil(() => { if (play.phase === 'ready') visitHall(false); return showScene(); }); sound.tap(); },
});

// ── drawing ─────────────────────────────────────────────────────────────────
let quality = startQuality(), last = 0, isHallUp = false;
const isPhoneTest = import.meta.env.MODE === 'phone';
const readout = isPhoneTest || new URLSearchParams(location.search).has('facts') ? createReadout() : null;

function draw(now: number): void {
  requestAnimationFrame(draw);
  const frameMs = last ? Math.max(0, now - last) : FIRST_FRAME_MS;
  last = now;
  play.frame(frameMs);
  showHall(now);
  const view = play.view();
  screen.show({ phase: view.phase, clock: clockText(view.remainingMs), chapter: schedule.chapterAt(view.progress), soon: view.phase === 'working' && schedule.isBuildUp(view.elapsedMs), second: Math.floor(view.elapsedMs / SECOND_MS), seconds: view.durationMs / SECOND_MS, rate: view.rate, canHurry: play.canHurry() });
  awake.want(view.phase === 'working' || (view.phase === 'finale' && view.finaleMs < AWAKE_AFTER_MS));
  if (!stage) return;
  stage.render({ ...view, calm: still.matches });
  const next = stepQuality(quality, frameMs);
  if (next.level !== quality.level) stage.setLevel(next.level);
  quality = next;
  readout?.(frameMs, quality.level);
}

function openStage(): void {
  const canvas = document.getElementById('stage') as HTMLCanvasElement, made = createStage(canvas);
  const fit = () => made.resize(innerWidth, innerHeight, devicePixelRatio);
  addEventListener('resize', fit);
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());      // asks the browser to give the picture back
  fit();
  stage = made;
  theatre = createTheatre(made, async address => {
    const answer = await fetch(new URL(address, document.baseURI), { signal: AbortSignal.timeout(LONGEST_LOAD_MS) });
    if (!answer.ok) throw new Error(`${address} did not load (${answer.status})`);
    return answer.arrayBuffer();
  });
}
/** Brings the hall or the present world on the stage, or waits for it when it is on its way. The timer works without a picture. */
async function showScene(): Promise<void> {
  const inHall = visit.where !== 'away', name = inHall ? 'the hall' : world.name;
  try {
    if (!stage) openStage();
    if (!await theatre?.show(inHall ? hall : world)) return;
    screen.trouble('');
    isHallUp = inHall;
  } catch (reason) {
    console.error(reason);
    isHallUp = false;
    visit.skip();                                          // no doors to touch: straight to the names of the windows
    screen.trouble(stage ? `The picture of ${name} did not arrive. The timer works. To try again, open this page once more.` : `This device cannot show the picture of ${name}, but the timer works.`);
  }
  screen.loaded();
}

// ── the page ────────────────────────────────────────────────────────────────
if (play.phase === 'ready') { play.choose(settings.minutes * MINUTE_MS); visitHall(!still.matches); }
prepare();
sound.setMuted(settings.muted);
screen.showSound(settings.muted);
screen.showMinutes(settings.minutes);
// A touch stops the alarm, but only one that could be heard: the first touch after opening the app turns the sound on instead.
for (const press of ['pointerdown', 'keydown'] as const) addEventListener(press, () => { if (sound.audible() && play.view().finaleMs > HUSH_AFTER_MS) play.hush(); }, { capture: true });
// Phones count a touch only when the finger lifts, so listen to both ends.
for (const press of ['pointerdown', 'pointerup', 'click', 'keydown'] as const) addEventListener(press, () => sound.unlock(), { capture: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { play.unhurry(); play.save(); return; }
  sound.resume();
  awake.look();
});
addEventListener('pagehide', () => play.save());
requestAnimationFrame(draw);
// The way to the doors begins when they can be seen.
void showScene().then(() => { if (visit.where === 'door') visitHall(!still.matches); });

if (import.meta.env.PROD && !isPhoneTest && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch((reason: unknown) => console.warn('Offline use is not available:', reason));
}
