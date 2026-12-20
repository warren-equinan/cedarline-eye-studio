import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { articleSources } from "../lib/blog/content/index.ts";
import { authors } from "../lib/blog/content/authors.ts";
import { tags } from "../lib/blog/content/tags.ts";
import { calculateReadingMinutes, countWords } from "../lib/blog/logic/reading-time.ts";
import { getTableOfContents } from "../lib/blog/logic/toc.ts";
import { CATEGORIES } from "../lib/blog/types.ts";
import type { ContentBlock } from "../lib/blog/types.ts";

const publicDir = new URL("../public", import.meta.url);

function textsOf(block: ContentBlock): string[] {
  switch (block.type) {
    case "heading":
    case "paragraph":
      return [block.text];
    case "list":
      return [...block.items];
    case "quote":
      return block.attribution === undefined ? [block.text] : [block.text, block.attribution];
  }
}

describe("article sources", () => {
  it("contains exactly 14 articles, at least the 12 required", () => {
    assert.ok(articleSources.length >= 12);
    assert.equal(articleSources.length, 14);
  });

  it("has the planned number of articles per category, at least 3 each", () => {
    const counts = new Map<string, number>();
    for (const article of articleSources) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    for (const category of CATEGORIES) {
      assert.ok((counts.get(category.id) ?? 0) >= 3, category.id);
    }
    assert.equal(counts.get("eye-care"), 4);
    assert.equal(counts.get("eyewear"), 4);
    assert.equal(counts.get("lifestyle"), 3);
    assert.equal(counts.get("studio-updates"), 3);
    assert.equal(counts.size, CATEGORIES.length);
  });

  it("has unique slugs that are URL safe and never 'saved'", () => {
    const slugs = articleSources.map((article) => article.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) {
      assert.match(slug, /^[a-z0-9-]+$/);
      assert.notEqual(slug, "saved");
    }
  });

  it("has unique titles", () => {
    const titles = articleSources.map((article) => article.title);
    assert.equal(new Set(titles).size, titles.length);
  });

  it("has valid ISO dates in 2026, none in the future and all distinct", () => {
    const dates = articleSources.map((article) => article.publishedAt);
    assert.equal(new Set(dates).size, dates.length);
    for (const date of dates) {
      assert.match(date, /^\d{4}-\d{2}-\d{2}$/);
      const parsed = new Date(`${date}T00:00:00Z`);
      assert.ok(!Number.isNaN(parsed.getTime()), date);
      assert.equal(parsed.toISOString().slice(0, 10), date);
      assert.ok(date >= "2026-01-01" && date <= "2026-12-31", date);
      assert.ok(date <= "2026-12-20", `${date} is after 2026-12-20`);
    }
  });

  it("spreads the dates across the year", () => {
    const months = new Set(articleSources.map((article) => article.publishedAt.slice(5, 7)));
    assert.ok(months.size >= 8);
  });

  it("points every cover at an existing file in public/", () => {
    for (const article of articleSources) {
      assert.equal(article.cover.src, `/blog/covers/${article.slug}.svg`);
      assert.equal(article.cover.width, 1200);
      assert.equal(article.cover.height, 630);
      assert.ok(article.cover.alt.trim().length > 0, `${article.slug} cover alt`);
      const file = new URL(`.${article.cover.src}`, `${publicDir.href}/`);
      assert.ok(existsSync(file), `${article.cover.src} is missing`);
    }
  });

  it("has a distinct cover file for every article", () => {
    const contents = articleSources.map((article) =>
      readFileSync(new URL(`.${article.cover.src}`, `${publicDir.href}/`), "utf8"),
    );
    assert.equal(new Set(contents).size, contents.length);
  });

  it("uses only tags from the vocabulary, with no duplicates", () => {
    assert.ok(tags.length >= 8);
    assert.equal(new Set(tags).size, tags.length);
    for (const tag of tags) {
      assert.match(tag, /^[a-z0-9-]+$/);
    }
    for (const article of articleSources) {
      assert.ok(article.tags.length >= 2, `${article.slug} tags`);
      assert.equal(new Set(article.tags).size, article.tags.length);
      for (const tag of article.tags) {
        assert.ok(tags.includes(tag), `${article.slug}: unknown tag ${tag}`);
      }
    }
  });

  it("uses only authors from the author list and has 3 fictional authors", () => {
    assert.equal(authors.length, 3);
    assert.equal(new Set(authors.map((author) => author.id)).size, 3);
    for (const article of articleSources) {
      assert.ok(
        authors.some((author) => author.id === article.author.id),
        article.slug,
      );
      const author = authors.find((candidate) => candidate.id === article.author.id);
      assert.deepEqual(article.author, author);
    }
  });

  it("has explicit related slugs that exist, are not the article itself and are unique", () => {
    const slugs = new Set(articleSources.map((article) => article.slug));
    for (const article of articleSources) {
      assert.ok(article.related.length >= 1, `${article.slug} related`);
      assert.equal(new Set(article.related).size, article.related.length);
      for (const related of article.related) {
        assert.ok(slugs.has(related), `${article.slug} relates to unknown ${related}`);
        assert.notEqual(related, article.slug);
      }
    }
  });

  it("has exactly one featured article", () => {
    const featured = articleSources.filter((article) => article.featured === true);
    assert.equal(featured.length, 1);
  });

  it("has an integer popularity score for every article", () => {
    for (const article of articleSources) {
      assert.ok(Number.isInteger(article.popularity), article.slug);
      assert.ok(article.popularity > 0, article.slug);
    }
  });

  it("has at least 3 h2 headings and a first block that is not a heading", () => {
    for (const article of articleSources) {
      const h2 = article.content.filter((block) => block.type === "heading" && block.level === 2);
      assert.ok(h2.length >= 3, `${article.slug} has ${h2.length} h2`);
      assert.notEqual(article.content[0].type, "heading", `${article.slug} starts with a heading`);
    }
  });

  it("has a table of contents with unique ids for every article", () => {
    for (const article of articleSources) {
      const toc = getTableOfContents(article.content);
      assert.ok(toc.length >= 3);
      assert.equal(new Set(toc.map((entry) => entry.id)).size, toc.length);
    }
  });

  it("has no empty text anywhere", () => {
    for (const article of articleSources) {
      const fields = [
        article.slug,
        article.title,
        article.summary,
        article.author.name,
        article.author.role,
        ...article.tags,
      ];
      for (const field of fields) {
        assert.ok(field.trim().length > 0, `${article.slug}: empty field`);
      }
      for (const block of article.content) {
        const texts = textsOf(block);
        assert.ok(texts.length > 0, `${article.slug}: empty block`);
        for (const text of texts) {
          assert.ok(text.trim().length > 0, `${article.slug}: empty text in ${block.type}`);
          assert.equal(text, text.trim(), `${article.slug}: untrimmed text`);
        }
      }
    }
  });

  it("contains plain text only, with no markup or markdown syntax", () => {
    for (const article of articleSources) {
      for (const block of article.content) {
        for (const text of textsOf(block)) {
          assert.ok(!/<[a-z/][^>]*>/i.test(text), `${article.slug}: HTML in "${text.slice(0, 40)}"`);
          assert.ok(!/^#{1,6}\s/.test(text), `${article.slug}: markdown heading`);
          assert.ok(!text.includes("**"), `${article.slug}: markdown bold`);
          assert.ok(!/\]\(/.test(text), `${article.slug}: markdown link`);
        }
      }
    }
  });

  it("keeps titles and summaries at a card-friendly length", () => {
    for (const article of articleSources) {
      assert.ok(article.title.length <= 70, `${article.slug} title length`);
      assert.ok(article.summary.length >= 60 && article.summary.length <= 200, `${article.slug} summary length`);
    }
  });

  it("has article lengths between roughly 350 and 900 words", () => {
    for (const article of articleSources) {
      const words = countWords(article.content);
      assert.ok(words >= 350 && words <= 950, `${article.slug} has ${words} words`);
    }
  });

  it("has at least 3 distinct reading times", () => {
    const minutes = new Set(articleSources.map((article) => calculateReadingMinutes(article.content)));
    assert.ok(minutes.size >= 3, [...minutes].join(","));
  });

  it("does not contain medical statistics or treatment promises", () => {
    const banned = /\d+\s?%|\bpercent\b|\bcure[sd]?\b|\bdiagnos(e|is|es|ed)\b|\bguarantee[sd]?\b/i;
    for (const article of articleSources) {
      const text = [article.title, article.summary, ...article.content.flatMap(textsOf)].join(" ");
      assert.ok(!banned.test(text), `${article.slug}: ${text.match(banned)?.[0]}`);
    }
  });
});

describe("cover files", () => {
  const svgs = articleSources.map((article) => ({
    slug: article.slug,
    svg: readFileSync(new URL(`../public${article.cover.src}`, import.meta.url), "utf8"),
  }));

  it("are SVG files with a 1200 by 630 viewBox", () => {
    for (const { slug, svg } of svgs) {
      assert.match(svg, /<svg[^>]*viewBox="0 0 1200 630"/, slug);
    }
  });

  it("contain no text, scripts or external references", () => {
    for (const { slug, svg } of svgs) {
      assert.ok(!/<text|<title|<desc|<script|<image|<foreignObject|<style|@import/i.test(svg), slug);
      assert.ok(!/href\s*=/i.test(svg), `${slug}: href`);
      assert.ok(!/url\(\s*["']?(?!#)/i.test(svg), `${slug}: external url()`);
      assert.ok(!/\son[a-z]+\s*=/i.test(svg), `${slug}: event handler`);
      const withoutNamespace = svg.replace('xmlns="http://www.w3.org/2000/svg"', "");
      assert.ok(!/https?:|\/\//i.test(withoutNamespace), `${slug}: external link`);
    }
  });

  it("use only the brand palette", () => {
    const palette = new Set([
      "#20342e",
      "#53645d",
      "#f8f6f0",
      "#fffefa",
      "#d7ded2",
      "#2d5748",
      "#e4ebde",
      "#bcda94",
    ]);
    for (const { slug, svg } of svgs) {
      const colors = svg.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [];
      assert.ok(colors.length > 0, slug);
      for (const color of colors) {
        assert.ok(palette.has(color.toLowerCase()), `${slug}: ${color}`);
      }
    }
  });
});
