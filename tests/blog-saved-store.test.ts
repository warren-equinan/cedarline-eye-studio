import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SAVED_STORAGE_KEY, parseSaved, serializeSaved } from "../lib/blog/saved/saved.ts";
import { createSavedStore } from "../lib/blog/saved/store.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(key: string): string | null {
      return data.get(key) ?? null;
    },
    setItem(key: string, value: string): void {
      data.set(key, value);
    },
  };
}

function fakeEvents() {
  const listeners = new Set<(event: { key: string | null }) => void>();
  return {
    listeners,
    addEventListener(type: string, listener: (event: { key: string | null }) => void) {
      assert.equal(type, "storage");
      listeners.add(listener);
    },
    removeEventListener(type: string, listener: (event: { key: string | null }) => void) {
      assert.equal(type, "storage");
      listeners.delete(listener);
    },
    emit(key: string | null) {
      for (const listener of [...listeners]) listener({ key });
    },
  };
}

function stored(storage: ReturnType<typeof fakeStorage>): string[] {
  return parseSaved(storage.getItem(SAVED_STORAGE_KEY));
}

describe("createSavedStore snapshots", () => {
  it("server snapshot is the constant not-ready empty list", () => {
    const store = createSavedStore(fakeStorage());
    assert.deepEqual(store.getServerSnapshot(), { ready: false, slugs: [] });
    assert.equal(store.getServerSnapshot(), store.getServerSnapshot());
  });

  it("client snapshot is ready and loads what is stored", () => {
    const storage = fakeStorage({ [SAVED_STORAGE_KEY]: serializeSaved(["a", "b"]) });
    const store = createSavedStore(storage);
    assert.deepEqual(store.getSnapshot(), { ready: true, slugs: ["a", "b"] });
  });

  it("snapshot is referentially stable until the list changes", () => {
    const store = createSavedStore(fakeStorage());
    const first = store.getSnapshot();
    assert.equal(store.getSnapshot(), first);
    store.toggle("a");
    const second = store.getSnapshot();
    assert.notEqual(second, first);
    assert.equal(store.getSnapshot(), second);
    store.remove("not-saved");
    assert.equal(store.getSnapshot(), second);
  });

  it("starts empty for corrupt stored data", () => {
    const store = createSavedStore(fakeStorage({ [SAVED_STORAGE_KEY]: "{oops" }));
    assert.deepEqual(store.getSnapshot(), { ready: true, slugs: [] });
  });
});

describe("createSavedStore persistence", () => {
  it("persists toggles and reloads them in a new store", () => {
    const storage = fakeStorage();
    const first = createSavedStore(storage);
    first.toggle("a");
    first.toggle("b");
    first.toggle("c");
    first.toggle("b");
    assert.deepEqual(stored(storage), ["a", "c"]);

    const reloaded = createSavedStore(storage);
    assert.deepEqual(reloaded.getSnapshot().slugs, ["a", "c"]);
  });

  it("remove deletes the slug and persists", () => {
    const storage = fakeStorage({ [SAVED_STORAGE_KEY]: serializeSaved(["a", "b"]) });
    const store = createSavedStore(storage);
    store.remove("a");
    assert.deepEqual(store.getSnapshot().slugs, ["b"]);
    assert.deepEqual(stored(storage), ["b"]);
  });

  it("keeps stale slugs it knows nothing about (pruning is a display concern)", () => {
    const storage = fakeStorage({ [SAVED_STORAGE_KEY]: serializeSaved(["gone"]) });
    const store = createSavedStore(storage);
    store.toggle("a");
    assert.deepEqual(store.getSnapshot().slugs, ["gone", "a"]);
  });
});

describe("createSavedStore subscriptions", () => {
  it("notifies once per change and not for no-ops", () => {
    const store = createSavedStore(fakeStorage());
    let calls = 0;
    const unsubscribe = store.subscribe(() => {
      calls += 1;
    });
    store.toggle("a");
    assert.equal(calls, 1);
    store.toggle("b");
    assert.equal(calls, 2);
    store.remove("a");
    assert.equal(calls, 3);
    store.remove("a");
    assert.equal(calls, 3);
    unsubscribe();
    store.toggle("c");
    assert.equal(calls, 3);
  });

  it("keeps two readers in sync", () => {
    const store = createSavedStore(fakeStorage());
    const seenA: string[][] = [];
    const seenB: string[][] = [];
    store.subscribe(() => seenA.push([...store.getSnapshot().slugs]));
    store.subscribe(() => seenB.push([...store.getSnapshot().slugs]));
    store.toggle("a");
    store.toggle("b");
    assert.deepEqual(seenA, [["a"], ["a", "b"]]);
    assert.deepEqual(seenB, [["a"], ["a", "b"]]);
  });

  it("two stores on one storage converge through storage events", () => {
    const storage = fakeStorage();
    const eventsA = fakeEvents();
    const eventsB = fakeEvents();
    const tabA = createSavedStore(storage, eventsA);
    const tabB = createSavedStore(storage, eventsB);
    let notifiedB = 0;
    tabA.subscribe(() => {});
    tabB.subscribe(() => {
      notifiedB += 1;
    });

    // Both tabs have read the (empty) storage, as React does when it renders.
    assert.deepEqual(tabA.getSnapshot().slugs, []);
    assert.deepEqual(tabB.getSnapshot().slugs, []);

    tabA.toggle("a");
    assert.deepEqual(tabB.getSnapshot().slugs, []);
    eventsB.emit(SAVED_STORAGE_KEY);
    assert.deepEqual(tabB.getSnapshot().slugs, ["a"]);
    assert.equal(notifiedB, 1);

    // The same event again changes nothing and does not notify.
    const before = tabB.getSnapshot();
    eventsB.emit(SAVED_STORAGE_KEY);
    assert.equal(tabB.getSnapshot(), before);
    assert.equal(notifiedB, 1);

    // Unrelated keys are ignored; a cleared storage (key null) reloads.
    tabA.toggle("b");
    eventsB.emit("some.other.key");
    assert.deepEqual(tabB.getSnapshot().slugs, ["a"]);
    storage.data.clear();
    eventsB.emit(null);
    assert.deepEqual(tabB.getSnapshot().slugs, []);
  });

  it("listens for storage events only while it has subscribers", () => {
    const events = fakeEvents();
    const store = createSavedStore(fakeStorage(), events);
    assert.equal(events.listeners.size, 0);
    const first = store.subscribe(() => {});
    const second = store.subscribe(() => {});
    assert.equal(events.listeners.size, 1);
    first();
    assert.equal(events.listeners.size, 1);
    second();
    assert.equal(events.listeners.size, 0);
  });
});

describe("createSavedStore without usable storage", () => {
  it("works in memory when storage is null", () => {
    const store = createSavedStore(null);
    assert.deepEqual(store.getSnapshot(), { ready: true, slugs: [] });
    store.toggle("a");
    store.toggle("b");
    assert.deepEqual(store.getSnapshot().slugs, ["a", "b"]);
    store.remove("a");
    assert.deepEqual(store.getSnapshot().slugs, ["b"]);
  });

  it("falls back to memory when setItem throws", () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    const store = createSavedStore(storage);
    let calls = 0;
    store.subscribe(() => {
      calls += 1;
    });
    store.toggle("a");
    assert.deepEqual(store.getSnapshot().slugs, ["a"]);
    assert.equal(calls, 1);
    store.toggle("a");
    assert.deepEqual(store.getSnapshot().slugs, []);
  });

  it("starts empty when getItem throws", () => {
    const storage = {
      getItem: (): string | null => {
        throw new Error("SecurityError");
      },
      setItem: () => {},
    };
    const store = createSavedStore(storage);
    assert.deepEqual(store.getSnapshot(), { ready: true, slugs: [] });
    store.toggle("a");
    assert.deepEqual(store.getSnapshot().slugs, ["a"]);
  });
});
