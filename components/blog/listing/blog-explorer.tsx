"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { pruneSaved } from "../../../lib/blog/saved/saved";
import { useSavedArticles } from "../../../lib/blog/saved/use-saved-articles";
import { buildBlogHref, parseBlogQuery, updateBlogQuery } from "../../../lib/blog/logic/url-params";
import { BLOG_PATH } from "../../../lib/blog/types";
import type { ArticleSummary, BlogQuery, CategoryFilter, SortKey } from "../../../lib/blog/types";
import { BlogListingView } from "./blog-listing-view";

export function BlogExplorer({ articles }: { articles: readonly ArticleSummary[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = useMemo(() => parseBlogQuery(searchParams), [searchParams]);
  const saved = useSavedArticles();

  // The input is controlled by local state so typing is never lost while the URL catches up.
  const [searchText, setSearchText] = useState(query.q);
  const pushedSearches = useRef<string[]>([]);
  const seenSearch = useRef(query.q);
  const pendingPage = useRef<number | null>(null);

  useEffect(() => {
    // Our own URL updates are expected; any other change (back/forward) resets the input.
    const pushed = pushedSearches.current;
    const index = pushed.lastIndexOf(query.q);
    if (index >= 0) {
      pushedSearches.current = pushed.slice(index + 1);
      seenSearch.current = query.q;
    } else if (query.q !== seenSearch.current) {
      pushedSearches.current = [];
      seenSearch.current = query.q;
      setSearchText(query.q);
    }
  });

  useEffect(() => {
    if (pendingPage.current !== null && pendingPage.current === query.page) {
      pendingPage.current = null;
      document.getElementById("all-articles")?.scrollIntoView({ block: "start" });
    }
  });

  function replaceWith(next: BlogQuery) {
    router.replace(buildBlogHref(next), { scroll: false });
  }

  // The query as the visitor currently sees it, including text the URL has not caught up with.
  const shown: BlogQuery = { ...query, q: searchText.trim() };

  function handleSearchChange(text: string) {
    setSearchText(text);
    const q = text.trim();
    const last = pushedSearches.current.at(-1) ?? query.q;
    if (q === last) {
      return;
    }
    pushedSearches.current = [...pushedSearches.current, q];
    replaceWith(updateBlogQuery(query, { q }));
  }

  function handleCategoryChange(category: CategoryFilter) {
    replaceWith(updateBlogQuery(shown, { category }));
  }

  function handleSortChange(sort: SortKey) {
    replaceWith(updateBlogQuery(shown, { sort }));
  }

  function handleClear() {
    pushedSearches.current = [];
    setSearchText("");
    router.replace(BLOG_PATH, { scroll: false });
  }

  function handlePageChange(page: number) {
    pendingPage.current = page;
    replaceWith(updateBlogQuery(shown, { page }));
  }

  const savedCount = pruneSaved(
    saved.slugs,
    articles.map((article) => article.slug),
  ).length;

  return (
    <BlogListingView
      articles={articles}
      query={query}
      searchText={searchText}
      savedCount={savedCount}
      onSearchChange={handleSearchChange}
      onCategoryChange={handleCategoryChange}
      onSortChange={handleSortChange}
      onClear={handleClear}
      onPageChange={handlePageChange}
    />
  );
}
