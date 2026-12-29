import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DEFAULT_QUERY, queryFrames } from "../components/eyewear/listing/query.ts";
import type { FrameQuery } from "../components/eyewear/listing/query.ts";
import { FRAMES } from "../lib/eyewear/catalog.ts";

const { EyewearExplorer } = await import("../components/eyewear/listing/eyewear-explorer.tsx");
const { EyewearView } = await import("../components/eyewear/listing/eyewear-view.tsx");

const noop = () => {};

function render(changes: Partial<FrameQuery> = {}): string {
  const query = { ...DEFAULT_QUERY, ...changes };
  return renderToStaticMarkup(
    createElement(EyewearView, { query, frames: queryFrames(FRAMES, query), onChange: noop, onClear: noop }),
  );
}

const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;

describe("eyewear collection view", () => {
  it("renders all twelve frames by default, each linking to its page", () => {
    const html = renderToStaticMarkup(createElement(EyewearExplorer, { frames: FRAMES }));
    assert.equal(count(html, /<article/g), 12);
    for (const frame of FRAMES) {
      assert.ok(html.includes(`href="/eyewear/${frame.slug}"`), frame.slug);
    }
    assert.match(html, /role="status"[^>]*>12 frames<\/p>/);
  });

  it("gives every control a label", () => {
    const html = render();
    for (const label of ["Search by name", "Category", "Shape", "Colour", "Minimum price", "Maximum price", "Sort by"]) {
      const id = html.match(new RegExp(`<label[^>]*for="([^"]+)"[^>]*>${label}`))?.[1];
      assert.ok(id, label);
      assert.match(html, new RegExp(`<(input|select)[^>]*id="${id}"`), label);
    }
    assert.equal(count(html, /type="number"/g), 2);
    assert.equal(count(html, /<option value="all"/g), 3);
  });

  it("reflects the query in the controls", () => {
    const html = render({ search: "as", category: "optical", minPrice: "100", sort: "price-desc" });
    assert.match(html, /<input[^>]*value="as"/);
    assert.match(html, /<input[^>]*value="100"/);
    assert.match(html, /<option value="optical" selected="">/);
    assert.match(html, /<option value="price-desc" selected="">/);
  });

  it("disables clear filters only when everything is default", () => {
    assert.match(render(), /<button[^>]*disabled=""[^>]*>Clear filters<\/button>/);
    assert.doesNotMatch(render({ sort: "name-desc" }), /disabled/);
  });

  it("counts a single match in the singular", () => {
    const html = render({ search: "cove" });
    assert.match(html, />1 frame<\/p>/);
    assert.equal(count(html, /<article/g), 1);
  });

  it("shows an empty state with its own clear button", () => {
    const html = render({ search: "zzz" });
    assert.match(html, /role="status"[^>]*>No frames found<\/p>/);
    assert.equal(count(html, /<article/g), 0);
    assert.match(html, /No frames match/);
    assert.equal(count(html, />Clear filters<\/button>/g), 2);
    assert.doesNotMatch(html, /minimum price is higher/);
  });

  it("explains a reversed price range", () => {
    const html = render({ minPrice: "200", maxPrice: "100" });
    assert.match(html, /minimum price is higher than the maximum price/);
    assert.equal(count(html, /<article/g), 0);
  });
});

describe("eyewear collection page", () => {
  it("has its title, heading, shortlist links and grid", async () => {
    const page = await import("../app/eyewear/page.tsx");
    assert.equal(page.metadata.title, "Eyewear | Cedarline Eye Studio");
    const html = renderToStaticMarkup(createElement(page.default));
    assert.match(html, /<main id="main"/);
    assert.equal(count(html, /<h1/g), 1);
    assert.match(html, /<nav[^>]*aria-label="Your frames"/);
    assert.ok(html.includes('href="/eyewear/saved"'));
    assert.ok(html.includes('href="/eyewear/compare"'));
    assert.equal(count(html, /<article/g), 12);
  });
});
