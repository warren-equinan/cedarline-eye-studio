import Link from "next/link";
import { formatPublishedDate, formatReadingTime, getCategoryLabel } from "../../../lib/blog/logic/format";
import { BLOG_PATH } from "../../../lib/blog/types";
import type { ArticleSummary } from "../../../lib/blog/types";
import { SaveButton } from "./save-button";
import styles from "./article-card.module.css";

export interface ArticleCardProps {
  article: ArticleSummary;
  headingLevel?: 2 | 3 | 4;
  saveMode?: "toggle" | "remove";
  priority?: boolean;
}

export function ArticleCard({
  article,
  headingLevel = 3,
  saveMode = "toggle",
  priority = false,
}: ArticleCardProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={styles.card}>
      {/* eslint-disable-next-line @next/next/no-img-element -- local SVG covers */}
      <img
        className={styles.image}
        src={article.cover.src}
        alt={article.cover.alt}
        width={article.cover.width}
        height={article.cover.height}
        loading={priority ? undefined : "lazy"}
        decoding="async"
      />
      <div className={styles.body}>
        <span className={styles.category}>{getCategoryLabel(article.category)}</span>
        <Heading className={styles.title}>
          <Link href={`${BLOG_PATH}/${article.slug}`}>{article.title}</Link>
        </Heading>
        <p className={styles.summary}>{article.summary}</p>
        <div className={styles.meta}>
          <p className={styles.facts}>
            <time dateTime={article.publishedAt}>{formatPublishedDate(article.publishedAt)}</time>
            <span>{formatReadingTime(article.readingMinutes)}</span>
          </p>
          <SaveButton slug={article.slug} title={article.title} mode={saveMode} />
        </div>
      </div>
    </article>
  );
}
