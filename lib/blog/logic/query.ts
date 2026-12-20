import { DEFAULT_QUERY, PAGE_SIZE } from "../types.ts";
import type { ArticleSummary, BlogQuery, PaginatedResult, SortKey } from "../types.ts";

export function normalizeSearchText(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, " ");
}

export function matchesSearch(
  article: Pick<ArticleSummary, "title" | "summary">,
  q: string,
): boolean {
  const normalized = normalizeSearchText(q);
  if (normalized === "") {
    return true;
  }
  const haystack = normalizeSearchText(`${article.title} ${article.summary}`);
  return normalized.split(" ").every((word) => haystack.includes(word));
}

export function filterArticles<T extends ArticleSummary>(
  list: readonly T[],
  query: Pick<BlogQuery, "q" | "category">,
): T[] {
  return list.filter(
    (article) =>
      (query.category === "all" || article.category === query.category) &&
      matchesSearch(article, query.q),
  );
}

function compareText(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function compareNewest(a: ArticleSummary, b: ArticleSummary): number {
  return compareText(b.publishedAt, a.publishedAt) || compareText(a.slug, b.slug);
}

function compareOldest(a: ArticleSummary, b: ArticleSummary): number {
  return compareText(a.publishedAt, b.publishedAt) || compareText(a.slug, b.slug);
}

function compareReadingTime(a: ArticleSummary, b: ArticleSummary): number {
  return a.readingMinutes - b.readingMinutes || compareNewest(a, b);
}

export function sortArticles<T extends ArticleSummary>(list: readonly T[], sort: SortKey): T[] {
  const compare =
    sort === "oldest" ? compareOldest : sort === "reading-time" ? compareReadingTime : compareNewest;
  return [...list].sort(compare);
}

export function queryArticles(list: readonly ArticleSummary[], query: BlogQuery): ArticleSummary[] {
  return sortArticles(filterArticles(list, query), query.sort);
}

export function paginate<T>(
  items: readonly T[],
  page: number,
  pageSize: number = PAGE_SIZE,
): PaginatedResult<T> {
  const size = Number.isFinite(pageSize) && pageSize >= 1 ? Math.floor(pageSize) : PAGE_SIZE;
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / size));
  const requested = Number.isFinite(page) ? Math.floor(page) : 1;
  const current = Math.min(Math.max(requested, 1), totalPages);
  const start = (current - 1) * size;
  return {
    items: items.slice(start, start + size),
    page: current,
    pageSize: size,
    totalItems,
    totalPages,
  };
}

export function formatResultCount(count: number): string {
  if (count <= 0) {
    return "No articles found";
  }
  return count === 1 ? "1 article" : `${count} articles`;
}

export function isDefaultQuery(query: BlogQuery): boolean {
  return (
    query.q.trim() === DEFAULT_QUERY.q &&
    query.category === DEFAULT_QUERY.category &&
    query.sort === DEFAULT_QUERY.sort &&
    query.page === DEFAULT_QUERY.page
  );
}
