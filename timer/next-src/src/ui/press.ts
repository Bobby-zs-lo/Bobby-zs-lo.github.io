// Two kinds of long press: holding a button to confirm, and holding one to repeat it.

export const HOLD_MS = 900;
const REPEAT_AFTER_MS = 420, REPEAT_EVERY_MS = 95;

/** `needsHold` is asked at each press. Keyboards and screen readers cannot hold, so they confirm at once. */
export function onHold(button: HTMLElement, needsHold: () => boolean, done: () => void, tooShort: () => void): void {
  let timer = 0, handled = false;
  button.style.setProperty('--hold', `${HOLD_MS}ms`);

  function stop(): void { clearTimeout(timer); timer = 0; button.classList.remove('held'); }
  button.addEventListener('pointerdown', e => {
    handled = false;
    if (e.button !== 0 || !needsHold()) return;
    button.classList.add('held');
    timer = window.setTimeout(() => { stop(); handled = true; done(); }, HOLD_MS);
  });
  for (const end of ['pointerup', 'pointercancel', 'pointerleave'] as const) button.addEventListener(end, stop);
  button.addEventListener('contextmenu', e => e.preventDefault());
  button.addEventListener('click', e => {
    const wasHeld = handled && e.detail !== 0;      // a key press has no pointer before it
    handled = false;
    if (wasHeld) return;
    if (e.detail === 0 || !needsHold()) done(); else tooShort();
  });
}

export function onRepeat(button: HTMLElement, act: () => void): void {
  let timer = 0, repeated = false;
  const stop = () => { clearTimeout(timer); timer = 0; };
  const again = () => { repeated = true; act(); timer = window.setTimeout(again, REPEAT_EVERY_MS); };
  button.addEventListener('pointerdown', e => { if (e.button === 0) { repeated = false; stop(); timer = window.setTimeout(again, REPEAT_AFTER_MS); } });
  for (const end of ['pointerup', 'pointercancel', 'pointerleave'] as const) button.addEventListener(end, stop);
  button.addEventListener('contextmenu', e => e.preventDefault());
  button.addEventListener('click', e => { if (!repeated || e.detail === 0) act(); repeated = false; });
}
