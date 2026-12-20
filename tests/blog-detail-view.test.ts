import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Children, createElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getAllArticles, getAllSlugs, getArticleBySlug } from "../lib/blog/logic/articles.ts";
import { formatPublishedDate, formatReadingTime, getCategoryLabel } from "../lib/blog/logic/format.ts";
import { getRelatedArticles } from "../lib/blog/logic/related.ts";
import { getTableOfContents } from "../lib/blog/logic/toc.ts";
import type { Article, ContentBlock } from "../lib/blog/types.ts";
import "./helpers/tsx-hooks.ts";

const { ArticleBody } = await import("../components/blog/detail/article-body.tsx");
const { TableOfContents } = await import("../components/blog/detail/table-of-contents.tsx");
const { ReadingProgress } = await import("../components/blog/detail/reading-progress.tsx");
const { RelatedArticles } = await import("../components/blog/detail/related-articles.tsx");
const { ArticleHeader } = await import("../components/blog/detail/article-header.tsx");
const { ArticleDetailView, ARTICLE_CONTENT_ID } = await import("../components/blog/detail/article-detail-view.tsx");
const { default: NotFound } = await import("../app/blog/[slug]/not-found.tsx");

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
}

function countOf(html: string, pattern: RegExp): number {
  return [...html.matchAll(pattern)].length;
}

// Collects every React element in an unrendered element tree that matches the predicate.
function findElements(node: ReactNode, matches: (element: ReactElement) => boolean): ReactElement[] {
  const found: ReactElement[] = [];
  Children.forEach(node, (child) => {
    if (!isValidElement(child)) {
      return;
    }
    if (matches(child)) {
      found.push(child);
    }
    const children = (child.props as { children?: ReactNode }).children;
    found.push(...findElements(children, matches));
  });
  return found;
}

const article = getAllArticles()[0];

const sample: readonly ContentBlock[] = [
  { type: "heading", level: 2, text: "First <part> & more" },
  { type: "paragraph", text: "Use a < b && c > d in plain text." },
  { type: "heading", level: 3, text: "Details" },
  { type: "list", ordered: false, items: ["alpha <one>", "beta & gamma"] },
  { type: "heading", level: 2, text: "Steps" },
  { type: "list", ordered: true, items: ["first", "second"] },
  { type: "quote", text: "A <quoted> line", attribution: "Someone & Co" },
  { type: "quote", text: "No attribution" },
  { type: "heading", level: 2, text: "Steps" },
  { type: "paragraph", text: "<script>alert(1)</script>" },
];

describe("ArticleBody", () => {
  const html = renderToStaticMarkup(createElement(ArticleBody, { content: sample }));
  const toc = getTableOfContents(sample);

  it("gives every heading the id the table of contents links to", () => {
    const headings = [...html.matchAll(/<h([23]) [^>]*id="([^"]+)"[^>]*>(.*?)<\/h\1>/g)];
    assert.equal(headings.length, toc.length);
    headings.forEach((match, index) => {
      assert.equal(match[1], String(toc[index].level));
      assert.equal(match[2], toc[index].id);
      assert.equal(match[3], escapeHtml(toc[index].text));
    });
    assert.deepEqual(toc.map((entry) => entry.id), ["first-part-more", "details", "steps", "steps-2"]);
  });

  it("renders unordered and ordered lists", () => {
    assert.match(html, /<ul[^>]*><li>alpha &lt;one&gt;<\/li><li>beta &amp; gamma<\/li><\/ul>/);
    assert.match(html, /<ol[^>]*><li>first<\/li><li>second<\/li><\/ol>/);
  });

  it("renders quotes with and without attribution", () => {
    assert.match(html, /<blockquote[^>]*><p>A &lt;quoted&gt; line<\/p>/);
    assert.ok(html.includes("Someone &amp; Co"));
    assert.equal(countOf(html, /<blockquote/g), 2);
  });

  it("escapes angle brackets and ampersands instead of parsing them", () => {
    assert.ok(html.includes("Use a &lt; b &amp;&amp; c &gt; d in plain text."));
    assert.ok(html.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
    assert.ok(!html.includes("<script"));
  });

  it("renders paragraphs", () => {
    // two paragraphs plus the text of the two quotes
    assert.equal(countOf(html, /<p>/g), 4);
  });
});

describe("TableOfContents", () => {
  const entries = getTableOfContents(sample);
  const html = renderToStaticMarkup(createElement(TableOfContents, { entries }));

  it("is a labelled navigation", () => {
    assert.match(html, /^<nav [^>]*aria-label="Table of contents"/);
  });

  it("links to every heading id in order", () => {
    const hrefs = [...html.matchAll(/<a [^>]*href="#([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(hrefs, entries.map((entry) => entry.id));
  });

  it("escapes heading text and marks the h3 level", () => {
    assert.ok(html.includes("First &lt;part&gt; &amp; more"));
    assert.equal(countOf(html, /data-level="3"/g), 1);
    assert.equal(countOf(html, /data-level="2"/g), 3);
  });

  it("renders nothing without headings", () => {
    assert.equal(renderToStaticMarkup(createElement(TableOfContents, { entries: [] })), "");
  });
});

describe("ReadingProgress", () => {
  const html = renderToStaticMarkup(createElement(ReadingProgress, { targetId: "article-content" }));

  it("is a progressbar with a label and value range, 0 when server rendered", () => {
    assert.match(html, /role="progressbar"/);
    assert.match(html, /aria-label="Reading progress"/);
    assert.match(html, /aria-valuemin="0"/);
    assert.match(html, /aria-valuemax="100"/);
    assert.match(html, /aria-valuenow="0"/);
  });
});

describe("RelatedArticles", () => {
  const html = renderToStaticMarkup(createElement(RelatedArticles, { slug: article.slug }));
  const expected = getRelatedArticles(article.slug);

  it("shows up to three cards in the related order", () => {
    assert.ok(expected.length > 0 && expected.length <= 3);
    assert.equal(countOf(html, /<article /g), expected.length);
    const hrefs = [...html.matchAll(/<h3[^>]*><a [^>]*href="([^"]+)"/g)].map((match) => match[1]);
    assert.deepEqual(hrefs, expected.map((item) => `/blog/${item.slug}`));
  });

  it("has a heading and never links the article itself", () => {
    assert.match(html, /<section [^>]*aria-labelledby="related-title"/);
    assert.match(html, /<h2 id="related-title"[^>]*>Related articles<\/h2>/);
    assert.ok(!html.includes(`href="/blog/${article.slug}"`));
  });

  it("renders nothing for an unknown slug", () => {
    assert.equal(renderToStaticMarkup(createElement(RelatedArticles, { slug: "no-such-article" })), "");
  });

  it("never includes the article itself, for every article", () => {
    for (const item of getAllArticles()) {
      const markup = renderToStaticMarkup(createElement(RelatedArticles, { slug: item.slug }));
      assert.ok(countOf(markup, /<article /g) <= 3);
      assert.ok(!markup.includes(`href="/blog/${item.slug}"`), item.slug);
    }
  });
});

describe("ArticleHeader", () => {
  const html = renderToStaticMarkup(createElement(ArticleHeader, { article }));

  it("shows the title as the only h1, with category and summary", () => {
    assert.equal(countOf(html, /<h1[ >]/g), 1);
    assert.ok(html.includes(escapeHtml(article.title)));
    assert.ok(html.includes(escapeHtml(article.summary)));
    assert.ok(html.includes(getCategoryLabel(article.category)));
  });

  it("shows the cover with alt text, author, date and reading time", () => {
    assert.ok(html.includes(`src="${article.cover.src}"`));
    assert.ok(html.includes(`alt="${escapeHtml(article.cover.alt)}"`));
    assert.ok(html.includes(escapeHtml(article.author.name)));
    assert.ok(html.includes(escapeHtml(article.author.role)));
    assert.ok(html.includes(`<time dateTime="${article.publishedAt}">${formatPublishedDate(article.publishedAt)}</time>`));
    assert.ok(html.includes(formatReadingTime(article.readingMinutes)));
  });

  it("has a save button and the tags", () => {
    assert.ok(html.includes(`aria-label="Save article: ${escapeHtml(article.title)}"`));
    assert.ok(html.includes('aria-pressed="false"'));
    for (const tag of article.tags) {
      assert.ok(html.includes(escapeHtml(tag)), tag);
    }
  });
});

describe("ArticleDetailView", () => {
  const html = renderToStaticMarkup(createElement(ArticleDetailView, { article }));

  it("has Back to Blog links at the top and the bottom", () => {
    assert.equal(countOf(html, /<a [^>]*href="\/blog"[^>]*>[^<]*Back to Blog<\/a>/g), 2);
    assert.ok(html.indexOf("Back to Blog") < html.indexOf("<article"));
    assert.ok(html.lastIndexOf("Back to Blog") > html.indexOf("</article>"));
    assert.ok(html.lastIndexOf("Back to Blog") > html.indexOf("Related articles"));
  });

  it("includes the general information note", () => {
    assert.ok(
      html.includes(
        "This article offers general information only and is not personal medical advice. For questions about your own eyes, speak with a qualified eye care professional.",
      ),
    );
  });

  it("has the progress bar, the table of contents and related articles", () => {
    assert.match(html, /role="progressbar"/);
    assert.match(html, /<nav [^>]*aria-label="Table of contents"/);
    assert.match(html, /Related articles/);
  });

  it("links every table of contents entry to a heading id in the body", () => {
    const hrefs = [...html.matchAll(/<a [^>]*href="#([^"]+)"/g)].map((match) => match[1]);
    const articleHtml = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
    const ids = [...articleHtml.matchAll(/<h[23] [^>]*id="([^"]+)"/g)].map((match) => match[1]);
    assert.ok(hrefs.length >= 3);
    assert.deepEqual(hrefs, ids);
  });

  it("measures the article element the progress bar targets", () => {
    // The id is on the <article> opening tag itself, and it is the only element with that id.
    const articleTag = html.match(/<article\b[^>]*>/);
    assert.ok(articleTag !== null);
    assert.ok(new RegExp(`\\sid="${ARTICLE_CONTENT_ID}"`).test(articleTag[0]), articleTag[0]);
    assert.equal(countOf(html, new RegExp(`\\sid="${ARTICLE_CONTENT_ID}"`, "g")), 1);

    // The ReadingProgress element rendered by the view receives that same id as its targetId.
    const tree = ArticleDetailView({ article });
    const progress = findElements(tree, (element) => element.type === ReadingProgress);
    assert.equal(progress.length, 1);
    assert.equal((progress[0].props as { targetId: string }).targetId, ARTICLE_CONTENT_ID);
    const articles = findElements(tree, (element) => element.type === "article");
    assert.equal(articles.length, 1);
    assert.equal((articles[0].props as { id?: string }).id, ARTICLE_CONTENT_ID);
  });

  it("does not use raw HTML injection", () => {
    assert.ok(!html.includes("dangerouslySetInnerHTML"));
  });
});

describe("every article detail view", () => {
  it("resolves through getArticleBySlug and renders without throwing", () => {
    const slugs = getAllSlugs();
    assert.equal(slugs.length, 14);
    for (const slug of slugs) {
      const found: Article | undefined = getArticleBySlug(slug);
      assert.ok(found !== undefined, slug);
      const markup = renderToStaticMarkup(createElement(ArticleDetailView, { article: found }));
      assert.ok(markup.includes(escapeHtml(found.title)), slug);
      assert.equal(countOf(markup, /<h1[ >]/g), 1, slug);
      assert.ok(countOf(markup, /<h2 [^>]*id="[^"]+"/g) >= 3, slug);
      const bodyMarkup = markup.slice(markup.indexOf("<article"), markup.indexOf("</article>"));
      const ids = [...bodyMarkup.matchAll(/<h[23] [^>]*id="([^"]+)"/g)].map((match) => match[1]);
      assert.equal(new Set(ids).size, ids.length, slug);
      const hrefs = [...markup.matchAll(/<a [^>]*href="#([^"]+)"/g)].map((match) => match[1]);
      assert.deepEqual(hrefs, ids, slug);
    }
  });

  it("returns undefined for an unknown slug", () => {
    assert.equal(getArticleBySlug("no-such-article"), undefined);
    assert.equal(getArticleBySlug("saved"), undefined);
  });
});

describe("article not-found page", () => {
  const html = renderToStaticMarkup(createElement(NotFound));

  it("has the site header, footer and a main landmark", () => {
    assert.match(html, /<header /);
    assert.match(html, /<main [^>]*id="main"/);
    assert.match(html, /<footer /);
  });

  it("shows a friendly message and a link back to the blog", () => {
    assert.match(html, /<h1[^>]*>[^<]*(couldn\u2019t|couldn&#x27;t|could not)[^<]*<\/h1>/i);
    assert.match(html, /<a [^>]*href="\/blog"[^>]*>[^<]*Blog[^<]*<\/a>/);
  });
});
