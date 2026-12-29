import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { FRAMES } from "../lib/eyewear/catalog.ts";
import {
  formatFrameCount, formatPrice, getCategoryLabel, getColourLabel, getMaterialLabel, getShapeLabel,
} from "../lib/eyewear/format.ts";
import {
  frameHref, getAllFrameSlugs, getFeaturedFrames, getFrameById, getFrameBySlug, getFramesByIds, getRelatedFrames,
} from "../lib/eyewear/lookup.ts";
import {
  CATEGORIES, COLOURS, COMPARE_LIMIT_MESSAGE, COMPARE_PATH, EYEWEAR_PATH, MATERIALS, MAX_COMPARE,
  PLAN_VISIT_HREF, SAVED_FRAMES_PATH, SHAPES,
} from "../lib/eyewear/types.ts";

const EXPECTED = [
  ["Aster", "optical", "round", "acetate", 145, "tortoise black crystal", true],
  ["Birch", "optical", "rectangle", "metal", 129, "black silver navy", false],
  ["Cove", "sunglasses", "square", "acetate", 165, "black tortoise", false],
  ["Dune", "sunglasses", "aviator", "metal", 155, "gold silver black", true],
  ["Elm", "optical", "oval", "titanium", 210, "silver gold rose", false],
  ["Fern", "reading", "rectangle", "flexible-nylon", 79, "green black tortoise", false],
  ["Grove", "reading", "round", "acetate", 85, "burgundy tortoise", false],
  ["Harbour", "sunglasses", "cat-eye", "acetate", 175, "burgundy black rose", true],
  ["Iris", "optical", "cat-eye", "metal", 139, "rose gold", false],
  ["Juniper", "sport", "rectangle", "flexible-nylon", 119, "navy black green", false],
  ["Kestrel", "sport", "square", "titanium", 230, "black silver", false],
  ["Linden", "reading", "oval", "metal", 95, "gold silver navy", false],
];

describe("eyewear constants", () => {
  it("has the agreed paths, limit and message", () => {
    assert.deepEqual(
      [EYEWEAR_PATH, SAVED_FRAMES_PATH, COMPARE_PATH, PLAN_VISIT_HREF, MAX_COMPARE],
      ["/eyewear", "/eyewear/saved", "/eyewear/compare", "/#visit", 3],
    );
    assert.equal(COMPARE_LIMIT_MESSAGE, "You can compare up to 3 frames. Remove one to add another.");
    assert.equal(CATEGORIES.length, 4);
    assert.deepEqual(SHAPES.map((s) => s.id), ["round", "rectangle", "square", "oval", "cat-eye", "aviator"]);
    assert.equal(MATERIALS.length, 4);
    assert.equal(COLOURS.length, 9);
  });
});

describe("frame catalogue", () => {
  it("matches the agreed table", () => {
    assert.deepEqual(
      FRAMES.map((f) => [f.name, f.category, f.shape, f.material, f.price, f.colours.join(" "), f.featured]),
      EXPECTED,
    );
  });

  it("has consistent ids, slugs, text, specifications and distinct local drawings", () => {
    const drawings = new Set<string>();
    FRAMES.forEach((frame, index) => {
      assert.equal(frame.id, `ew-${String(index + 1).padStart(3, "0")}`);
      assert.equal(frame.slug, frame.name.toLowerCase());
      assert.ok(frame.description.length > 40);
      for (const value of Object.values(frame.specifications)) assert.ok(value > 0);
      assert.equal(frame.image.src, `/eyewear/${frame.slug}.svg`);
      assert.ok(frame.image.alt.includes(frame.name));
      const path = new URL(`../public${frame.image.src}`, import.meta.url);
      assert.ok(existsSync(path), frame.image.src);
      const svg = readFileSync(path, "utf8");
      assert.ok(svg.includes(`viewBox="0 0 ${frame.image.width} ${frame.image.height}"`));
      assert.doesNotMatch(svg, /<text|<script|<image|href=|url\((?!#)/);
      drawings.add(svg);
    });
    assert.equal(drawings.size, 12);
  });
});

describe("lookups", () => {
  it("finds by id and exact slug, and returns undefined for unknown values", () => {
    assert.equal(getFrameById("ew-004")?.name, "Dune");
    assert.equal(getFrameBySlug("dune")?.id, "ew-004");
    for (const value of ["", "ew-999", "Dune", "saved", "compare", "__proto__", "toString"]) {
      assert.equal(getFrameById(value), undefined);
      assert.equal(getFrameBySlug(value), undefined);
    }
    assert.deepEqual(getAllFrameSlugs(), FRAMES.map((f) => f.slug));
    assert.equal(frameHref("elm"), "/eyewear/elm");
  });

  it("getFramesByIds keeps input order and skips unknown and duplicate ids", () => {
    assert.deepEqual(
      getFramesByIds(["ew-003", "nope", "ew-001", "ew-003"]).map((f) => f.slug),
      ["cove", "aster"],
    );
  });

  it("returns featured frames in catalogue order", () => {
    assert.deepEqual(getFeaturedFrames().map((f) => f.slug), ["aster", "dune", "harbour"]);
    assert.deepEqual(getFeaturedFrames(2).map((f) => f.slug), ["aster", "dune"]);
  });

  it("ranks related frames by category, shape, price difference and name", () => {
    // optical first (Iris 6, Birch 16, Elm 65); Grove only shares the shape.
    assert.deepEqual(getRelatedFrames("aster").map((f) => f.slug), ["iris", "birch", "elm"]);
    for (const frame of FRAMES) {
      const related = getRelatedFrames(frame.slug);
      assert.equal(related.length, 3);
      assert.ok(!related.includes(frame));
    }
    assert.deepEqual(getRelatedFrames("nope"), []);
  });
});

describe("formatting", () => {
  it("formats prices, labels and counts", () => {
    assert.equal(formatPrice(145), "$145");
    assert.equal(getCategoryLabel("sunglasses"), "Sunglasses");
    assert.equal(getShapeLabel("cat-eye"), "Cat-eye");
    assert.equal(getMaterialLabel("flexible-nylon"), "Flexible nylon");
    assert.equal(getColourLabel("tortoise"), "Tortoise");
    assert.deepEqual([0, 1, 12].map(formatFrameCount), ["No frames found", "1 frame", "12 frames"]);
  });
});
