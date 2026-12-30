// Two small helpers for everything that writes into the page.
export function byId<T extends Element = HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`The page has no element "${id}"`);
  return found as unknown as T;
}
/** Runs `apply` only when the value is another than last time. */
export function whenChanged<T>(apply: (value: T, before: T | undefined) => void): (value: T) => void {
  let last: T | undefined, first = true;
  return value => { if (!first && value === last) return; const before = last; first = false; last = value; apply(value, before); };
}
