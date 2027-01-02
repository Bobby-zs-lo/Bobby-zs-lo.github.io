// All worlds of the app, in the order of the windows in the hall. What a world needs
// before it is shown stands here; its scene is loaded when somebody opens it.
import { angelMusic } from './angel/music.ts';
import { CHAPTERS as SONG } from './angel/story.ts';
import type { Score } from './audio/score.ts';
import { castleMusic } from './castle/music.ts';
import { BUILT_AT, castlePlan } from './castle/plan.ts';
import { diveMusic } from './dive/music.ts';
import { CHAPTERS as DEPTHS } from './dive/story.ts';
import { duelMusic } from './duel/music.ts';
import { CHAPTERS as BATTLE } from './duel/story.ts';
import { hoardMusic } from './hoard/music.ts';
import { CHAPTERS as NIGHT } from './hoard/story.ts';
import { larderMusic } from './larder/music.ts';
import { CHAPTERS as EVENING } from './larder/story.ts';
import { magpieMusic } from './magpie/music.ts';
import { CHAPTERS as CROSSING } from './magpie/story.ts';
import type { Scenery } from './render/stage.ts';
import { riderMusic } from './rider/music.ts';
import { CHAPTERS as AGES } from './rider/story.ts';
import { starMusic } from './star/music.ts';
import { CHAPTERS as LIFE } from './star/story.ts';

/** Name and rank, and what stands in the place of the rank after zero. */
export interface Foe { readonly name: string; readonly rank: string; readonly beaten: string }
export interface World {
  /** Also the name of its style (body[data-world]) and of its model file. */
  readonly id: string;
  readonly name: string;
  /** Stands under the name in the hall of windows. */
  readonly line: string;
  readonly chapters: readonly { readonly name: string; readonly start: number }[];
  /** What is said under "Time's up!", and what a screen reader hears when all lamps are lit. */
  readonly finished: string;
  readonly allDone: string;
  /** In a world with a fight: whom the timer brings down. Their health takes the place of the lamps. */
  readonly foe?: Foe;
  /** Night, gold and serifs, or the bright look when left out. */
  readonly look?: 'night';
  /** Colour of the browser around the page. */
  readonly sky: string;
  music(durationMs: number): Score;
  open(modelFile: ArrayBuffer): Promise<Scenery>;
}

function castle(): World {
  const plan = castlePlan(), chapterStarts = plan.chapters.map(c => c.start), landings = plan.stones.map(s => s.birth).toSorted((a, b) => a - b);
  return {
    id: 'castle', name: 'The Castle', line: 'Stone by stone, to the flags', chapters: plan.chapters, finished: 'The castle is finished', allDone: 'All parts are built', sky: '#4db4f0',
    music: durationMs => castleMusic({ durationMs, chapterStarts, landings, hammerUntil: BUILT_AT }),
    open: async file => (await import('./castle/scene/world.ts')).createCastle(file, { plan }),
  };
}
const hoard: World = {
  id: 'hoard', name: 'The Hoard', line: 'The dragon sleeps. For now.', chapters: NIGHT, finished: 'The Dragon Wakes', allDone: 'The night is over', sky: '#0a1033', look: 'night',
  music: hoardMusic,
  open: async file => (await import('./hoard/scene/world.ts')).createHoard(file),
};

const dive: World = {
  id: 'dive', name: 'The Dive', line: 'Something sleeps at the bottom', chapters: DEPTHS, finished: 'Barcarole Wakes', allDone: 'All ten seals are lit', sky: '#1a58a8', look: 'night',
  music: diveMusic,
  open: async file => (await import('./dive/scene/world.ts')).createDive(file),
};

const larder: World = {
  id: 'larder', name: 'The Larder', line: 'Every empty box becomes a bed', chapters: EVENING, finished: 'The Great Cheese', allDone: 'The larder is empty and everyone is in bed', sky: '#3a94de',
  music: larderMusic,
  open: async file => (await import('./larder/scene/world.ts')).createLarder(file),
};

const magpie: World = {
  id: 'magpie', name: 'The Magpie Bridge', line: 'Two lovers, one bridge of wings', chapters: CROSSING, finished: 'Together Again', allDone: 'All ten lotus lamps are lit', sky: '#101a5c', look: 'night',
  music: magpieMusic,
  open: async file => (await import('./magpie/scene/world.ts')).createMagpie(file),
};

const star: World = {
  id: 'star', name: 'The Star Keeper', line: 'One keeper, one star, one life', chapters: LIFE, finished: 'A New Star', allDone: 'All ten gems are lit', sky: '#070d33', look: 'night',
  music: starMusic,
  open: async file => (await import('./star/scene/world.ts')).createStar(file),
};

const duel: World = {
  id: 'duel', name: 'The Rift Warden', line: 'A giant falls, blow by blow', chapters: BATTLE, finished: 'The Sky Is Cut in Two', allDone: 'The warden is defeated', sky: '#1e1858', look: 'night',
  foe: { name: 'Vharok', rank: 'Warden of the Rift', beaten: 'defeated' },
  music: duelMusic,
  open: async file => (await import('./duel/scene/world.ts')).createDuel(file),
};

const angel: World = {
  id: 'angel', name: 'The Angel Mech', line: 'A song sets it free', chapters: SONG, finished: 'Aurivane Takes Wing', allDone: 'All ten jewels are lit', sky: '#081538', look: 'night',
  music: angelMusic,
  open: async file => (await import('./angel/scene/world.ts')).createAngel(file),
};

const rider: World = {
  id: 'rider', name: 'The Hour Rider', line: 'A race back to the first star', chapters: AGES, finished: 'The First Star', allDone: 'All ten ages lie behind the rider', sky: '#1a0f4a', look: 'night',
  music: riderMusic,
  open: async file => (await import('./rider/scene/world.ts')).createRider(file),
};

export const WORLDS: readonly World[] = [castle(), hoard, dive, larder, magpie, star, duel, angel, rider];
export const isWorld = (id: string): boolean => WORLDS.some(w => w.id === id);
export const worldOf = (id: string): World => WORLDS.find(w => w.id === id) ?? WORLDS[0]!;
