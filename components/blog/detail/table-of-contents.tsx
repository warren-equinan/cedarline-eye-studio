import type { TocEntry } from "../../../lib/blog/types";
import styles from "./article-detail.module.css";

export interface TableOfContentsProps {
  entries: readonly TocEntry[];
}

export function TableOfContents({ entries }: TableOfContentsProps) {
  if (entries.length === 0) {
    return null;
  }
  return (
    <nav className={styles.toc} aria-label="Table of contents">
      <p className={styles.tocTitle}>On this page</p>
      <ol className={styles.tocList}>
        {entries.map((entry) => (
          <li key={entry.id} data-level={entry.level} className={entry.level === 3 ? styles.tocSub : undefined}>
            <a href={`#${entry.id}`}>{entry.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
