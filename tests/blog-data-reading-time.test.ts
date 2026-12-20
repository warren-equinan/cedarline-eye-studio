import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ContentBlock } from "../lib/blog/types.ts";
import {
  WORDS_PER_MINUTE,
  calculateReadingMinutes,
  countWords,
} from "../lib/blog/logic/reading-time.ts";

function words(count: number): string {
  return Array.from({ length: count }, (_, index) => `word${index}`).join(" ");
}

function paragraphOf(count: number): ContentBlock[] {
  return [{ type: "paragraph", text: words(count) }];
}

describe("reading time", () => {
  it("uses 200 words per minute", () => {
    assert.equal(WORDS_PER_MINUTE, 200);
  });

  it("counts words in every block type", () => {
    const content: ContentBlock[] = [
      { type: "heading", level: 2, text: "Two words" },
      { type: "paragraph", text: "One two three" },
      { type: "list", ordered: false, items: ["alpha beta", "gamma"] },
      { type: "quote", text: "Quote of four words", attribution: "Someone Else" },
    ];
    assert.equal(countWords(content), 2 + 3 + 3 + 4 + 2);
  });

  it("ignores extra whitespace and empty text", () => {
    const content: ContentBlock[] = [
      { type: "paragraph", text: "  spaced \n  out\twords  " },
      { type: "paragraph", text: "" },
      { type: "list", ordered: true, items: ["", "  "] },
    ];
    assert.equal(countWords(content), 3);
    assert.equal(countWords([]), 0);
  });

  it("returns at least one minute", () => {
    assert.equal(calculateReadingMinutes([]), 1);
    assert.equal(calculateReadingMinutes(paragraphOf(1)), 1);
    assert.equal(calculateReadingMinutes(paragraphOf(200)), 1);
  });

  it("rounds up to the next minute", () => {
    assert.equal(calculateReadingMinutes(paragraphOf(201)), 2);
    assert.equal(calculateReadingMinutes(paragraphOf(400)), 2);
    assert.equal(calculateReadingMinutes(paragraphOf(401)), 3);
    assert.equal(calculateReadingMinutes(paragraphOf(900)), 5);
  });

  it("gives the same result for the same content", () => {
    const content = paragraphOf(555);
    assert.equal(calculateReadingMinutes(content), calculateReadingMinutes(content));
    assert.equal(calculateReadingMinutes(content), calculateReadingMinutes(paragraphOf(555)));
  });
});
