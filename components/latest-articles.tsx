import { getLatestArticles } from "../lib/blog/logic/articles";
import { BLOG_PATH } from "../lib/blog/types";
import { ArticleCard } from "./blog/shared/article-card";
import styles from "./latest-articles.module.css";

export function LatestArticles() {
  const articles = getLatestArticles(3);
  return (
    <section id="articles" className={styles.section} aria-labelledby="articles-title">
      <div className="container">
        <div className={styles.intro}>
          <div>
            <p className="eyebrow">From the blog</p>
            <h2 id="articles-title">Latest articles</h2>
          </div>
          <p>General eye care, eyewear and studio news to read at your own pace.</p>
        </div>
        <div className={styles.grid}>
          {articles.map((article) => (
            <ArticleCard key={article.slug} article={article} headingLevel={3} />
          ))}
        </div>
        <p className={styles.more}>
          <a className="button button-secondary" href={BLOG_PATH}>View all articles</a>
        </p>
      </div>
    </section>
  );
}
