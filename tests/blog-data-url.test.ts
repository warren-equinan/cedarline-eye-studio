import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_QUERY } from "../lib/blog/types.ts";
import type { BlogQuery } from "../lib/blog/types.ts";
import {
  buildBlogHref,
  parseBlogQuery,
  serializeBlogQuery,
  updateBlogQuery,
} from "../lib/blog/logic/url-params.ts";

const fromString = (search: string) => parseBlogQuery(new URLSearchParams(search));

describe("parseBlogQuery", () => {
  it("returns the defaults when there are no parameters", () => {
    assert.deepEqual(fromString(""), DEFAULT_QUERY);
    assert.deepEqual(parseBlogQuery({}), DEFAULT_QUERY);
  });

  it("reads valid values from URLSearchParams", () => {
    assert.deepEqual(fromString("q=frames&category=eyewear&sort=oldest&page=2"), {
      q: "frames",
      category: "eyewear",
      sort: "oldest",
      page: 2,
    });
  });

  it("reads valid values from a plain record", () => {
    assert.deepEqual(
      parseBlogQuery({ q: "lenses", category: "eye-care", sort: "reading-time", page: "3" }),
      { q: "lenses", category: "eye-care", sort: "reading-time", page: 3 },
    );
  });

  it("accepts every category and sort id", () => {
    for (const category of ["eye-care", "eyewear", "lifestyle", "studio-updates", "all"]) {
      assert.equal(fromString(`category=${category}`).category, category);
    }
    for (const sort of ["newest", "oldest", "reading-time"]) {
      assert.equal(fromString(`sort=${sort}`).sort, sort);
    }
  });

  it("trims the search text", () => {
    assert.equal(fromString("q=%20%20frames%20%20").q, "frames");
    assert.equal(fromString("q=%20%20").q, "");
  });

  it("limits the length of the search text", () => {
    assert.ok(fromString(`q=${"a".repeat(1000)}`).q.length <= 100);
  });

  it("falls back to defaults for invalid category and sort", () => {
    assert.equal(fromString("category=unknown").category, "all");
    assert.equal(fromString("category=EYEWEAR").category, "all");
    assert.equal(fromString("category=").category, "all");
    assert.equal(fromString("sort=popular").sort, "newest");
    assert.equal(fromString("sort=").sort, "newest");
  });

  it("uses the first value of array parameters", () => {
    const query = parseBlogQuery({
      q: ["first", "second"],
      category: ["lifestyle", "eyewear"],
      sort: ["oldest", "newest"],
      page: ["4", "2"],
    });
    assert.deepEqual(query, { q: "first", category: "lifestyle", sort: "oldest", page: 4 });
  });

  it("handles empty and undefined array parameters", () => {
    assert.deepEqual(parseBlogQuery({ q: [], page: [], category: undefined }), DEFAULT_QUERY);
  });

  it("uses the first value of repeated URLSearchParams keys", () => {
    assert.equal(fromString("page=2&page=3").page, 2);
  });

  it("falls back to page 1 for invalid pages", () => {
    for (const page of ["0", "-1", "-5", "abc", "", "1.5", "2e3", "0x10", " ", "NaN", "Infinity", "1 2"]) {
      assert.equal(fromString(`page=${encodeURIComponent(page)}`).page, 1, `page=${page}`);
    }
  });

  it("accepts surrounding whitespace around a valid page", () => {
    assert.equal(fromString("page=%204%20").page, 4);
  });

  it("keeps huge pages as a safe integer", () => {
    const page = fromString("page=99999999999999999999999999").page;
    assert.ok(Number.isSafeInteger(page));
    assert.ok(page >= 1);
  });

  it("keeps hostile text as plain data", () => {
    const script = fromString("q=%3Cscript%3Ealert(1)%3C%2Fscript%3E");
    assert.equal(script.q, "<script>alert(1)</script>");
    const traversal = fromString("q=..%2F..%2Fetc%2Fpasswd&category=..%2F&sort=%3Cscript%3E&page=..%2F");
    assert.equal(traversal.q, "../../etc/passwd");
    assert.equal(traversal.category, "all");
    assert.equal(traversal.sort, "newest");
    assert.equal(traversal.page, 1);
  });

  it("rejects hostile category, sort and page values", () => {
    const query = parseBlogQuery({
      q: undefined,
      category: "<script>alert(1)</script>",
      sort: "../oldest",
      page: "<script>",
    });
    assert.deepEqual(query, DEFAULT_QUERY);
  });

  it("does not pick up unrelated parameters or prototype keys", () => {
    assert.deepEqual(fromString("service=eye-exam&foo=bar"), DEFAULT_QUERY);
    assert.deepEqual(parseBlogQuery({ __proto__: { q: "x" } } as never), DEFAULT_QUERY);
  });

  it("accepts any object with a get method", () => {
    const query = parseBlogQuery({ get: (name: string) => (name === "q" ? "hi" : null) });
    assert.equal(query.q, "hi");
  });
});

describe("serializeBlogQuery", () => {
  it("returns an empty string for the defaults", () => {
    assert.equal(serializeBlogQuery(DEFAULT_QUERY), "");
  });

  it("omits default values and has no leading question mark", () => {
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, category: "eyewear" }), "category=eyewear");
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, sort: "newest", page: 1 }), "");
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, page: 2 }), "page=2");
  });

  it("uses a stable order: q, category, sort, page", () => {
    assert.equal(
      serializeBlogQuery({ page: 2, sort: "oldest", category: "lifestyle", q: "tips" }),
      "q=tips&category=lifestyle&sort=oldest&page=2",
    );
  });

  it("encodes special characters", () => {
    const encoded = serializeBlogQuery({ ...DEFAULT_QUERY, q: "a&b=c d/é<>" });
    assert.ok(!encoded.includes("<"));
    assert.ok(!encoded.includes(">"));
    assert.ok(!encoded.includes(" "));
    assert.equal(new URLSearchParams(encoded).get("q"), "a&b=c d/é<>");
    assert.equal(encoded.split("&").length, 1);
  });

  it("omits blank search text and trims it", () => {
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, q: "   " }), "");
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, q: "  frames " }), "q=frames");
  });

  it("omits invalid pages", () => {
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, page: 0 }), "");
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, page: -3 }), "");
    assert.equal(serializeBlogQuery({ ...DEFAULT_QUERY, page: Number.NaN }), "");
  });
});

describe("buildBlogHref", () => {
  it("returns the bare path for the defaults", () => {
    assert.equal(buildBlogHref(DEFAULT_QUERY), "/blog");
  });

  it("appends the serialized query", () => {
    assert.equal(
      buildBlogHref({ q: "", category: "eyewear", sort: "oldest", page: 1 }),
      "/blog?category=eyewear&sort=oldest",
    );
    assert.equal(buildBlogHref({ ...DEFAULT_QUERY, page: 3 }), "/blog?page=3");
  });
});

describe("round trip", () => {
  const queries: BlogQuery[] = [
    DEFAULT_QUERY,
    { q: "frames", category: "eyewear", sort: "oldest", page: 2 },
    { q: "a&b=c d/é<>#%", category: "lifestyle", sort: "reading-time", page: 12 },
    { q: "<script>alert(1)</script>", category: "all", sort: "newest", page: 1 },
    { q: "../../x", category: "studio-updates", sort: "newest", page: 1 },
    { q: "plus + sign", category: "eye-care", sort: "newest", page: 5 },
  ];

  it("parses what it serializes", () => {
    for (const query of queries) {
      assert.deepEqual(fromString(serializeBlogQuery(query)), query);
    }
  });

  it("parses the query of a built href", () => {
    for (const query of queries) {
      const href = buildBlogHref(query);
      const search = href.includes("?") ? href.slice(href.indexOf("?") + 1) : "";
      assert.deepEqual(fromString(search), query);
    }
  });

  it("serializes what it parses to a canonical form", () => {
    const parsed = fromString("sort=newest&page=1&category=all&q=");
    assert.equal(serializeBlogQuery(parsed), "");
  });
});

describe("updateBlogQuery", () => {
  const current: BlogQuery = { q: "frames", category: "eyewear", sort: "oldest", page: 3 };

  it("resets the page to 1 when changing search, category or sort", () => {
    assert.equal(updateBlogQuery(current, { q: "lenses" }).page, 1);
    assert.equal(updateBlogQuery(current, { category: "lifestyle" }).page, 1);
    assert.equal(updateBlogQuery(current, { sort: "newest" }).page, 1);
  });

  it("keeps the patched page when the patch contains one", () => {
    assert.equal(updateBlogQuery(current, { page: 5 }).page, 5);
    assert.equal(updateBlogQuery(current, { q: "x", page: 2 }).page, 2);
  });

  it("keeps the other fields", () => {
    assert.deepEqual(updateBlogQuery(current, { q: "lenses" }), {
      q: "lenses",
      category: "eyewear",
      sort: "oldest",
      page: 1,
    });
  });

  it("does not mutate the input", () => {
    const copy = { ...current };
    updateBlogQuery(current, { q: "other", page: 9 });
    assert.deepEqual(current, copy);
  });

  it("resets the page for an empty patch", () => {
    assert.equal(updateBlogQuery(current, {}).page, 1);
  });
});
