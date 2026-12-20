import { BLOG_PATH } from "../../../lib/blog/types";
import type { ArticleSummary } from "../../../lib/blog/types";
import { ArticleCard } from "../shared/article-card";
import styles from "./blog-listing.module.css";

export interface SavedArticlesViewProps {
  ready: boolean;
  articles: readonly ArticleSummary[];
}

export function SavedArticlesView({ ready, articles }: SavedArticlesViewProps) {
  if (!ready) {
    return (
      <p role="status" className={styles.statusMessage}>
        Loading saved articles
      </p>
    );
  }

  const label = articles.length === 1 ? "1 saved article" : `${articles.length} saved articles`;
  return (
    <div>
      <p className={styles.count} aria-live="polite" aria-atomic="true">
        {label}
      </p>
      {articles.length === 0 ? (
        <div className={styles.empty}>
          <p>You haven&rsquo;t saved any articles yet. Use the Save button on an article to keep it here.</p>
          <a className="button" href={BLOG_PATH}>
            Browse articles
          </a>
        </div>
      ) : (
        <div className={styles.grid}>
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} headingLevel={2} saveMode="remove" />
          ))}
        </div>
      )}
    </div>
  );
}
