import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  COMPARE_FRAMES_KEY, SAVED_FRAMES_KEY, addFrameId, parseFrameIds, removeFrameId, serializeFrameIds,
} from "../lib/eyewear/shortlist.ts";
import { createFrameListStore, getCompareStore, getSavedStore } from "../lib/eyewear/store.ts";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (key: string): string | null => data.get(key) ?? null,
    setItem: (key: string, value: string): void => {
      data.set(key, value);
    },
  };
}

function fakeEvents() {
  const listeners = new Set<(event: { key: string | null }) => void>();
  return {
    listeners,
    addEventListener(_type: "storage", listener: (event: { key: string | null }) => void) {
      listeners.add(listener);
    },
    removeEventListener(_type: "storage", listener: (event: { key: string | null }) => void) {
      listeners.delete(listener);
    },
    emit(key: string | null) {
      for (const listener of [...listeners]) listener({ key });
    },
  };
}

const key = COMPARE_FRAMES_KEY;

describe("stored frame lists", () => {
  it("uses its own versioned keys", () => {
    assert.equal(SAVED_FRAMES_KEY, "cedarline.eyewear.saved.v1");
    assert.equal(COMPARE_FRAMES_KEY, "cedarline.eyewear.compare.v1");
  });

  it("ignores malformed and other-version values", () => {
    for (const raw of [null, "", "{oops", "null", "[]", '"ew-001"', '{"version":2,"ids":["ew-001"]}', '{"version":1,"ids":"ew-001"}']) {
      assert.deepEqual(parseFrameIds(raw), [], String(raw));
    }
  });

  it("drops non-strings, unknown ids and duplicates, then keeps the first max", () => {
    const raw = JSON.stringify({ version: 1, ids: [3, "ew-002", "zzz", "ew-002", "ew-001", null, "ew-003", "ew-004"] });
    assert.deepEqual(parseFrameIds(raw), ["ew-002", "ew-001", "ew-003", "ew-004"]);
    assert.deepEqual(parseFrameIds(raw, 3), ["ew-002", "ew-001", "ew-003"]);
    assert.equal(serializeFrameIds(["ew-001"]), '{"version":1,"ids":["ew-001"]}');
    assert.equal(serializeFrameIds(["ew-001", "x", "ew-001", "ew-002"], 1), '{"version":1,"ids":["ew-001"]}');
  });

  it("adds and removes with a result, without mutating the input", () => {
    const ids = Object.freeze(["ew-001", "ew-002", "ew-003"]);
    assert.deepEqual(addFrameId(ids, "ew-004"), { ids: [...ids, "ew-004"], result: "added" });
    assert.deepEqual(addFrameId(ids, "ew-004", 3), { ids: [...ids], result: "limit" });
    assert.deepEqual(addFrameId(ids, "ew-001", 3), { ids: [...ids], result: "duplicate" });
    assert.deepEqual(addFrameId(ids, "nope"), { ids: [...ids], result: "unknown" });
    assert.deepEqual(removeFrameId(ids, "ew-002"), ["ew-001", "ew-003"]);
  });
});

describe("createFrameListStore", () => {
  it("has a constant not-ready server snapshot", () => {
    const store = createFrameListStore(fakeStorage(), { key });
    assert.deepEqual(store.getServerSnapshot(), { ready: false, ids: [] });
    assert.equal(store.getServerSnapshot(), store.getServerSnapshot());
  });

  it("persists and reloads, capped at three for comparison", () => {
    const storage = fakeStorage();
    const store = createFrameListStore(storage, { key, max: 3 });
    assert.deepEqual(["ew-001", "ew-002", "ew-002", "ew-003", "ew-004", "nope"].map(store.add), [
      "added", "added", "duplicate", "added", "limit", "unknown",
    ]);
    const reloaded = createFrameListStore(storage, { key, max: 3 });
    assert.deepEqual(reloaded.getSnapshot(), { ready: true, ids: ["ew-001", "ew-002", "ew-003"] });
    reloaded.remove("ew-002");
    assert.equal(reloaded.add("ew-004"), "added");
    assert.deepEqual(parseFrameIds(storage.getItem(key)), ["ew-001", "ew-003", "ew-004"]);
    assert.equal(reloaded.toggle("ew-001"), "removed");
    assert.equal(reloaded.toggle("ew-001"), "added");
    assert.equal(reloaded.toggle("ew-002"), "limit");
    reloaded.clear();
    assert.deepEqual(createFrameListStore(storage, { key }).getSnapshot().ids, []);
  });

  it("keeps snapshots stable and notifies only on change, to every subscriber", () => {
    const store = createFrameListStore(fakeStorage(), { key });
    let a = 0;
    let b = 0;
    const stop = store.subscribe(() => (a += 1));
    store.subscribe(() => (b += 1));
    const first = store.getSnapshot();
    store.remove("ew-001");
    store.clear();
    assert.equal(store.getSnapshot(), first);
    store.add("ew-001");
    assert.deepEqual([a, b], [1, 1]);
    assert.equal(store.getSnapshot(), store.getSnapshot());
    stop();
    store.add("ew-002");
    assert.deepEqual([a, b], [1, 2]);
  });

  it("re-reads storage on the first subscribe", () => {
    const storage = fakeStorage();
    const store = createFrameListStore(storage, { key });
    const before = store.getSnapshot();
    const stop = store.subscribe(() => {});
    assert.equal(store.getSnapshot(), before);
    stop();
    storage.data.set(key, serializeFrameIds(["ew-005"]));
    store.subscribe(() => {});
    assert.deepEqual(store.getSnapshot().ids, ["ew-005"]);
  });

  it("follows storage events from other tabs while subscribed", () => {
    const storage = fakeStorage();
    const events = fakeEvents();
    const tabA = createFrameListStore(storage, { key });
    const tabB = createFrameListStore(storage, { key, events });
    let calls = 0;
    const stop = tabB.subscribe(() => (calls += 1));
    tabA.add("ew-001");
    events.emit("some.other.key");
    assert.deepEqual(tabB.getSnapshot().ids, []);
    events.emit(key);
    events.emit(key);
    assert.deepEqual(tabB.getSnapshot().ids, ["ew-001"]);
    assert.equal(calls, 1);
    storage.data.clear();
    events.emit(null);
    assert.deepEqual(tabB.getSnapshot().ids, []);
    stop();
    assert.equal(events.listeners.size, 0);
  });

  it("works in memory when storage is missing or throws", () => {
    const fail = (): never => {
      throw new Error("SecurityError");
    };
    for (const storage of [null, { getItem: fail, setItem: fail }, { getItem: () => null, setItem: fail }]) {
      const store = createFrameListStore(storage, { key });
      assert.equal(store.add("ew-001"), "added");
      const stop = store.subscribe(() => {});
      assert.deepEqual(store.getSnapshot(), { ready: true, ids: ["ew-001"] });
      stop();
      store.subscribe(() => {});
      assert.deepEqual(store.getSnapshot().ids, ["ew-001"]);
    }
  });

  it("gives one singleton per list, usable without a browser", () => {
    assert.equal(getSavedStore(), getSavedStore());
    assert.equal(getCompareStore(), getCompareStore());
    assert.notEqual(getSavedStore(), getCompareStore());
  });
});
