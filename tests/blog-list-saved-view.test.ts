import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getArticleSummaries } from "../lib/blog/logic/articles.ts";
import "./helpers/tsx-hooks.ts";

const { SavedArticlesView } = await import("../components/blog/listing/saved-articles-view.tsx");
const { SavedArticles } = await import("../components/blog/listing/saved-articles.tsx");
const { getSavedArticles } = await import("../components/blog/listing/listing-helpers.ts");

const articles = getArticleSummaries();

function renderSaved(props: { ready: boolean; articles: typeof articles }): string {
  return renderToStaticMarkup(createElement(SavedArticlesView, props));
}

describe("SavedArticlesView", () => {
  it("shows a loading status until storage has been read", () => {
    const html = renderSaved({ ready: false, articles: [] });
    assert.match(html, /role="status"/);
    assert.ok(html.includes("Loading saved articles"));
    assert.ok(!html.includes("No saved articles"));
    assert.ok(!html.includes("<article"));
  });

  it("shows a friendly empty state with a link to browse articles", () => {
    const html = renderSaved({ ready: true, articles: [] });
    assert.match(html, /aria-live="polite"[^>]*>0 saved articles<\/p>/);
    assert.ok(html.includes("haven"));
    assert.match(html, /<a [^>]*href="\/blog"[^>]*>Browse articles<\/a>/);
    assert.ok(!html.includes("<article"));
  });

  it("shows the count and a card per article with Remove buttons", () => {
    const html = renderSaved({ ready: true, articles: articles.slice(0, 2) });
    assert.match(html, /aria-live="polite"[^>]*>2 saved articles<\/p>/);
    assert.equal((html.match(/<article /g) ?? []).length, 2);
    assert.equal((html.match(/>Remove<\/button>/g) ?? []).length, 2);
    assert.ok(!html.includes("aria-pressed"));
    assert.match(html, /<h2[ >]/);
    assert.ok(!html.includes("<h3"));
  });

  it("uses the singular for one saved article", () => {
    const html = renderSaved({ ready: true, articles: articles.slice(0, 1) });
    assert.match(html, />1 saved article<\/p>/);
  });

  it("keeps the order it is given (newest saved first)", () => {
    const [first, second] = articles;
    const html = renderSaved({ ready: true, articles: [second, first] });
    assert.ok(html.indexOf(`/blog/${second.slug}"`) < html.indexOf(`/blog/${first.slug}"`));
  });
});

describe("getSavedArticles", () => {
  it("returns summaries newest saved first and ignores stale slugs", () => {
    const [a, b, c] = articles;
    const result = getSavedArticles(articles, [a.slug, "gone", c.slug, b.slug]);
    assert.deepEqual(result.map((article) => article.slug), [b.slug, c.slug, a.slug]);
  });

  it("returns an empty list when nothing is saved", () => {
    assert.deepEqual(getSavedArticles(articles, []), []);
    assert.deepEqual(getSavedArticles(articles, ["gone"]), []);
  });
});

describe("SavedArticles container", () => {
  it("renders the loading state on the server (nothing is read from storage)", () => {
    const html = renderToStaticMarkup(createElement(SavedArticles, { articles }));
    assert.match(html, /role="status"/);
    assert.ok(html.includes("Loading saved articles"));
  });
});
