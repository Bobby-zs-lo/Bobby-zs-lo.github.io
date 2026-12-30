// The browser's storage, or a stand-in that remembers nothing: with site data
// blocked, even looking at localStorage is an error.
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const NOTHING: Store = { getItem: () => null, setItem() {}, removeItem() {} };

export function openStorage(open: () => Store): Store {
  try {
    return open();
  } catch {
    return NOTHING;
  }
}
