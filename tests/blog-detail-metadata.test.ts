import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { getAllArticles, getArticleBySlug } from "../lib/blog/logic/articles.ts";
import { buildArticleMetadata, buildNotFoundMetadata } from "../lib/blog/detail/metadata.ts";

const article = getAllArticles()[0];

describe("buildArticleMetadata", () => {
  const metadata = buildArticleMetadata(article);

  it("uses the article title and the studio name", () => {
    assert.equal(metadata.title, `${article.title} | Cedarline Eye Studio`);
  });

  it("uses the summary as the description", () => {
    assert.equal(metadata.description, article.summary);
  });

  it("lists the tags as keywords", () => {
    assert.deepEqual(metadata.keywords, [...article.tags]);
  });

  it("describes the article for sharing without images", () => {
    const og = metadata.openGraph as Record<string, unknown>;
    assert.equal(og.type, "article");
    assert.equal(og.title, `${article.title} | Cedarline Eye Studio`);
    assert.equal(og.description, article.summary);
    assert.equal(og.publishedTime, article.publishedAt);
    assert.deepEqual(og.authors, [article.author.name]);
    assert.equal("images" in og, false);
  });

  it("sets no canonical URL", () => {
    assert.equal(metadata.alternates, undefined);
  });

  it("gives a friendly title for an unknown slug", () => {
    const missing = buildArticleMetadata(getArticleBySlug("no-such-article"));
    assert.equal(missing.title, "Article not found | Cedarline Eye Studio");
    assert.equal(typeof missing.description, "string");
    assert.ok((missing.description as string).length > 10);
    assert.equal(missing.openGraph, undefined);
  });

  it("builds the same not-found metadata directly", () => {
    assert.deepEqual(buildNotFoundMetadata(), buildArticleMetadata(undefined));
  });

  it("builds distinct titles and descriptions for every article", () => {
    const titles = new Set<string>();
    for (const item of getAllArticles()) {
      const built = buildArticleMetadata(item);
      assert.equal(built.title, `${item.title} | Cedarline Eye Studio`);
      assert.equal(built.description, item.summary);
      titles.add(String(built.title));
    }
    assert.equal(titles.size, getAllArticles().length);
  });
});
