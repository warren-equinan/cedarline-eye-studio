import { formatPublishedDate, formatReadingTime, getCategoryLabel } from "../../../lib/blog/logic/format";
import type { Article } from "../../../lib/blog/types";
import { SaveButton } from "../shared/save-button";
import styles from "./article-detail.module.css";

export interface ArticleHeaderProps {
  article: Article;
}

export function ArticleHeader({ article }: ArticleHeaderProps) {
  return (
    <header className={styles.header}>
      <p className={`eyebrow ${styles.category}`}>{getCategoryLabel(article.category)}</p>
      <h1 className={styles.title}>{article.title}</h1>
      <p className={styles.summary}>{article.summary}</p>
      <div className={styles.byline}>
        <p className={styles.author}>
          <strong>{article.author.name}</strong>
          <span>{article.author.role}</span>
        </p>
        <p className={styles.facts}>
          <time dateTime={article.publishedAt}>{formatPublishedDate(article.publishedAt)}</time>
          <span>{formatReadingTime(article.readingMinutes)}</span>
        </p>
        <SaveButton slug={article.slug} title={article.title} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG covers */}
      <img
        className={styles.cover}
        src={article.cover.src}
        alt={article.cover.alt}
        width={article.cover.width}
        height={article.cover.height}
        decoding="async"
      />
      {article.tags.length > 0 && (
        <ul className={styles.tags} aria-label="Tags">
          {article.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </header>
  );
}
