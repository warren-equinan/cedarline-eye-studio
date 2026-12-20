import { articleSources } from "../content/index.ts";
import { BLOG_PATH } from "../types.ts";
import type { Article, ArticleSummary } from "../types.ts";
import { calculateReadingMinutes } from "./reading-time.ts";

interface SelectionOptions {
  excludeSlugs?: readonly string[];
}

function compareNewest(a: Pick<Article, "publishedAt" | "slug">, b: Pick<Article, "publishedAt" | "slug">): number {
  if (a.publishedAt !== b.publishedAt) {
    return a.publishedAt < b.publishedAt ? 1 : -1;
  }
  return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
}

const articles: readonly Article[] = articleSources
  .map((source): Article => ({ ...source, readingMinutes: calculateReadingMinutes(source.content) }))
  .sort(compareNewest);

const articlesBySlug: ReadonlyMap<string, Article> = new Map(
  articles.map((article) => [article.slug, article]),
);

export function getAllArticles(): readonly Article[] {
  return articles;
}

export function getArticleBySlug(slug: string): Article | undefined {
  return articlesBySlug.get(slug);
}

export function getAllSlugs(): string[] {
  return articles.map((article) => article.slug);
}

export function toSummary(article: Article): ArticleSummary {
  const { content: _content, related: _related, ...summary } = article;
  return summary;
}

export function getArticleSummaries(): ArticleSummary[] {
  return articles.map(toSummary);
}

export function getFeaturedArticle(): ArticleSummary {
  const featured = articles.find((article) => article.featured === true);
  if (featured === undefined) {
    throw new Error("No featured article is defined");
  }
  return toSummary(featured);
}

function select(
  list: readonly Article[],
  limit: number,
  options: SelectionOptions | undefined,
): ArticleSummary[] {
  if (!Number.isFinite(limit) || limit < 1) {
    return [];
  }
  const excluded = new Set(options?.excludeSlugs ?? []);
  return list
    .filter((article) => !excluded.has(article.slug))
    .slice(0, Math.floor(limit))
    .map(toSummary);
}

export function getLatestArticles(limit: number, options?: SelectionOptions): ArticleSummary[] {
  return select(articles, limit, options);
}

export function getPopularArticles(limit: number, options?: SelectionOptions): ArticleSummary[] {
  const byPopularity = [...articles].sort(
    (a, b) => b.popularity - a.popularity || compareNewest(a, b),
  );
  return select(byPopularity, limit, options);
}

export function articleHref(slug: string): string {
  return `${BLOG_PATH}/${slug}`;
}
