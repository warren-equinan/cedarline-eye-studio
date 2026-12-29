import "./helpers/tsx-hooks.ts";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getFeaturedFrames } from "../lib/eyewear/lookup.ts";

const { Header } = await import("../components/header.tsx");
const { Footer } = await import("../components/footer.tsx");
const { FeaturedEyewear } = await import("../components/featured-eyewear.tsx");

function navOf(html: string, label: string): string {
  return html.match(new RegExp(`<nav [^>]*aria-label="${label}"[^>]*>(.*?)</nav>`))?.[1] ?? "";
}

describe("Eyewear navigation", () => {
  for (const [name, component, label] of [
    ["header", Header, "Main navigation"],
    ["footer", Footer, "Footer navigation"],
  ] as const) {
    it(`links to the collection once from the ${name} nav and keeps the other links`, () => {
      const nav = navOf(renderToStaticMarkup(createElement(component)), label);
      assert.equal(nav.match(/<a href="\/eyewear">Eyewear<\/a>/g)?.length, 1);
      for (const href of ["/#services", "/#visit", "/blog"]) {
        assert.ok(nav.includes(`href="${href}"`), href);
      }
    });
  }
});

describe("FeaturedEyewear", () => {
  const html = renderToStaticMarkup(createElement(FeaturedEyewear));

  it("is a labelled section", () => {
    assert.match(html, /^<section [^>]*aria-labelledby="featured-eyewear-title"/);
    assert.match(html, /<h2 id="featured-eyewear-title"[^>]*>Featured eyewear<\/h2>/);
  });

  it("shows the three featured frames linking to their detail pages", () => {
    const hrefs = [...html.matchAll(/<h3[^>]*><a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
    assert.equal(hrefs.length, 3);
    assert.deepEqual(hrefs, getFeaturedFrames().map((frame) => `/eyewear/${frame.slug}`));
    assert.equal(html.match(/<article /g)?.length, 3);
  });

  it("links to the full collection", () => {
    assert.match(html, /<a [^>]*href="\/eyewear"[^>]*>View the full collection<\/a>/);
  });

  it("is placed on the homepage between services and the visit section", () => {
    const source = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
    assert.match(source, /<Services \/>\s*<FeaturedEyewear \/>\s*<Visit \/>/);
  });
});
