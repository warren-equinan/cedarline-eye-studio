import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { FRAMES } from "../lib/eyewear/catalog.ts";

const { SavedFramesView } = await import("../components/eyewear/shortlist/saved-frames-view.tsx");
const { CompareFramesView } = await import("../components/eyewear/shortlist/compare-frames-view.tsx");

const noop = () => {};
const three = FRAMES.slice(0, 3);

const saved = (ready: boolean, frames = FRAMES.slice(0, 0)) =>
  renderToStaticMarkup(createElement(SavedFramesView, { ready, frames, onClear: noop }));
const compare = (ready: boolean, frames = FRAMES.slice(0, 0)) =>
  renderToStaticMarkup(createElement(CompareFramesView, { ready, frames, onRemove: noop, onClear: noop }));

describe("saved frames view", () => {
  it("shows a loading state until storage is read", () => {
    const html = saved(false);
    assert.match(html, /role="status"[^>]*>Loading saved frames</);
    assert.doesNotMatch(html, /Clear shortlist|<article/);
  });

  it("shows an empty state linking to the collection", () => {
    const html = saved(true);
    assert.match(html, /aria-live="polite"[^>]*>0 saved frames</);
    assert.match(html, /<a[^>]*href="\/eyewear"/);
    assert.doesNotMatch(html, /Clear shortlist|<article/);
  });

  it("lists saved frames with remove, compare and clear controls", () => {
    const html = saved(true, three);
    assert.match(html, />3 saved frames</);
    assert.equal(html.match(/<article/g)?.length, 3);
    for (const frame of three) {
      assert.ok(html.includes(`href="/eyewear/${frame.slug}"`));
      assert.ok(html.includes(`aria-label="Remove ${frame.name} from saved frames"`));
      assert.ok(html.includes(`aria-label="Compare frame: ${frame.name}"`));
    }
    assert.match(html, /<button type="button"[^>]*>Clear shortlist<\/button>/);
  });

  it("uses the singular for one frame", () => {
    assert.match(saved(true, FRAMES.slice(0, 1)), />1 saved frame</);
  });
});

describe("compare frames view", () => {
  it("shows a loading state until storage is read", () => {
    const html = compare(false);
    assert.match(html, /role="status"[^>]*>Loading comparison</);
    assert.doesNotMatch(html, /<table|Clear comparison/);
  });

  it("shows an empty state linking to the collection", () => {
    const html = compare(true);
    assert.match(html, /<a[^>]*href="\/eyewear"/);
    assert.doesNotMatch(html, /<table|Clear comparison/);
  });

  it("hints to add more when only one frame is selected", () => {
    const html = compare(true, FRAMES.slice(0, 1));
    assert.match(html, /Add another frame/);
    assert.match(html, /<table/);
  });

  it("compares three frames side by side", () => {
    const html = compare(true, three);
    assert.doesNotMatch(html, /Add another frame/);
    assert.match(html, />Comparing 3 of 3 frames</);
    assert.equal(html.match(/<th scope="col"/g)?.length, 4);
    for (const row of ["Price", "Category", "Shape", "Material", "Available colours"]) {
      assert.ok(html.includes(`<th scope="row">${row}</th>`), row);
    }
    for (const frame of three) {
      assert.ok(html.includes(`href="/eyewear/${frame.slug}"`));
      assert.ok(html.includes(`src="${frame.image.src}"`));
      assert.ok(html.includes(`aria-label="Remove ${frame.name} from comparison"`));
    }
    for (const value of ["$145", "$129", "$165", "Optical", "Sunglasses", "Rectangle", "Metal", "Tortoise", "Navy"]) {
      assert.ok(html.includes(value), value);
    }
    assert.match(html, /<button type="button"[^>]*>Clear comparison<\/button>/);
  });

  it("puts the table in a focusable labelled scroll region", () => {
    assert.match(compare(true, three), /<div[^>]*role="region"[^>]*aria-label="Frame comparison table"[^>]*tabindex="0"[^>]*><table/);
  });
});
