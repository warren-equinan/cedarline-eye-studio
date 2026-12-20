import type { ContentBlock, TocEntry } from "../types.ts";

export function slugifyHeading(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug === "" ? "section" : slug;
}

export function getTableOfContents(content: readonly ContentBlock[]): TocEntry[] {
  const used = new Set<string>();
  const entries: TocEntry[] = [];

  for (const block of content) {
    if (block.type !== "heading") {
      continue;
    }
    const base = slugifyHeading(block.text);
    let id = base;
    let suffix = 2;
    while (used.has(id)) {
      id = `${base}-${suffix}`;
      suffix += 1;
    }
    used.add(id);
    entries.push({ id, text: block.text, level: block.level });
  }

  return entries;
}
