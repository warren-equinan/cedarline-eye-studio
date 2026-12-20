import { getRelatedArticles } from "../../../lib/blog/logic/related";
import { ArticleCard } from "../shared/article-card";
import styles from "./article-detail.module.css";

export interface RelatedArticlesProps {
  slug: string;
}

export function RelatedArticles({ slug }: RelatedArticlesProps) {
  const related = getRelatedArticles(slug, 3);
  if (related.length === 0) {
    return null;
  }
  return (
    <section className={styles.related} aria-labelledby="related-title">
      <h2 id="related-title" className={styles.relatedTitle}>Related articles</h2>
      <div className={styles.relatedGrid}>
        {related.map((article) => (
          <ArticleCard key={article.slug} article={article} headingLevel={3} />
        ))}
      </div>
    </section>
  );
}
