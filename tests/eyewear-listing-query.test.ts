import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_QUERY,
  SORT_OPTIONS,
  isDefaultQuery,
  isReversedPriceRange,
  parsePrice,
  queryFrames,
} from "../components/eyewear/listing/query.ts";
import type { FrameQuery } from "../components/eyewear/listing/query.ts";
import { FRAMES } from "../lib/eyewear/catalog.ts";

function names(changes: Partial<FrameQuery> = {}): string[] {
  return queryFrames(FRAMES, { ...DEFAULT_QUERY, ...changes }).map((frame) => frame.name);
}

const ALL_A_TO_Z = [
  "Aster", "Birch", "Cove", "Dune", "Elm", "Fern",
  "Grove", "Harbour", "Iris", "Juniper", "Kestrel", "Linden",
];

describe("eyewear collection query", () => {
  it("returns every frame by name A to Z by default", () => {
    assert.deepEqual(names(), ALL_A_TO_Z);
  });

  it("searches names, ignoring case and surrounding space", () => {
    assert.deepEqual(names({ search: "  hARb " }), ["Harbour"]);
    assert.deepEqual(names({ search: "er" }), ["Aster", "Fern", "Juniper"]);
    assert.deepEqual(names({ search: "   " }), ALL_A_TO_Z);
  });

  it("requires every typed word to appear in the name", () => {
    assert.deepEqual(names({ search: "as  ter" }), ["Aster"]);
    assert.deepEqual(names({ search: "aster birch" }), []);
  });

  it("searches the name only", () => {
    assert.deepEqual(names({ search: "titanium" }), []);
  });

  it("filters by category", () => {
    assert.deepEqual(names({ category: "sunglasses" }), ["Cove", "Dune", "Harbour"]);
  });

  it("filters by shape", () => {
    assert.deepEqual(names({ shape: "round" }), ["Aster", "Grove"]);
  });

  it("filters by any available colour, not only the first", () => {
    assert.deepEqual(names({ colour: "navy" }), ["Birch", "Juniper", "Linden"]);
  });

  it("includes both price bounds", () => {
    assert.deepEqual(names({ minPrice: "129", maxPrice: "145" }), ["Aster", "Birch", "Iris"]);
    assert.deepEqual(names({ minPrice: "230" }), ["Kestrel"]);
    assert.deepEqual(names({ maxPrice: "79" }), ["Fern"]);
    assert.deepEqual(names({ minPrice: "145", maxPrice: "145" }), ["Aster"]);
  });

  it("treats a blank or invalid price as no bound", () => {
    for (const text of ["", "  ", "abc", "-5", "Infinity"]) {
      assert.equal(parsePrice(text), undefined, text);
      assert.equal(names({ minPrice: text, maxPrice: text }).length, 12, text);
    }
    assert.equal(parsePrice(" 99.5 "), 99.5);
    assert.equal(parsePrice("0"), 0);
  });

  it("matches nothing when the minimum is above the maximum", () => {
    const reversed = { ...DEFAULT_QUERY, minPrice: "200", maxPrice: "100" };
    assert.ok(isReversedPriceRange(reversed));
    assert.deepEqual(queryFrames(FRAMES, reversed), []);
    assert.ok(!isReversedPriceRange(DEFAULT_QUERY));
    assert.ok(!isReversedPriceRange({ ...DEFAULT_QUERY, minPrice: "100", maxPrice: "100" }));
    assert.ok(!isReversedPriceRange({ ...DEFAULT_QUERY, minPrice: "200", maxPrice: "x" }));
  });

  it("combines all filters with AND", () => {
    assert.deepEqual(
      names({ search: "e", category: "optical", shape: "round", colour: "black", minPrice: "100", maxPrice: "150" }),
      ["Aster"],
    );
    assert.deepEqual(names({ category: "sport", shape: "round" }), []);
  });

  it("offers four sorts, each applied without mutating the input", () => {
    assert.deepEqual(
      SORT_OPTIONS.map((option) => option.label),
      ["Name A to Z", "Name Z to A", "Price low to high", "Price high to low"],
    );
    const input = [...FRAMES].reverse();
    const before = [...input];
    const sorted = (sort: FrameQuery["sort"]) =>
      queryFrames(input, { ...DEFAULT_QUERY, sort }).map((frame) => frame.name);
    assert.deepEqual(sorted("name-asc"), ALL_A_TO_Z);
    assert.deepEqual(sorted("name-desc"), [...ALL_A_TO_Z].reverse());
    const cheapest = [
      "Fern", "Grove", "Linden", "Juniper", "Birch", "Iris",
      "Aster", "Dune", "Cove", "Harbour", "Elm", "Kestrel",
    ];
    assert.deepEqual(sorted("price-asc"), cheapest);
    assert.deepEqual(sorted("price-desc"), [...cheapest].reverse());
    assert.deepEqual(input, before);
  });

  it("breaks price ties by name", () => {
    const tied = [FRAMES[1], FRAMES[0]].map((frame) => ({ ...frame, price: 100 }));
    for (const sort of ["price-asc", "price-desc"] as const) {
      const result = queryFrames(tied, { ...DEFAULT_QUERY, sort }).map((frame) => frame.name);
      assert.deepEqual(result, ["Aster", "Birch"], sort);
    }
  });

  it("knows whether anything differs from the default", () => {
    assert.ok(isDefaultQuery(DEFAULT_QUERY));
    assert.ok(isDefaultQuery({ ...DEFAULT_QUERY }));
    const changes: Partial<FrameQuery>[] = [
      { search: "a" }, { category: "sport" }, { shape: "oval" }, { colour: "gold" },
      { minPrice: "1" }, { maxPrice: "1" }, { sort: "price-asc" },
    ];
    for (const change of changes) {
      assert.ok(!isDefaultQuery({ ...DEFAULT_QUERY, ...change }), JSON.stringify(change));
    }
  });
});
