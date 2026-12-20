import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateReadingProgress } from "../lib/blog/detail/reading-progress.ts";

const base = { scrollY: 0, articleTop: 400, articleHeight: 2000, viewportHeight: 800 };

describe("calculateReadingProgress", () => {
  it("is 0 when the article has not entered the viewport", () => {
    assert.equal(calculateReadingProgress({ ...base, articleTop: 1200 }), 0);
    assert.equal(calculateReadingProgress({ ...base, articleTop: 5000 }), 0);
  });

  it("measures how much of the article the bottom of the viewport has passed", () => {
    // (0 + 800 - 400) / 2000 = 20%
    assert.equal(calculateReadingProgress(base), 20);
  });

  it("is about half in the middle", () => {
    // (1100 + 800 - 400) / 2000 = 75%
    assert.equal(calculateReadingProgress({ ...base, scrollY: 1100 }), 75);
    // (600 + 800 - 400) / 2000 = 50%
    assert.equal(calculateReadingProgress({ ...base, scrollY: 600 }), 50);
  });

  it("is 100 at the end of the article", () => {
    assert.equal(calculateReadingProgress({ ...base, scrollY: 1600 }), 100);
  });

  it("clamps to 0..100", () => {
    assert.equal(calculateReadingProgress({ ...base, scrollY: -500 }), 0);
    assert.equal(calculateReadingProgress({ ...base, scrollY: 99999 }), 100);
  });

  it("returns an integer", () => {
    const value = calculateReadingProgress({ scrollY: 333, articleTop: 100, articleHeight: 977, viewportHeight: 641 });
    assert.ok(Number.isInteger(value));
    assert.ok(value >= 0 && value <= 100);
  });

  it("is 0 for a zero, negative or non-finite article height", () => {
    assert.equal(calculateReadingProgress({ ...base, articleHeight: 0 }), 0);
    assert.equal(calculateReadingProgress({ ...base, articleHeight: -10 }), 0);
    assert.equal(calculateReadingProgress({ ...base, articleHeight: Number.NaN }), 0);
    assert.equal(calculateReadingProgress({ ...base, articleHeight: Number.POSITIVE_INFINITY }), 0);
  });

  it("copes with a zero viewport height", () => {
    assert.equal(calculateReadingProgress({ ...base, viewportHeight: 0 }), 0);
    assert.equal(calculateReadingProgress({ ...base, viewportHeight: 0, scrollY: 1400 }), 50);
    assert.equal(calculateReadingProgress({ ...base, viewportHeight: 0, scrollY: 5000 }), 100);
  });

  it("is 0 for non-finite scroll, top or viewport values", () => {
    assert.equal(calculateReadingProgress({ ...base, scrollY: Number.NaN }), 0);
    assert.equal(calculateReadingProgress({ ...base, articleTop: Number.NaN }), 0);
    assert.equal(calculateReadingProgress({ ...base, viewportHeight: Number.NaN }), 0);
  });
});
