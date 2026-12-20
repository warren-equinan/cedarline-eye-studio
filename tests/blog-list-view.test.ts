import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getArticleSummaries } from "../lib/blog/logic/articles.ts";
import { formatResultCount, queryArticles } from "../lib/blog/logic/query.ts";
import { buildBlogHref } from "../lib/blog/logic/url-params.ts";
import { DEFAULT_QUERY, PAGE_SIZE } from "../lib/blog/types.ts";
import type { BlogQuery } from "../lib/blog/types.ts";
import "./helpers/tsx-hooks.ts";

const { BlogListingView } = await import("../components/blog/listing/blog-listing-view.tsx");
const { BlogSkeleton } = await import("../components/blog/listing/blog-skeleton.tsx");
const { getDiscoverySections, getPageItems } = await import("../components/blog/listing/listing-helpers.ts");
type ViewProps = import("../components/blog/listing/blog-listing-view.tsx").BlogListingViewProps;

const articles = getArticleSummaries();

// Static markup escapes "&" in attribute values.
function hrefOf(target: BlogQuery): string {
  return `href="${buildBlogHref(target).replace(/&/g, "&amp;")}"`;
}
const noop = () => {};

function renderView(overrides: Partial<ViewProps> = {}): string {
  const current = overrides.query ?? DEFAULT_QUERY;
  return renderToStaticMarkup(
    createElement(BlogListingView, {
      articles,
      query: current,
      searchText: current.q,
      savedCount: 0,
      onSearchChange: noop,
      onCategoryChange: noop,
      onSortChange: noop,
      onClear: noop,
      onPageChange: noop,
      ...overrides,
    }),
  );
}

function query(partial: Partial<BlogQuery>): BlogQuery {
  return { ...DEFAULT_QUERY, ...partial };
}

function cardCount(html: string): number {
  return (html.match(/<article /g) ?? []).length;
}

function section(html: string, heading: string): string {
  const start = html.indexOf(heading);
  assert.ok(start >= 0, `${heading} not found`);
  const end = html.indexOf("</section>", start);
  return html.slice(start, end);
}

function clearButton(html: string): string {
  const tags = html.match(/<button [^>]*>Clear filters<\/button>/g) ?? [];
  assert.ok(tags.length > 0, "Clear filters button not found");
  return tags[0] as string;
}

describe("BlogListingView default state", () => {
  const html = renderView();

  it("shows the count in a polite live region", () => {
    assert.match(html, /<p [^>]*aria-live="polite"[^>]*>14 articles<\/p>/);
  });

  it("shows the discovery sections: featured, latest and popular", () => {
    assert.ok(html.includes("Featured article"));
    assert.ok(html.includes("Latest articles"));
    assert.ok(html.includes("Popular articles"));
  });

  it("shows 6 cards in the results grid plus 1 + 3 + 3 discovery cards", () => {
    assert.equal(cardCount(html), PAGE_SIZE + 1 + 3 + 3);
    assert.equal(cardCount(section(html, "All articles")), PAGE_SIZE);
  });

  it("has no h1 (the page owns it) and uses h2 section headings", () => {
    assert.ok(!html.includes("<h1"));
    assert.match(html, /<h2[^>]*>All articles<\/h2>/);
  });

  it("lists the category buttons with aria-pressed", () => {
    for (const label of ["All", "Eye Care", "Eyewear", "Lifestyle", "Studio Updates"]) {
      assert.match(html, new RegExp(`<button [^>]*aria-pressed="(true|false)"[^>]*>${label}</button>`), label);
    }
    assert.match(html, /<button [^>]*aria-pressed="true"[^>]*>All<\/button>/);
    assert.match(html, /<button [^>]*aria-pressed="false"[^>]*>Eyewear<\/button>/);
  });

  it("has a search input and a sort select with the three sorts", () => {
    assert.match(html, /<input [^>]*type="search"/);
    assert.match(html, /<label [^>]*>Search articles<\/label>/);
    assert.ok(html.includes("Newest first"));
    assert.ok(html.includes("Oldest first"));
    assert.ok(html.includes("Reading time (shortest first)"));
    assert.match(html, /<option value="newest" selected="">/);
  });

  it("disables Clear filters in the default state", () => {
    assert.match(clearButton(html), /disabled=""/);
  });

  it("links to the saved page with the saved count", () => {
    assert.match(html, /<a [^>]*href="\/blog\/saved"[^>]*>Saved articles \(0\)<\/a>/);
    assert.ok(renderView({ savedCount: 3 }).includes("Saved articles (3)"));
  });

  it("renders pagination with numbered links, aria-current and Next", () => {
    assert.match(html, /<nav [^>]*aria-label="Pagination"/);
    assert.match(html, /<a [^>]*aria-current="page"[^>]*>1<\/a>/);
    assert.match(html, /<a [^>]*href="\/blog\?page=2"[^>]*>2<\/a>/);
    assert.match(html, /<a [^>]*href="\/blog\?page=3"[^>]*>3<\/a>/);
    assert.match(html, /<a [^>]*href="\/blog\?page=2"[^>]*>Next/);
    assert.doesNotMatch(html, /<a [^>]*>Previous/);
  });
});

describe("BlogListingView filtered and paged states", () => {
  it("hides the discovery sections when searching", () => {
    const html = renderView({ query: query({ q: "eye" }) });
    assert.ok(!html.includes("Featured article"));
    assert.ok(!html.includes("Latest articles"));
    assert.ok(!html.includes("Popular articles"));
  });

  it("hides the discovery sections when a category is active", () => {
    const html = renderView({ query: query({ category: "eyewear" }) });
    assert.ok(!html.includes("Featured article"));
    assert.match(html, /<button [^>]*aria-pressed="true"[^>]*>Eyewear<\/button>/);
    assert.match(html, /<button [^>]*aria-pressed="false"[^>]*>All<\/button>/);
  });

  it("hides the discovery sections beyond page 1", () => {
    const html = renderView({ query: query({ page: 2 }) });
    assert.ok(!html.includes("Featured article"));
    assert.ok(!html.includes("Popular articles"));
    assert.equal(cardCount(html), PAGE_SIZE);
  });

  it("keeps the discovery sections when only the sort changes", () => {
    const html = renderView({ query: query({ sort: "oldest" }) });
    assert.ok(html.includes("Featured article"));
    assert.ok(!/disabled=""[^>]*>Clear filters/.test(clearButton(html)) && !clearButton(html).includes("disabled"));
  });

  it("marks the current page and builds previous/next hrefs", () => {
    const html = renderView({ query: query({ category: "eyewear", sort: "oldest", page: 1 }) });
    const total = queryArticles(articles, query({ category: "eyewear" })).length;
    assert.ok(total >= 3);
    assert.ok(html.includes(formatResultCount(total)));

    const paged = renderView({ query: query({ sort: "reading-time", page: 2 }) });
    assert.match(paged, /<a [^>]*aria-current="page"[^>]*>2<\/a>/);
    assert.ok(paged.includes(hrefOf(query({ sort: "reading-time", page: 1 }))));
    assert.ok(paged.includes(hrefOf(query({ sort: "reading-time", page: 3 }))));
    assert.match(paged, /<a [^>]*rel="prev"[^>]*>Previous/);
    assert.match(paged, /<a [^>]*rel="next"[^>]*>Next/);
  });

  it("shows the last page for a page beyond the end", () => {
    const html = renderView({ query: query({ page: 99 }) });
    const lastPage = Math.ceil(articles.length / PAGE_SIZE);
    assert.match(html, new RegExp(`<a [^>]*aria-current="page"[^>]*>${lastPage}</a>`));
    assert.doesNotMatch(html, /<a [^>]*>Next/);
    assert.match(html, /<a [^>]*>Previous/);
    assert.equal(cardCount(html), articles.length - PAGE_SIZE * (lastPage - 1));
  });

  it("shows the singular count and no pagination for a single match", () => {
    const single = articles[0];
    const html = renderView({ query: query({ q: single.title }) });
    assert.match(html, /aria-live="polite"[^>]*>1 article<\/p>/);
    assert.ok(!html.includes('aria-label="Pagination"'));
    assert.equal(cardCount(html), 1);
  });

  it("enables Clear filters when a filter is active or search text is typed", () => {
    assert.ok(!clearButton(renderView({ query: query({ category: "lifestyle" }) })).includes("disabled"));
    assert.ok(!clearButton(renderView({ searchText: "  " })).includes("disabled"));
    assert.ok(!clearButton(renderView({ query: query({ page: 2 }) })).includes("disabled"));
  });

  it("reflects the typed search text in the input", () => {
    const html = renderView({ query: query({ q: "glasses" }), searchText: "glasses " });
    assert.match(html, /<input [^>]*value="glasses "/);
  });
});

describe("BlogListingView empty state", () => {
  const html = renderView({ query: query({ q: "zzzzqqqq" }) });

  it("shows a friendly message, the zero count and a Clear filters button", () => {
    assert.ok(html.includes("No articles found"));
    assert.ok(html.includes("No articles match"));
    assert.equal(cardCount(html), 0);
    const buttons = html.match(/<button [^>]*>Clear filters<\/button>/g) ?? [];
    assert.equal(buttons.length, 2);
    assert.ok(buttons.every((button) => !button.includes("disabled")));
    assert.ok(!html.includes('aria-label="Pagination"'));
  });
});

describe("BlogSkeleton", () => {
  const html = renderToStaticMarkup(createElement(BlogSkeleton));

  it("is a status region with an accessible loading text", () => {
    assert.match(html, /role="status"/);
    assert.ok(html.includes("Loading articles"));
  });

  it("has placeholder cards that are hidden from assistive tech", () => {
    assert.ok(html.includes('aria-hidden="true"'));
    assert.ok(!html.includes("<h1"));
  });
});

describe("getDiscoverySections", () => {
  const sections = getDiscoverySections(articles);

  it("picks the single featured article", () => {
    assert.equal(sections.featured?.featured, true);
  });

  it("excludes the featured article from latest and popular", () => {
    const featuredSlug = sections.featured?.slug;
    assert.equal(sections.latest.length, 3);
    assert.equal(sections.popular.length, 3);
    assert.ok(sections.latest.every((article) => article.slug !== featuredSlug));
    assert.ok(sections.popular.every((article) => article.slug !== featuredSlug));
  });

  it("orders latest newest first and popular by popularity", () => {
    const dates = sections.latest.map((article) => article.publishedAt);
    assert.deepEqual([...dates].sort().reverse(), dates);
    const scores = sections.popular.map((article) => article.popularity);
    assert.deepEqual([...scores].sort((a, b) => b - a), scores);
    const maxOthers = Math.max(
      ...articles.filter((a) => !a.featured && !sections.popular.includes(a)).map((a) => a.popularity),
    );
    assert.ok(scores.every((score) => score >= maxOthers));
  });

  it("copes with an empty list", () => {
    const empty = getDiscoverySections([]);
    assert.equal(empty.featured, undefined);
    assert.deepEqual(empty.latest, []);
    assert.deepEqual(empty.popular, []);
  });
});

describe("getPageItems", () => {
  it("lists every page when there are few", () => {
    assert.deepEqual(getPageItems(1, 3), [1, 2, 3]);
  });

  it("collapses long ranges with ellipses around the current page", () => {
    assert.deepEqual(getPageItems(1, 10), [1, 2, "ellipsis", 10]);
    assert.deepEqual(getPageItems(5, 10), [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    assert.deepEqual(getPageItems(10, 10), [1, "ellipsis", 9, 10]);
  });

  it("returns a single page for one page", () => {
    assert.deepEqual(getPageItems(1, 1), [1]);
  });
});
