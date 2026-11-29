// On a phone each section of the Coach page shows only its latest item, with a button to see the
// rest (Bobby, 2026-11-29: the page had grown far too long). The desk shows everything. No DOM.
import { html } from './dom.js';

/**
 * The items a section shows: all of them when open, else the latest one. `newestFirst` says which
 * end that is (reviews, proposals and plan changes come newest first; messages and notes oldest first).
 */
export function foldItems(items, { open, newestFirst = true }) {
  const list = items || [];
  if (open || list.length <= 1) return { shown: list, hidden: 0 };
  return { shown: newestFirst ? list.slice(0, 1) : list.slice(-1), hidden: list.length - 1 };
}

/**
 * What the button under a section says: 'Show 6 earlier reviews', or 'Show only the latest review'
 * once open; '' when there is nothing to fold. `words`: { one, many, more?, latest? } (`more` for
 * lists that are not in time order, `latest` for a closing line of its own).
 */
export function foldLabel({ hidden, open, total }, { one, many, more = false, latest }) {
  if (total <= 1) return '';
  if (open) return latest || `Show only the latest ${one}`;
  return hidden ? `Show ${hidden} ${more ? 'more' : 'earlier'} ${hidden === 1 ? one : many}` : '';
}

/** The button under a section that opens or folds it ('' when there is nothing to fold). */
export function foldButton(name, state, words) {
  const label = foldLabel(state, words);
  return label ? html`<button type="button" class="btn btn--quiet fold-toggle" data-fold="${name}" aria-expanded="${state.open ? 'true' : 'false'}">${label}</button>` : '';
}
