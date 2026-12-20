import { BLOG_PATH, CATEGORIES, DEFAULT_QUERY, SORT_OPTIONS } from "../types.ts";
import type { BlogQuery, CategoryFilter, SortKey } from "../types.ts";

type ParamSource =
  | { get(name: string): string | null }
  | Record<string, string | string[] | undefined>;

const MAX_SEARCH_LENGTH = 100;
const MAX_PAGE = 10000;

function readParam(params: ParamSource, name: string): string | undefined {
  if (typeof (params as { get?: unknown }).get === "function") {
    return (params as { get(name: string): string | null }).get(name) ?? undefined;
  }
  if (!Object.hasOwn(params, name)) {
    return undefined;
  }
  const value = (params as Record<string, unknown>)[name];
  const first: unknown = Array.isArray(value) ? value[0] : value;
  return typeof first === "string" ? first : undefined;
}

function isCategoryFilter(value: string): value is CategoryFilter {
  return value === "all" || CATEGORIES.some((category) => category.id === value);
}

function isSortKey(value: string): value is SortKey {
  return SORT_OPTIONS.some((option) => option.id === value);
}

function parsePage(value: string | undefined): number {
  const trimmed = (value ?? "").trim();
  if (!/^\d+$/.test(trimmed)) {
    return DEFAULT_QUERY.page;
  }
  const page = Number(trimmed);
  return Math.min(Math.max(page, 1), MAX_PAGE);
}

export function parseBlogQuery(params: ParamSource): BlogQuery {
  const category = readParam(params, "category") ?? "";
  const sort = readParam(params, "sort") ?? "";
  return {
    q: (readParam(params, "q") ?? "").trim().slice(0, MAX_SEARCH_LENGTH).trim(),
    category: isCategoryFilter(category) ? category : DEFAULT_QUERY.category,
    sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
    page: parsePage(readParam(params, "page")),
  };
}

export function serializeBlogQuery(query: BlogQuery): string {
  const params = new URLSearchParams();
  const q = query.q.trim();
  if (q !== DEFAULT_QUERY.q) {
    params.set("q", q);
  }
  if (isCategoryFilter(query.category) && query.category !== DEFAULT_QUERY.category) {
    params.set("category", query.category);
  }
  if (isSortKey(query.sort) && query.sort !== DEFAULT_QUERY.sort) {
    params.set("sort", query.sort);
  }
  if (Number.isFinite(query.page) && Math.floor(query.page) > DEFAULT_QUERY.page) {
    params.set("page", String(Math.floor(query.page)));
  }
  return params.toString();
}

export function buildBlogHref(query: BlogQuery): string {
  const search = serializeBlogQuery(query);
  return search === "" ? BLOG_PATH : `${BLOG_PATH}?${search}`;
}

export function updateBlogQuery(query: BlogQuery, patch: Partial<BlogQuery>): BlogQuery {
  return {
    q: patch.q ?? query.q,
    category: patch.category ?? query.category,
    sort: patch.sort ?? query.sort,
    page: patch.page ?? DEFAULT_QUERY.page,
  };
}
