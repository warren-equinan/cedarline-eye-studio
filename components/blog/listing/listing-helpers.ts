import { sortArticles } from "../../../lib/blog/logic/query";
import type { ArticleSummary } from "../../../lib/blog/types";

export const DISCOVERY_LIMIT = 3;

export interface DiscoverySections {
  featured: ArticleSummary | undefined;
  latest: ArticleSummary[];
  popular: ArticleSummary[];
}

// Featured, latest and popular are derived from the summaries the page already has,
// so the client bundle never needs the article content or the server-side loaders.
export function getDiscoverySections(articles: readonly ArticleSummary[]): DiscoverySections {
  const featured = articles.find((article) => article.featured);
  const others = sortArticles(
    articles.filter((article) => article.slug !== featured?.slug),
    "newest",
  );
  const popular = [...others].sort((a, b) => b.popularity - a.popularity);
  return {
    featured,
    latest: others.slice(0, DISCOVERY_LIMIT),
    popular: popular.slice(0, DISCOVERY_LIMIT),
  };
}

export type PageItem = number | "ellipsis";

// First, last and the current page with its neighbours; gaps of one page are filled in.
export function getPageItems(current: number, total: number): PageItem[] {
  const pages = new Set<number>([1, total]);
  for (let page = current - 1; page <= current + 1; page += 1) {
    if (page >= 1 && page <= total) {
      pages.add(page);
    }
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((page, index) => {
    const previous = sorted[index - 1];
    if (previous !== undefined) {
      if (page - previous === 2) {
        items.push(previous + 1);
      } else if (page - previous > 2) {
        items.push("ellipsis");
      }
    }
    items.push(page);
  });
  return items;
}

// Saved slugs are stored oldest first; the saved page shows the newest first and
// ignores slugs of articles that no longer exist.
export function getSavedArticles(
  articles: readonly ArticleSummary[],
  slugs: readonly string[],
): ArticleSummary[] {
  const bySlug = new Map(articles.map((article) => [article.slug, article]));
  const saved: ArticleSummary[] = [];
  for (const slug of [...slugs].reverse()) {
    const article = bySlug.get(slug);
    if (article !== undefined) {
      saved.push(article);
    }
  }
  return saved;
}
