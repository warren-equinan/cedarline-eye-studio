"use client";

import { useSavedArticles } from "../../../lib/blog/saved/use-saved-articles";
import type { ArticleSummary } from "../../../lib/blog/types";
import { getSavedArticles } from "./listing-helpers";
import { SavedArticlesView } from "./saved-articles-view";

export function SavedArticles({ articles }: { articles: readonly ArticleSummary[] }) {
  const saved = useSavedArticles();
  return <SavedArticlesView ready={saved.ready} articles={getSavedArticles(articles, saved.slugs)} />;
}
