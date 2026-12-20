import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ArticleSummary, BlogQuery, CategoryId } from "../lib/blog/types.ts";
import { DEFAULT_QUERY, PAGE_SIZE } from "../lib/blog/types.ts";
import {
  filterArticles,
  formatResultCount,
  isDefaultQuery,
  matchesSearch,
  normalizeSearchText,
  paginate,
  queryArticles,
  sortArticles,
} from "../lib/blog/logic/query.ts";

function make(
  slug: string,
  overrides: Partial<ArticleSummary> = {},
): ArticleSummary {
  return {
    slug,
    title: `Title of ${slug}`,
    summary: `Summary of ${slug}.`,
    category: "eye-care",
    tags: [],
    publishedAt: "2026-01-01",
    author: { id: "a", name: "Author", role: "Role" },
    cover: { src: `/blog/covers/${slug}.svg`, alt: "Cover", width: 1200, height: 630 },
    popularity: 1,
    readingMinutes: 3,
    ...overrides,
  };
}

const fixtures: ArticleSummary[] = [
  make("a", {
    title: "Choosing Frames",
    summary: "A guide to picking frames that suit your face.",
    category: "eyewear",
    publishedAt: "2026-03-01",
    readingMinutes: 4,
  }),
  make("b", {
    title: "Desk Comfort",
    summary: "Small habits for long screen days.",
    category: "eye-care",
    publishedAt: "2026-02-01",
    readingMinutes: 2,
  }),
  make("c", {
    title: "Travel Light",
    summary: "Packing glasses and frames for a trip.",
    category: "lifestyle",
    publishedAt: "2026-04-01",
    readingMinutes: 4,
  }),
  make("d", {
    title: "Studio News",
    summary: "What is new at the studio.",
    category: "studio-updates",
    publishedAt: "2026-01-01",
    readingMinutes: 2,
  }),
];

const slugs = (list: readonly { slug: string }[]) => list.map((item) => item.slug);

describe("normalizeSearchText", () => {
  it("trims, lowercases and collapses whitespace", () => {
    assert.equal(normalizeSearchText("  Hello   WORLD \n"), "hello world");
    assert.equal(normalizeSearchText(""), "");
    assert.equal(normalizeSearchText("   "), "");
  });
});

describe("matchesSearch", () => {
  const article = { title: "Choosing Frames", summary: "A guide for your face shape." };

  it("matches everything for an empty or blank query", () => {
    assert.equal(matchesSearch(article, ""), true);
    assert.equal(matchesSearch(article, "   "), true);
  });

  it("matches in the title", () => {
    assert.equal(matchesSearch(article, "choosing"), true);
  });

  it("matches in the summary", () => {
    assert.equal(matchesSearch(article, "shape"), true);
  });

  it("is case-insensitive", () => {
    assert.equal(matchesSearch(article, "FRAMES"), true);
    assert.equal(matchesSearch({ title: "ABC", summary: "" }, "abc"), true);
  });

  it("trims surrounding whitespace and tolerates repeated spaces", () => {
    assert.equal(matchesSearch(article, "  frames  "), true);
    assert.equal(matchesSearch(article, "choosing    frames"), true);
  });

  it("requires every word, in the title or summary", () => {
    assert.equal(matchesSearch(article, "frames shape"), true);
    assert.equal(matchesSearch(article, "frames lenses"), false);
  });

  it("returns false when nothing matches", () => {
    assert.equal(matchesSearch(article, "zzz"), false);
  });

  it("treats special characters as plain text", () => {
    assert.equal(matchesSearch(article, "<script>"), false);
    assert.equal(matchesSearch(article, ".*"), false);
    assert.equal(matchesSearch({ title: "C++ tips", summary: "" }, "c++"), true);
  });
});

describe("filterArticles", () => {
  it("returns every article for the default query", () => {
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "", category: "all" })), ["a", "b", "c", "d"]);
  });

  it("filters by category", () => {
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "", category: "eyewear" })), ["a"]);
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "", category: "studio-updates" })), ["d"]);
  });

  it("filters by search text", () => {
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "frames", category: "all" })), ["a", "c"]);
  });

  it("combines search and category", () => {
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "frames", category: "lifestyle" })), ["c"]);
    assert.deepEqual(slugs(filterArticles(fixtures, { q: "frames", category: "eye-care" })), []);
  });

  it("keeps the input order and does not mutate it", () => {
    const copy = [...fixtures];
    filterArticles(fixtures, { q: "", category: "all" });
    assert.deepEqual(fixtures, copy);
  });

  it("preserves extra properties of the items", () => {
    const extended = fixtures.map((item) => ({ ...item, extra: item.slug }));
    const result = filterArticles(extended, { q: "", category: "eyewear" });
    assert.equal(result[0].extra, "a");
  });
});

describe("sortArticles", () => {
  it("sorts newest first", () => {
    assert.deepEqual(slugs(sortArticles(fixtures, "newest")), ["c", "a", "b", "d"]);
  });

  it("sorts oldest first", () => {
    assert.deepEqual(slugs(sortArticles(fixtures, "oldest")), ["d", "b", "a", "c"]);
  });

  it("sorts by reading time, shortest first, ties newest first", () => {
    assert.deepEqual(slugs(sortArticles(fixtures, "reading-time")), ["b", "d", "c", "a"]);
  });

  it("breaks date ties by slug in both date orders", () => {
    const tied = [
      make("z", { publishedAt: "2026-05-01" }),
      make("m", { publishedAt: "2026-05-01" }),
      make("q", { publishedAt: "2026-05-01" }),
    ];
    assert.deepEqual(slugs(sortArticles(tied, "newest")), ["m", "q", "z"]);
    assert.deepEqual(slugs(sortArticles(tied, "oldest")), ["m", "q", "z"]);
  });

  it("breaks reading time and date ties by slug", () => {
    const tied = [make("y"), make("x"), make("w")];
    assert.deepEqual(slugs(sortArticles(tied, "reading-time")), ["w", "x", "y"]);
  });

  it("does not mutate the input and returns a new array", () => {
    const input = [...fixtures];
    const result = sortArticles(input, "oldest");
    assert.deepEqual(slugs(input), ["a", "b", "c", "d"]);
    assert.notEqual(result, input);
  });

  it("handles an empty list", () => {
    assert.deepEqual(sortArticles([], "newest"), []);
  });
});

describe("queryArticles", () => {
  it("filters and then sorts, without paginating", () => {
    const many = Array.from({ length: 10 }, (_, index) =>
      make(`s${String(index).padStart(2, "0")}`, {
        publishedAt: `2026-02-${String(index + 1).padStart(2, "0")}`,
      }),
    );
    const result = queryArticles(many, DEFAULT_QUERY);
    assert.equal(result.length, 10);
    assert.equal(result[0].slug, "s09");
  });

  it("applies search, category and sort together", () => {
    const query: BlogQuery = { q: "frames", category: "all", sort: "oldest", page: 3 };
    assert.deepEqual(slugs(queryArticles(fixtures, query)), ["a", "c"]);
  });

  it("returns an empty list when nothing matches", () => {
    assert.deepEqual(queryArticles(fixtures, { ...DEFAULT_QUERY, q: "nothing here" }), []);
  });
});

describe("paginate", () => {
  const items = Array.from({ length: 14 }, (_, index) => index + 1);

  it("uses the page size constant by default", () => {
    assert.equal(PAGE_SIZE, 6);
    assert.equal(paginate(items, 1).pageSize, 6);
  });

  it("returns the first page", () => {
    const result = paginate(items, 1);
    assert.deepEqual(result.items, [1, 2, 3, 4, 5, 6]);
    assert.equal(result.page, 1);
    assert.equal(result.totalItems, 14);
    assert.equal(result.totalPages, 3);
  });

  it("returns a middle page", () => {
    const result = paginate(items, 2);
    assert.deepEqual(result.items, [7, 8, 9, 10, 11, 12]);
    assert.equal(result.page, 2);
  });

  it("returns a shorter last page", () => {
    const result = paginate(items, 3);
    assert.deepEqual(result.items, [13, 14]);
    assert.equal(result.page, 3);
  });

  it("clamps a page beyond the last page to the last page", () => {
    const result = paginate(items, 99);
    assert.equal(result.page, 3);
    assert.deepEqual(result.items, [13, 14]);
  });

  it("clamps zero, negative and invalid pages to the first page", () => {
    for (const page of [0, -4, Number.NaN, Number.POSITIVE_INFINITY * -1]) {
      assert.equal(paginate(items, page).page, 1);
    }
    assert.equal(paginate(items, 2.9).page, 2);
  });

  it("gives one page for an empty result", () => {
    const result = paginate([], 5);
    assert.deepEqual(result.items, []);
    assert.equal(result.page, 1);
    assert.equal(result.totalPages, 1);
    assert.equal(result.totalItems, 0);
  });

  it("handles an exact multiple of the page size", () => {
    const result = paginate([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 2);
    assert.equal(result.totalPages, 2);
    assert.deepEqual(result.items, [7, 8, 9, 10, 11, 12]);
  });

  it("supports a custom page size and does not mutate the input", () => {
    const input = [1, 2, 3, 4, 5];
    const result = paginate(input, 2, 2);
    assert.deepEqual(result.items, [3, 4]);
    assert.equal(result.pageSize, 2);
    assert.equal(result.totalPages, 3);
    assert.deepEqual(input, [1, 2, 3, 4, 5]);
  });
});

describe("formatResultCount", () => {
  it("handles zero, one and many", () => {
    assert.equal(formatResultCount(0), "No articles found");
    assert.equal(formatResultCount(1), "1 article");
    assert.equal(formatResultCount(2), "2 articles");
    assert.equal(formatResultCount(14), "14 articles");
  });
});

describe("isDefaultQuery", () => {
  it("is true for the default query", () => {
    assert.equal(isDefaultQuery(DEFAULT_QUERY), true);
    assert.equal(isDefaultQuery({ q: "", category: "all", sort: "newest", page: 1 }), true);
  });

  it("is false when any field differs", () => {
    assert.equal(isDefaultQuery({ ...DEFAULT_QUERY, q: "frames" }), false);
    const category: CategoryId = "eyewear";
    assert.equal(isDefaultQuery({ ...DEFAULT_QUERY, category }), false);
    assert.equal(isDefaultQuery({ ...DEFAULT_QUERY, sort: "oldest" }), false);
    assert.equal(isDefaultQuery({ ...DEFAULT_QUERY, page: 2 }), false);
  });
});
