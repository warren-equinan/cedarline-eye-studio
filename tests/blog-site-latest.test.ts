import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getArticleSummaries, getLatestArticles } from "../lib/blog/logic/articles.ts";
import "./helpers/tsx-hooks.ts";

const { LatestArticles } = await import("../components/latest-articles.tsx");

describe("LatestArticles", () => {
  const html = renderToStaticMarkup(createElement(LatestArticles));
  const expected = getLatestArticles(3);

  it("is the articles section with a heading", () => {
    assert.match(html, /^<section [^>]*id="articles"/);
    assert.match(html, /aria-labelledby="articles-title"/);
    assert.match(html, /<h2 id="articles-title"[^>]*>Latest articles<\/h2>/);
  });

  it("shows exactly three cards, newest first", () => {
    assert.equal(expected.length, 3);
    assert.equal([...html.matchAll(/<article /g)].length, 3);
    const hrefs = [...html.matchAll(/<h3[^>]*><a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(hrefs, expected.map((article) => `/blog/${article.slug}`));
    const newest = getArticleSummaries()[0];
    assert.equal(hrefs[0], `/blog/${newest.slug}`);
  });

  it("links to the full blog", () => {
    assert.match(html, /<a [^>]*href="\/blog"[^>]*>View all articles<\/a>/);
  });
});

describe("Home page", () => {
  // app/page.tsx pulls in the visit planner, which needs the Next router, so it cannot be
  // rendered here; its composition is checked from the source instead.
  const source = readFileSync(new URL("../app/page.tsx", import.meta.url), "utf8");
  const main = source.slice(source.indexOf("<main"), source.indexOf("</main>"));
  const order = [...main.matchAll(/<(\w+) \/>/g)].map((match) => match[1]);

  it("keeps the existing sections and adds the latest articles after the visit section", () => {
    assert.deepEqual(order, ["Hero", "Services", "FeaturedEyewear", "Visit", "LatestArticles"]);
  });

  it("imports the latest articles section", () => {
    assert.match(source, /import \{ LatestArticles \} from "..\/components\/latest-articles";/);
  });
});
