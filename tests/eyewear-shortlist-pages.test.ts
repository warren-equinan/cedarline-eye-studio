import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const savedPage = await import("../app/eyewear/saved/page.tsx");
const comparePage = await import("../app/eyewear/compare/page.tsx");
const { shouldRestoreFocus } = await import("../components/eyewear/shortlist/focus.ts");

describe("shortlist pages", () => {
  it("has page titles", () => {
    assert.equal(savedPage.metadata.title, "Saved frames | Cedarline Eye Studio");
    assert.equal(comparePage.metadata.title, "Compare frames | Cedarline Eye Studio");
  });

  it("prerenders the saved page in its loading state with navigation", () => {
    const html = renderToStaticMarkup(createElement(savedPage.default));
    assert.match(html, /<main id="main"/);
    assert.match(html, /<h1[^>]*>Saved frames<\/h1>/);
    assert.match(html, /Loading saved frames/);
    assert.match(html, /href="\/eyewear"/);
    assert.match(html, /href="\/eyewear\/compare"/);
  });

  it("prerenders the compare page in its loading state with navigation", () => {
    const html = renderToStaticMarkup(createElement(comparePage.default));
    assert.match(html, /<main id="main"/);
    assert.match(html, /<h1[^>]*>Compare frames<\/h1>/);
    assert.match(html, /Loading comparison/);
    assert.match(html, /href="\/eyewear"/);
    assert.match(html, /href="\/eyewear\/saved"/);
  });
});

describe("focus after removal", () => {
  it("moves focus only when the list shrank and focus was lost", () => {
    assert.equal(shouldRestoreFocus(3, 2, true), true);
    assert.equal(shouldRestoreFocus(1, 0, true), true);
    assert.equal(shouldRestoreFocus(3, 2, false), false);
    assert.equal(shouldRestoreFocus(2, 3, true), false);
    assert.equal(shouldRestoreFocus(0, 0, true), false);
  });
});
