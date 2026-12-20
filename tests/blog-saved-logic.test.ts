import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_SAVED,
  SAVED_STORAGE_KEY,
  addSaved,
  parseSaved,
  pruneSaved,
  removeSaved,
  serializeSaved,
  toggleSaved,
} from "../lib/blog/saved/saved.ts";

describe("saved constants", () => {
  it("uses the documented storage key and cap", () => {
    assert.equal(SAVED_STORAGE_KEY, "cedarline.saved-articles.v1");
    assert.equal(MAX_SAVED, 100);
  });
});

describe("parseSaved", () => {
  it("returns an empty list for null, empty and malformed input", () => {
    assert.deepEqual(parseSaved(null), []);
    assert.deepEqual(parseSaved(""), []);
    assert.deepEqual(parseSaved("{not json"), []);
    assert.deepEqual(parseSaved("undefined"), []);
  });

  it("rejects other versions and wrong shapes", () => {
    assert.deepEqual(parseSaved(JSON.stringify({ version: 2, slugs: ["a"] })), []);
    assert.deepEqual(parseSaved(JSON.stringify({ slugs: ["a"] })), []);
    assert.deepEqual(parseSaved(JSON.stringify({ version: 1, slugs: "a" })), []);
    assert.deepEqual(parseSaved(JSON.stringify({ version: 1 })), []);
    assert.deepEqual(parseSaved(JSON.stringify(["a"])), []);
    assert.deepEqual(parseSaved(JSON.stringify("a")), []);
    assert.deepEqual(parseSaved("null"), []);
    assert.deepEqual(parseSaved("42"), []);
  });

  it("reads a valid value in order", () => {
    assert.deepEqual(parseSaved(JSON.stringify({ version: 1, slugs: ["a", "b", "c"] })), ["a", "b", "c"]);
  });

  it("drops non-strings, empty strings and duplicates", () => {
    const raw = JSON.stringify({ version: 1, slugs: ["a", 1, null, "", "b", "a", {}, "c", "b"] });
    assert.deepEqual(parseSaved(raw), ["a", "b", "c"]);
  });

  it("caps oversize lists at MAX_SAVED keeping the most recently saved", () => {
    const slugs = Array.from({ length: MAX_SAVED + 20 }, (_, index) => `slug-${index}`);
    const parsed = parseSaved(JSON.stringify({ version: 1, slugs }));
    assert.equal(parsed.length, MAX_SAVED);
    assert.equal(parsed.at(-1), `slug-${MAX_SAVED + 19}`);
    assert.equal(parsed[0], "slug-20");
  });
});

describe("serializeSaved", () => {
  it("writes the versioned JSON shape", () => {
    assert.deepEqual(JSON.parse(serializeSaved(["a", "b"])), { version: 1, slugs: ["a", "b"] });
  });

  it("round trips through parseSaved", () => {
    assert.deepEqual(parseSaved(serializeSaved(["x", "y", "z"])), ["x", "y", "z"]);
    assert.deepEqual(parseSaved(serializeSaved([])), []);
  });

  it("never stores more than MAX_SAVED slugs", () => {
    const slugs = Array.from({ length: MAX_SAVED + 5 }, (_, index) => `s${index}`);
    assert.equal(JSON.parse(serializeSaved(slugs)).slugs.length, MAX_SAVED);
  });
});

describe("addSaved, removeSaved and toggleSaved", () => {
  it("appends a new slug at the end (newest last)", () => {
    assert.deepEqual(addSaved(["a"], "b"), ["a", "b"]);
  });

  it("does not duplicate and keeps the original position", () => {
    assert.deepEqual(addSaved(["a", "b"], "a"), ["a", "b"]);
  });

  it("drops the oldest when the cap is reached", () => {
    const full = Array.from({ length: MAX_SAVED }, (_, index) => `s${index}`);
    const next = addSaved(full, "new");
    assert.equal(next.length, MAX_SAVED);
    assert.equal(next.at(-1), "new");
    assert.equal(next[0], "s1");
  });

  it("removes a slug and ignores a missing one", () => {
    assert.deepEqual(removeSaved(["a", "b", "c"], "b"), ["a", "c"]);
    assert.deepEqual(removeSaved(["a"], "zzz"), ["a"]);
  });

  it("toggles on and off", () => {
    const on = toggleSaved(["a"], "b");
    assert.deepEqual(on, ["a", "b"]);
    assert.deepEqual(toggleSaved(on, "b"), ["a"]);
  });

  it("never mutates its input", () => {
    const input = Object.freeze(["a", "b"]);
    addSaved(input, "c");
    removeSaved(input, "a");
    toggleSaved(input, "a");
    toggleSaved(input, "q");
    assert.deepEqual([...input], ["a", "b"]);
  });
});

describe("pruneSaved", () => {
  it("removes unknown slugs and keeps order", () => {
    assert.deepEqual(pruneSaved(["a", "gone", "b"], ["b", "a", "c"]), ["a", "b"]);
  });

  it("returns an empty list when nothing is known", () => {
    assert.deepEqual(pruneSaved(["a"], []), []);
    assert.deepEqual(pruneSaved([], ["a"]), []);
  });
});
