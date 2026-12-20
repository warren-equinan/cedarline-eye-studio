import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { articleSources } from "../lib/blog/content/index.ts";
import {
  articleHref,
  getAllArticles,
  getAllSlugs,
  getArticleBySlug,
  getArticleSummaries,
  getFeaturedArticle,
  getLatestArticles,
  getPopularArticles,
  toSummary,
} from "../lib/blog/logic/articles.ts";
import { calculateReadingMinutes } from "../lib/blog/logic/reading-time.ts";

const slugs = (list: readonly { slug: string }[]) => list.map((item) => item.slug);

describe("getAllArticles", () => {
  it("returns every article with its reading time calculated from content", () => {
    const articles = getAllArticles();
    assert.equal(articles.length, articleSources.length);
    for (const article of articles) {
      assert.equal(article.readingMinutes, calculateReadingMinutes(article.content));
      assert.ok(article.readingMinutes >= 1);
    }
  });

  it("is sorted newest first, ties broken by slug", () => {
    const articles = getAllArticles();
    for (let index = 1; index < articles.length; index += 1) {
      const previous = articles[index - 1];
      const current = articles[index];
      assert.ok(
        previous.publishedAt > current.publishedAt ||
          (previous.publishedAt === current.publishedAt && previous.slug < current.slug),
      );
    }
  });

  it("does not change the order of the sources", () => {
    const before = slugs(articleSources);
    getAllArticles();
    assert.deepEqual(slugs(articleSources), before);
  });
});

describe("getArticleBySlug", () => {
  it("finds every article by its exact slug", () => {
    for (const source of articleSources) {
      const article = getArticleBySlug(source.slug);
      assert.ok(article);
      assert.equal(article.slug, source.slug);
      assert.equal(article.title, source.title);
    }
  });

  it("is an exact match", () => {
    const slug = articleSources[0].slug;
    assert.equal(getArticleBySlug(slug.toUpperCase()), undefined);
    assert.equal(getArticleBySlug(` ${slug}`), undefined);
    assert.equal(getArticleBySlug(`${slug}/`), undefined);
    assert.equal(getArticleBySlug(""), undefined);
    assert.equal(getArticleBySlug("saved"), undefined);
    assert.equal(getArticleBySlug("not-a-real-slug"), undefined);
    assert.equal(getArticleBySlug("__proto__"), undefined);
    assert.equal(getArticleBySlug("constructor"), undefined);
  });
});

describe("getAllSlugs", () => {
  it("lists every slug exactly once", () => {
    const all = getAllSlugs();
    assert.equal(all.length, 14);
    assert.equal(new Set(all).size, all.length);
    assert.deepEqual([...all].sort(), slugs(articleSources).sort());
  });
});

describe("toSummary and getArticleSummaries", () => {
  it("drops content and related but keeps the card data", () => {
    const article = getAllArticles()[0];
    const summary = toSummary(article);
    assert.ok(!("content" in summary));
    assert.ok(!("related" in summary));
    assert.equal(summary.slug, article.slug);
    assert.equal(summary.readingMinutes, article.readingMinutes);
    assert.deepEqual(summary.cover, article.cover);
    assert.deepEqual(summary.author, article.author);
    assert.deepEqual(summary.tags, article.tags);
    assert.equal(summary.popularity, article.popularity);
  });

  it("returns every summary newest first", () => {
    const summaries = getArticleSummaries();
    assert.deepEqual(slugs(summaries), slugs(getAllArticles()));
    for (const summary of summaries) {
      assert.ok(!("content" in summary));
      assert.ok(!("related" in summary));
    }
  });

  it("returns a fresh array each time", () => {
    assert.notEqual(getArticleSummaries(), getArticleSummaries());
  });
});

describe("getFeaturedArticle", () => {
  it("returns the one featured article as a summary", () => {
    const featured = getFeaturedArticle();
    assert.equal(featured.featured, true);
    assert.ok(!("content" in featured));
    assert.equal(slugs(getArticleSummaries().filter((item) => item.featured)).length, 1);
  });
});

describe("getLatestArticles", () => {
  it("returns the newest articles in order, respecting the limit", () => {
    const newest = slugs(getArticleSummaries());
    assert.deepEqual(slugs(getLatestArticles(3)), newest.slice(0, 3));
    assert.deepEqual(slugs(getLatestArticles(1)), newest.slice(0, 1));
    assert.equal(getLatestArticles(100).length, 14);
  });

  it("returns nothing for a zero, negative or invalid limit", () => {
    assert.deepEqual(getLatestArticles(0), []);
    assert.deepEqual(getLatestArticles(-2), []);
    assert.deepEqual(getLatestArticles(Number.NaN), []);
  });

  it("excludes the given slugs and still fills the limit", () => {
    const newest = slugs(getArticleSummaries());
    const result = getLatestArticles(3, { excludeSlugs: [newest[0], newest[2]] });
    assert.deepEqual(slugs(result), [newest[1], newest[3], newest[4]]);
  });

  it("excludes the featured article when asked", () => {
    const featured = getFeaturedArticle();
    const result = getLatestArticles(3, { excludeSlugs: [featured.slug] });
    assert.equal(result.length, 3);
    assert.ok(!slugs(result).includes(featured.slug));
  });

  it("ignores unknown excluded slugs", () => {
    assert.deepEqual(
      slugs(getLatestArticles(2, { excludeSlugs: ["nope"] })),
      slugs(getArticleSummaries()).slice(0, 2),
    );
  });
});

describe("getPopularArticles", () => {
  it("orders by popularity, then newest, respecting the limit", () => {
    const result = getPopularArticles(14);
    assert.equal(result.length, 14);
    for (let index = 1; index < result.length; index += 1) {
      const previous = result[index - 1];
      const current = result[index];
      assert.ok(
        previous.popularity > current.popularity ||
          (previous.popularity === current.popularity && previous.publishedAt >= current.publishedAt),
      );
    }
    assert.equal(getPopularArticles(3).length, 3);
    assert.deepEqual(slugs(getPopularArticles(3)), slugs(result).slice(0, 3));
  });

  it("returns nothing for a zero or negative limit", () => {
    assert.deepEqual(getPopularArticles(0), []);
    assert.deepEqual(getPopularArticles(-1), []);
  });

  it("excludes the given slugs", () => {
    const featured = getFeaturedArticle();
    const result = getPopularArticles(3, { excludeSlugs: [featured.slug] });
    assert.equal(result.length, 3);
    assert.ok(!slugs(result).includes(featured.slug));
    const all = slugs(getPopularArticles(14)).filter((slug) => slug !== featured.slug);
    assert.deepEqual(slugs(result), all.slice(0, 3));
  });

  it("has a clear top three without ties at the boundary", () => {
    const [, , third, fourth] = getPopularArticles(4);
    assert.ok(third.popularity > fourth.popularity);
  });
});

describe("articleHref", () => {
  it("builds the detail path", () => {
    assert.equal(articleHref("my-article"), "/blog/my-article");
    for (const slug of getAllSlugs()) {
      assert.equal(articleHref(slug), `/blog/${slug}`);
    }
  });
});
