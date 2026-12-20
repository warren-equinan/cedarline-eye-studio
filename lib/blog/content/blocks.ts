import type { ArticleCover, ContentBlock } from "../types.ts";

export function h2(text: string): ContentBlock {
  return { type: "heading", level: 2, text };
}

export function h3(text: string): ContentBlock {
  return { type: "heading", level: 3, text };
}

export function p(text: string): ContentBlock {
  return { type: "paragraph", text };
}

export function ul(...items: string[]): ContentBlock {
  return { type: "list", ordered: false, items };
}

export function ol(...items: string[]): ContentBlock {
  return { type: "list", ordered: true, items };
}

export function quote(text: string, attribution?: string): ContentBlock {
  return attribution === undefined
    ? { type: "quote", text }
    : { type: "quote", text, attribution };
}

export function cover(slug: string, alt: string): ArticleCover {
  return { src: `/blog/covers/${slug}.svg`, alt, width: 1200, height: 630 };
}
