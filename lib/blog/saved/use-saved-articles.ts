"use client";

import { useSyncExternalStore } from "react";
import { getBrowserSavedStore } from "./store.ts";

export interface SavedArticles {
  ready: boolean;
  slugs: readonly string[];
  isSaved(slug: string): boolean;
  toggle(slug: string): void;
  remove(slug: string): void;
}

export function useSavedArticles(): SavedArticles {
  const store = getBrowserSavedStore();
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return {
    ready: snapshot.ready,
    slugs: snapshot.slugs,
    isSaved: (slug) => snapshot.slugs.includes(slug),
    toggle: store.toggle,
    remove: store.remove,
  };
}
