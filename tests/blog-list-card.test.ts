import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getArticleSummaries } from "../lib/blog/logic/articles.ts";
import { formatPublishedDate, formatReadingTime, getCategoryLabel } from "../lib/blog/logic/format.ts";
import "./helpers/tsx-hooks.ts";

const { ArticleCard } = await import("../components/blog/shared/article-card.tsx");
const { SaveButton } = await import("../components/blog/shared/save-button.tsx");

type CardProps = import("../components/blog/shared/article-card.tsx").ArticleCardProps;

const [article] = getArticleSummaries();

function renderCard(props: Partial<CardProps> = {}): string {
  return renderToStaticMarkup(createElement(ArticleCard, { article, ...props }));
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

describe("ArticleCard markup", () => {
  const html = renderCard();

  it("is an article with the cover image, alt text and size", () => {
    assert.match(html, /^<article /);
    assert.ok(html.includes(`src="${article.cover.src}"`));
    assert.ok(html.includes(`alt="${escapeHtml(article.cover.alt)}"`));
    assert.ok(html.includes(`width="${article.cover.width}"`));
    assert.ok(html.includes(`height="${article.cover.height}"`));
    assert.ok(html.includes('loading="lazy"'));
  });

  it("links the title to the detail page", () => {
    assert.match(html, new RegExp(`<h3[^>]*><a [^>]*href="/blog/${article.slug}"[^>]*>${escapeHtml(article.title)}</a></h3>`));
  });

  it("shows category, summary, date and reading time", () => {
    assert.ok(html.includes(escapeHtml(article.summary)));
    assert.ok(html.includes(`<time dateTime="${article.publishedAt}">${formatPublishedDate(article.publishedAt)}</time>`));
    assert.ok(html.includes(formatReadingTime(article.readingMinutes)));
    assert.ok(html.includes(`>${getCategoryLabel(article.category)}</span>`));
  });

  it("has an unpressed Save button", () => {
    assert.ok(html.includes(`aria-label="Save article: ${escapeHtml(article.title)}"`));
    assert.ok(html.includes('aria-pressed="false"'));
    assert.match(html, /<button [^>]*type="button"[^>]*>Save<\/button>/);
  });

  it("honours headingLevel", () => {
    assert.match(renderCard({ headingLevel: 2 }), /<h2[ >]/);
    assert.match(renderCard({ headingLevel: 4 }), /<h4[ >]/);
    assert.doesNotMatch(renderCard({ headingLevel: 2 }), /<h3[ >]/);
  });

  it("loads the cover eagerly only with priority", () => {
    const eager = renderCard({ priority: true });
    assert.ok(!eager.includes('loading="lazy"'));
  });

  it("uses a Remove button in remove mode", () => {
    const removeHtml = renderCard({ saveMode: "remove" });
    assert.ok(removeHtml.includes(`aria-label="Remove ${escapeHtml(article.title)} from saved articles"`));
    assert.match(removeHtml, />Remove<\/button>/);
    assert.ok(!removeHtml.includes("aria-pressed"));
  });
});

describe("SaveButton markup", () => {
  it("renders the unsaved toggle state on the server", () => {
    const html = renderToStaticMarkup(createElement(SaveButton, { slug: "x", title: "My <title>" }));
    assert.ok(html.includes('aria-label="Save article: My &lt;title&gt;"'));
    assert.ok(html.includes('aria-pressed="false"'));
    assert.match(html, /<button [^>]*type="button"/);
    assert.match(html, />Save<\/button>/);
  });

  it("renders the remove mode without aria-pressed", () => {
    const html = renderToStaticMarkup(createElement(SaveButton, { slug: "x", title: "T", mode: "remove" }));
    assert.ok(html.includes('aria-label="Remove T from saved articles"'));
    assert.ok(!html.includes("aria-pressed"));
    assert.match(html, />Remove<\/button>/);
  });
});
