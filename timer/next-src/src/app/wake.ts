// Keeps the screen on while the timer runs. Where that is not possible the timer still works.
interface Lock { release(): Promise<void>; addEventListener(type: 'release', act: () => void): void }
export interface Screen { request(): Promise<Lock>; visible(): boolean }
export interface WakeLock {
  want(wanted: boolean): void;
  /** Call when the page is shown again: the browser lets go of the screen when it is hidden. */
  look(): void;
}

export function createWakeLock(screen: Screen): WakeLock {
  let lock: Lock | null = null, wanted = false, busy = false, again = false;

  async function step(): Promise<void> {
    if (wanted && !lock && screen.visible()) {
      const mine = await screen.request();
      lock = mine;
      mine.addEventListener('release', () => { if (lock === mine) lock = null; });
    } else if (!wanted && lock) {
      const old = lock;
      lock = null;
      await old.release();
    }
  }

  /** One at a time. What was asked for meanwhile is dealt with in another round. */
  async function settle(): Promise<void> {
    again = true;
    if (busy) return;
    busy = true;
    while (again) {
      again = false;
      try { await step(); } catch { /* refused, for example to save battery */ }
    }
    busy = false;
  }
  return {
    want(value) { if (value === wanted) return; wanted = value; void settle(); },
    look() { void settle(); },
  };
}

export const browserScreen: Screen = {
  request: () => 'wakeLock' in navigator ? navigator.wakeLock.request('screen') : Promise.reject(new Error('This browser cannot keep the screen on')),
  visible: () => document.visibilityState === 'visible',
};
