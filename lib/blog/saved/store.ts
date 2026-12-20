import { SAVED_STORAGE_KEY, parseSaved, removeSaved, serializeSaved, toggleSaved } from "./saved.ts";

export interface SavedStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface StorageEventTarget {
  addEventListener(type: "storage", listener: (event: { key: string | null }) => void): void;
  removeEventListener(type: "storage", listener: (event: { key: string | null }) => void): void;
}

export interface SavedSnapshot {
  ready: boolean;
  slugs: readonly string[];
}

export interface SavedStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): SavedSnapshot;
  getServerSnapshot(): SavedSnapshot;
  toggle(slug: string): void;
  remove(slug: string): void;
}

const SERVER_SNAPSHOT: SavedSnapshot = Object.freeze({ ready: false, slugs: Object.freeze([]) });

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((slug, index) => slug === b[index]);
}

// A tiny external store for the saved slug list. Storage that is missing or throws
// never breaks the UI: the list then lives in memory for the session.
export function createSavedStore(
  storage: SavedStorage | null,
  events: StorageEventTarget | null = null,
): SavedStore {
  const listeners = new Set<() => void>();
  let snapshot: SavedSnapshot | null = null;

  function readStorage(): string[] {
    if (storage === null) {
      return [];
    }
    try {
      return parseSaved(storage.getItem(SAVED_STORAGE_KEY));
    } catch {
      return [];
    }
  }

  function current(): SavedSnapshot {
    if (snapshot === null) {
      snapshot = { ready: true, slugs: readStorage() };
    }
    return snapshot;
  }

  function notify(): void {
    for (const listener of [...listeners]) {
      listener();
    }
  }

  function update(next: readonly string[]): void {
    if (sameList(current().slugs, next)) {
      return;
    }
    snapshot = { ready: true, slugs: next };
    if (storage !== null) {
      try {
        storage.setItem(SAVED_STORAGE_KEY, serializeSaved(next));
      } catch {
        // Keep the list in memory for this session.
      }
    }
    notify();
  }

  function handleStorage(event: { key: string | null }): void {
    if (event.key !== null && event.key !== SAVED_STORAGE_KEY) {
      return;
    }
    const next = readStorage();
    if (sameList(current().slugs, next)) {
      return;
    }
    snapshot = { ready: true, slugs: next };
    notify();
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1 && events !== null) {
        events.addEventListener("storage", handleStorage);
      }
      return () => {
        if (listeners.delete(listener) && listeners.size === 0 && events !== null) {
          events.removeEventListener("storage", handleStorage);
        }
      };
    },
    getSnapshot: current,
    getServerSnapshot: () => SERVER_SNAPSHOT,
    toggle(slug) {
      update(toggleSaved(current().slugs, slug));
    },
    remove(slug) {
      update(removeSaved(current().slugs, slug));
    },
  };
}

let browserStore: SavedStore | null = null;

// One store per page load, shared by every button and the saved page.
export function getBrowserSavedStore(): SavedStore {
  if (browserStore === null) {
    if (typeof window === "undefined") {
      browserStore = createSavedStore(null);
    } else {
      let storage: SavedStorage | null = null;
      try {
        storage = window.localStorage;
      } catch {
        storage = null;
      }
      browserStore = createSavedStore(storage, window);
    }
  }
  return browserStore;
}
