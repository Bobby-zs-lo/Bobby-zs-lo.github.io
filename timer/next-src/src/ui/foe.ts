// In a world with a fight: the health of the giant, in ten pieces, and how many
// blows have landed. Both go one step further with every full second.
import type { Texts } from './screen.ts';
import { byId, whenChanged } from './page.ts';

const PARTS = 10;
/** What is shown after so many full seconds. `parts` are the tenths of its health that are left, also when only a little of one is. */
export function foeAt(second: number, seconds: number, over: boolean): { readonly left: number; readonly parts: number; readonly label: string } {
  const left = Math.max(0, 1 - second / seconds);
  return { left, parts: left > 0 ? Math.ceil(left * PARTS - 1e-9) : 0, label: over ? 'final hit!' : second === 1 ? 'hit' : 'hits' };
}
export function createFoe() {
  const box = byId('foe'), bar = byId('health'), name = byId('foe-name'), rank = byId('foe-rank'), hits = byId('hits'), count = hits.querySelector('b')!, label = hits.querySelector('span')!;
  let foe: Texts['foe'];

  const showLeft = whenChanged<number>(left => { bar.style.setProperty('--left', left.toFixed(4)); });
  const tellLeft = whenChanged<number>(parts => { bar.setAttribute('aria-label', parts > 0 ? `${foe?.name}: ${parts * 100 / PARTS} percent of its health left` : `${foe?.name} is defeated`); });
  const showHits = whenChanged<number>(landed => {
    count.textContent = String(landed);
    hits.classList.remove('new');
    if (landed === 0) return;
    void hits.offsetWidth;                          // starts the animation again
    hits.classList.add('new');
  });
  const showOver = whenChanged<boolean>(over => {
    rank.textContent = (over ? foe?.beaten : foe?.rank) ?? '';
    hits.toggleAttribute('data-last', over);
  });
  const showLabel = whenChanged<string>(text => { label.textContent = text; });

  return {
    showWorld(next: Texts['foe']): void {
      foe = next;
      box.hidden = hits.hidden = !next;
      name.textContent = next?.name ?? '';
      rank.textContent = next?.rank ?? '';
    },
    show(second: number, seconds: number, over: boolean): void {
      if (!foe) return;
      const { left, parts, label } = foeAt(second, seconds, over);
      showLeft(left); tellLeft(parts); showHits(second); showOver(over); showLabel(label);
    },
  };
}
