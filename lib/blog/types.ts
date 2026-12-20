export const BLOG_PATH = "/blog";
export const SAVED_PATH = "/blog/saved";
export const PAGE_SIZE = 6;

export const CATEGORIES = [
  { id: "eye-care", label: "Eye Care" },
  { id: "eyewear", label: "Eyewear" },
  { id: "lifestyle", label: "Lifestyle" },
  { id: "studio-updates", label: "Studio Updates" },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]["id"];
export type CategoryFilter = CategoryId | "all";

export const SORT_OPTIONS = [
  { id: "newest", label: "Newest first" },
  { id: "oldest", label: "Oldest first" },
  { id: "reading-time", label: "Reading time (shortest first)" },
] as const;
export type SortKey = (typeof SORT_OPTIONS)[number]["id"];

export interface BlogQuery {
  q: string;
  category: CategoryFilter;
  sort: SortKey;
  page: number; // 1-based
}
export const DEFAULT_QUERY: BlogQuery = { q: "", category: "all", sort: "newest", page: 1 };

export interface Author { id: string; name: string; role: string }
export interface ArticleCover { src: string; alt: string; width: number; height: number }

export type ContentBlock =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: readonly string[] }
  | { type: "quote"; text: string; attribution?: string };

export interface ArticleSource {
  slug: string;
  title: string;
  summary: string;
  category: CategoryId;
  tags: readonly string[];
  publishedAt: string; // YYYY-MM-DD
  author: Author;
  cover: ArticleCover; // src is a site path such as "/blog/covers/<slug>.svg"
  featured?: boolean;
  popularity: number; // editorial score, higher is more popular
  related: readonly string[]; // slugs, ordered by relevance
  content: readonly ContentBlock[];
}
export interface Article extends ArticleSource { readingMinutes: number }
export type ArticleSummary = Omit<Article, "content" | "related">;

export interface TocEntry { id: string; text: string; level: 2 | 3 }
export interface PaginatedResult<T> {
  items: readonly T[];
  page: number; // clamped to 1..totalPages
  pageSize: number;
  totalItems: number;
  totalPages: number; // at least 1
}
