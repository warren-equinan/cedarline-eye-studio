import type { Article, ArticleSummary } from "../types.ts";
import { getAllArticles, getArticleBySlug, toSummary } from "./articles.ts";

const DEFAULT_LIMIT = 3;

function relevance(base: Article, candidate: Article): number {
  const sharedTags = candidate.tags.filter((tag) => base.tags.includes(tag)).length;
  return 2 * sharedTags + (candidate.category === base.category ? 1 : 0);
}

export function getRelatedArticles(slug: string, limit: number = DEFAULT_LIMIT): ArticleSummary[] {
  const base = getArticleBySlug(slug);
  if (base === undefined || !Number.isFinite(limit) || limit < 1) {
    return [];
  }
  const max = Math.floor(limit);

  const chosen: Article[] = [];
  const taken = new Set<string>([base.slug]);

  for (const relatedSlug of base.related) {
    const related = getArticleBySlug(relatedSlug);
    if (related !== undefined && !taken.has(related.slug)) {
      taken.add(related.slug);
      chosen.push(related);
    }
  }

  const scored = getAllArticles()
    .filter((candidate) => !taken.has(candidate.slug))
    .map((candidate) => ({ candidate, score: relevance(base, candidate) }))
    .filter((entry) => entry.score > 0);

  // getAllArticles() is newest first with ties by slug and Array.prototype.sort is stable,
  // so equal scores keep that order.
  scored.sort((a, b) => b.score - a.score);

  for (const entry of scored) {
    chosen.push(entry.candidate);
  }

  return chosen.slice(0, max).map(toSummary);
}
