// What the app remembers between visits: the last length, the last world, and whether sound is off.
const KEY = 'pt.next.settings';
export const MOST_MINUTES = 90;
export const QUICK_PICKS = [1, 5, 10, 15, 30, 60] as const;
const DEFAULT: Settings = { minutes: 5, muted: false, world: 'castle' };

export interface Settings { readonly minutes: number; readonly muted: boolean; readonly world: string }

export const isMinutes = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= MOST_MINUTES;

export function stepMinutes(minutes: number, by: number): number {
  return Math.min(MOST_MINUTES, Math.max(1, minutes + by));
}

export function readSettings(storage: Pick<Storage, 'getItem'>): Settings {
  try {
    const value = JSON.parse(storage.getItem(KEY) ?? 'null') as Partial<Record<keyof Settings, unknown>> | null;
    return { minutes: isMinutes(value?.minutes) ? value.minutes : DEFAULT.minutes, muted: value?.muted === true, world: typeof value?.world === 'string' ? value.world : DEFAULT.world };
  } catch {
    return DEFAULT;   // blocked storage or damaged data
  }
}

export function saveSettings(storage: Pick<Storage, 'setItem'>, settings: Settings): void {
  try {
    storage.setItem(KEY, JSON.stringify(settings));
  } catch {
    // Storage is blocked: the choice lasts for this visit only.
  }
}
