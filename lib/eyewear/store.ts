import {
  COMPARE_FRAMES_KEY,
  SAVED_FRAMES_KEY,
  addFrameId,
  parseFrameIds,
  removeFrameId,
  serializeFrameIds,
} from "./shortlist.ts";
import type { AddResult } from "./shortlist.ts";
import { MAX_COMPARE } from "./types.ts";

export interface FrameStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface StorageEventTarget {
  addEventListener(type: "storage", listener: (event: { key: string | null }) => void): void;
  removeEventListener(type: "storage", listener: (event: { key: string | null }) => void): void;
}

export interface FrameListSnapshot {
  ready: boolean;
  ids: readonly string[];
}

export interface FrameListStore {
  subscribe(listener: () => void): () => void;
  getSnapshot(): FrameListSnapshot;
  getServerSnapshot(): FrameListSnapshot;
  add(id: string): AddResult;
  remove(id: string): void;
  toggle(id: string): AddResult | "removed";
  clear(): void;
}

const SERVER_SNAPSHOT: FrameListSnapshot = Object.freeze({ ready: false, ids: Object.freeze([]) });

function sameList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

// A small external store for one list of frame ids. Storage that is missing or
// throws never breaks the UI: the list then lives in memory for the session.
export function createFrameListStore(
  storage: FrameStorage | null,
  options: { key: string; max?: number; events?: StorageEventTarget | null },
): FrameListStore {
  const { key, max = Infinity, events = null } = options;
  const listeners = new Set<() => void>();
  let snapshot: FrameListSnapshot | null = null;
  let writeFailed = false;

  // null means storage could not be read.
  function readStorage(): string[] | null {
    if (storage === null) {
      return null;
    }
    try {
      return parseFrameIds(storage.getItem(key), max);
    } catch {
      return null;
    }
  }

  function current(): FrameListSnapshot {
    if (snapshot === null) {
      snapshot = { ready: true, ids: readStorage() ?? [] };
    }
    return snapshot;
  }

  // Takes what storage holds; returns true when the list changed.
  function reload(): boolean {
    const next = readStorage();
    if (next === null || sameList(current().ids, next)) {
      return false;
    }
    snapshot = { ready: true, ids: next };
    return true;
  }

  function notify(): void {
    for (const listener of [...listeners]) {
      listener();
    }
  }

  function update(next: readonly string[]): void {
    if (sameList(current().ids, next)) {
      return;
    }
    snapshot = { ready: true, ids: next };
    if (storage !== null) {
      try {
        storage.setItem(key, serializeFrameIds(next, max));
        writeFailed = false;
      } catch {
        writeFailed = true;
      }
    }
    notify();
  }

  function handleStorage(event: { key: string | null }): void {
    if ((event.key === null || event.key === key) && reload()) {
      writeFailed = false;
      notify();
    }
  }

  function add(id: string): AddResult {
    const { ids, result } = addFrameId(current().ids, id, max);
    if (result === "added") {
      update(ids);
    }
    return result;
  }

  function remove(id: string): void {
    update(removeFrameId(current().ids, id));
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      if (listeners.size === 1) {
        events?.addEventListener("storage", handleStorage);
        if (!writeFailed && reload()) {
          notify();
        }
      }
      return () => {
        if (listeners.delete(listener) && listeners.size === 0) {
          events?.removeEventListener("storage", handleStorage);
        }
      };
    },
    getSnapshot: current,
    getServerSnapshot: () => SERVER_SNAPSHOT,
    add,
    remove,
    toggle(id) {
      if (current().ids.includes(id)) {
        remove(id);
        return "removed";
      }
      return add(id);
    },
    clear: () => update([]),
  };
}

function createBrowserStore(key: string, max?: number): FrameListStore {
  if (typeof window === "undefined") {
    return createFrameListStore(null, { key, max });
  }
  let storage: FrameStorage | null = null;
  try {
    storage = window.localStorage;
  } catch {
    storage = null;
  }
  return createFrameListStore(storage, { key, max, events: window });
}

let savedStore: FrameListStore | null = null;
let compareStore: FrameListStore | null = null;

// One store of each kind per page load, shared by every card and page.
export function getSavedStore(): FrameListStore {
  savedStore ??= createBrowserStore(SAVED_FRAMES_KEY);
  return savedStore;
}

export function getCompareStore(): FrameListStore {
  compareStore ??= createBrowserStore(COMPARE_FRAMES_KEY, MAX_COMPARE);
  return compareStore;
}
