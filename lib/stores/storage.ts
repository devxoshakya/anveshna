import type { StateStorage } from "zustand/middleware";

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

// Node exposes an experimental localStorage that warns when touched while
// prerendering, so only hand the real one to persist in the browser.
export function browserStorage(): StateStorage {
  return typeof window === "undefined" ? noopStorage : localStorage;
}
