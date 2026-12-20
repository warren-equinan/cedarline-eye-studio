import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatPublishedDate,
  formatReadingTime,
  getCategoryLabel,
} from "../lib/blog/logic/format.ts";
import { CATEGORIES } from "../lib/blog/types.ts";

describe("formatPublishedDate", () => {
  it("formats an ISO date in en-US with a long month", () => {
    assert.equal(formatPublishedDate("2026-03-09"), "March 9, 2026");
    assert.equal(formatPublishedDate("2026-12-20"), "December 20, 2026");
  });

  it("does not shift the day with the local time zone", () => {
    assert.equal(formatPublishedDate("2026-01-01"), "January 1, 2026");
    assert.equal(formatPublishedDate("2026-12-31"), "December 31, 2026");
  });

  it("returns the input unchanged when it is not a valid date", () => {
    assert.equal(formatPublishedDate("not a date"), "not a date");
    assert.equal(formatPublishedDate(""), "");
  });
});

describe("formatReadingTime", () => {
  it("formats minutes", () => {
    assert.equal(formatReadingTime(5), "5 min read");
    assert.equal(formatReadingTime(1), "1 min read");
  });
});

describe("getCategoryLabel", () => {
  it("returns the label of every category", () => {
    for (const category of CATEGORIES) {
      assert.equal(getCategoryLabel(category.id), category.label);
    }
    assert.equal(getCategoryLabel("studio-updates"), "Studio Updates");
  });
});
