"use client";

import { useSavedArticles } from "../../../lib/blog/saved/use-saved-articles";
import styles from "./save-button.module.css";

export interface SaveButtonProps {
  slug: string;
  title: string;
  mode?: "toggle" | "remove";
}

export function SaveButton({ slug, title, mode = "toggle" }: SaveButtonProps) {
  const saved = useSavedArticles();

  if (mode === "remove") {
    return (
      <button
        type="button"
        className={`${styles.button} ${styles.remove}`}
        aria-label={`Remove ${title} from saved articles`}
        onClick={() => saved.remove(slug)}
      >
        Remove
      </button>
    );
  }

  const isSaved = saved.isSaved(slug);
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={`Save article: ${title}`}
      aria-pressed={isSaved}
      onClick={() => saved.toggle(slug)}
    >
      {isSaved ? "Saved" : "Save"}
    </button>
  );
}
