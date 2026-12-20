import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { articleSources } from "../lib/blog/content/index.ts";
import { getAllSlugs, getArticleBySlug } from "../lib/blog/logic/articles.ts";
import { getRelatedArticles } from "../lib/blog/logic/related.ts";

function score(slug: string, otherSlug: string): number {
  const base = getArticleBySlug(slug);
  const other = getArticleBySlug(otherSlug);
  assert.ok(base && other);
  const shared = other.tags.filter((tag) => base.tags.includes(tag)).length;
  return 2 * shared + (other.category === base.category ? 1 : 0);
}

describe("getRelatedArticles", () => {
  it("returns an empty list for an unknown slug", () => {
    assert.deepEqual(getRelatedArticles("not-a-real-slug"), []);
    assert.deepEqual(getRelatedArticles(""), []);
  });

  it("defaults to 3 results and respects the limit", () => {
    for (const slug of getAllSlugs()) {
      assert.equal(getRelatedArticles(slug).length, 3, slug);
      assert.equal(getRelatedArticles(slug, 1).length, 1);
      const five = getRelatedArticles(slug, 5).length;
      assert.ok(five >= 3 && five <= 5, `${slug}: ${five}`);
      assert.deepEqual(getRelatedArticles(slug, 0), []);
      assert.deepEqual(getRelatedArticles(slug, -1), []);
    }
  });

  it("never includes the article itself and has no duplicates", () => {
    for (const slug of getAllSlugs()) {
      const result = getRelatedArticles(slug, 13).map((item) => item.slug);
      assert.ok(!result.includes(slug), slug);
      assert.equal(new Set(result).size, result.length, slug);
    }
  });

  it("puts explicit related slugs first, in the given order", () => {
    for (const source of articleSources) {
      const result = getRelatedArticles(source.slug, 3).map((item) => item.slug);
      const expected = source.related.slice(0, 3);
      assert.deepEqual(result.slice(0, expected.length), expected, source.slug);
    }
  });

  it("fills with candidates ordered by score, then newest, then slug", () => {
    for (const source of articleSources) {
      const explicit = new Set(source.related);
      const result = getRelatedArticles(source.slug, 13).map((item) => getArticleBySlug(item.slug)!);
      const rest = result.slice(source.related.length);
      for (const item of rest) {
        assert.ok(!explicit.has(item.slug));
        assert.ok(score(source.slug, item.slug) > 0, `${source.slug} -> ${item.slug} has score 0`);
      }
      for (let index = 1; index < rest.length; index += 1) {
        const previous = rest[index - 1];
        const current = rest[index];
        const previousScore = score(source.slug, previous.slug);
        const currentScore = score(source.slug, current.slug);
        assert.ok(
          previousScore > currentScore ||
            (previousScore === currentScore &&
              (previous.publishedAt > current.publishedAt ||
                (previous.publishedAt === current.publishedAt && previous.slug < current.slug))),
          `${source.slug}: ${previous.slug} before ${current.slug}`,
        );
      }
    }
  });

  it("excludes candidates with a score of 0", () => {
    for (const source of articleSources) {
      const result = getRelatedArticles(source.slug, 13);
      for (const item of result) {
        if (!source.related.includes(item.slug)) {
          assert.ok(score(source.slug, item.slug) > 0);
        }
      }
    }
  });

  it("returns summaries without content or related", () => {
    const [first] = getRelatedArticles(articleSources[0].slug);
    assert.ok(!("content" in first));
    assert.ok(!("related" in first));
    assert.ok(first.readingMinutes >= 1);
  });

  it("is deterministic", () => {
    const slug = articleSources[3].slug;
    assert.deepEqual(getRelatedArticles(slug, 8), getRelatedArticles(slug, 8));
  });
});
