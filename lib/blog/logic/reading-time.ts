import type { ContentBlock } from "../types.ts";

export const WORDS_PER_MINUTE = 200;

function countTextWords(text: string): number {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function countBlockWords(block: ContentBlock): number {
  switch (block.type) {
    case "heading":
    case "paragraph":
      return countTextWords(block.text);
    case "list":
      return block.items.reduce((total, item) => total + countTextWords(item), 0);
    case "quote":
      return countTextWords(block.text) + countTextWords(block.attribution ?? "");
  }
}

export function countWords(content: readonly ContentBlock[]): number {
  return content.reduce((total, block) => total + countBlockWords(block), 0);
}

export function calculateReadingMinutes(content: readonly ContentBlock[]): number {
  return Math.max(1, Math.ceil(countWords(content) / WORDS_PER_MINUTE));
}
