import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ContentBlock } from "../lib/blog/types.ts";
import { getTableOfContents, slugifyHeading } from "../lib/blog/logic/toc.ts";

const h2 = (text: string): ContentBlock => ({ type: "heading", level: 2, text });
const h3 = (text: string): ContentBlock => ({ type: "heading", level: 3, text });
const p = (text: string): ContentBlock => ({ type: "paragraph", text });

describe("slugifyHeading", () => {
  it("lowercases and joins words with hyphens", () => {
    assert.equal(slugifyHeading("Before You Arrive"), "before-you-arrive");
  });

  it("removes punctuation and collapses separators", () => {
    assert.equal(slugifyHeading("  What's next?  (Part 1) "), "what-s-next-part-1");
    assert.equal(slugifyHeading("A -- B"), "a-b");
  });

  it("strips accents", () => {
    assert.equal(slugifyHeading("Café lighting"), "cafe-lighting");
  });

  it("only produces safe id characters", () => {
    for (const text of ["<script>alert(1)</script>", "../../etc", 'a"b\'c', "50% & more", "日本語"]) {
      assert.match(slugifyHeading(text), /^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it("falls back to a non-empty id when nothing is left", () => {
    assert.equal(slugifyHeading("???"), "section");
    assert.equal(slugifyHeading(""), "section");
  });
});

describe("getTableOfContents", () => {
  it("lists h2 and h3 headings in document order and ignores other blocks", () => {
    const toc = getTableOfContents([
      p("Intro paragraph"),
      h2("First part"),
      p("Text"),
      h3("A detail"),
      { type: "list", ordered: false, items: ["a", "b"] },
      h2("Second part"),
      { type: "quote", text: "Quoted" },
    ]);
    assert.deepEqual(toc, [
      { id: "first-part", text: "First part", level: 2 },
      { id: "a-detail", text: "A detail", level: 3 },
      { id: "second-part", text: "Second part", level: 2 },
    ]);
  });

  it("returns an empty list when there are no headings", () => {
    assert.deepEqual(getTableOfContents([]), []);
    assert.deepEqual(getTableOfContents([p("Only text")]), []);
  });

  it("gives duplicate headings unique ids with numeric suffixes", () => {
    const toc = getTableOfContents([h2("Tips"), h3("Tips"), h2("Tips"), h2("Other")]);
    assert.deepEqual(
      toc.map((entry) => entry.id),
      ["tips", "tips-2", "tips-3", "other"],
    );
  });

  it("never reuses an id that a later heading already owns", () => {
    const toc = getTableOfContents([h2("Tips"), h2("Tips"), h2("Tips 2")]);
    const ids = toc.map((entry) => entry.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.equal(ids[0], "tips");
    assert.equal(ids[1], "tips-2");
  });

  it("keeps ids safe for hostile headings", () => {
    const toc = getTableOfContents([h2("<script>alert(1)</script>"), h2("../secret"), h3("???")]);
    for (const entry of toc) {
      assert.match(entry.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
    assert.equal(new Set(toc.map((entry) => entry.id)).size, toc.length);
    assert.equal(toc[0].text, "<script>alert(1)</script>");
  });

  it("is deterministic", () => {
    const content = [h2("A"), h2("A"), h3("B")];
    assert.deepEqual(getTableOfContents(content), getTableOfContents(content));
  });
});
