import Link from "next/link";
import { getTableOfContents } from "../../../lib/blog/logic/toc";
import { BLOG_PATH } from "../../../lib/blog/types";
import type { Article } from "../../../lib/blog/types";
import { ArticleBody } from "./article-body";
import { ArticleHeader } from "./article-header";
import { ReadingProgress } from "./reading-progress";
import { RelatedArticles } from "./related-articles";
import { TableOfContents } from "./table-of-contents";
import styles from "./article-detail.module.css";

export const ARTICLE_CONTENT_ID = "article-content";

export interface ArticleDetailViewProps {
  article: Article;
}

export function ArticleDetailView({ article }: ArticleDetailViewProps) {
  return (
    <>
      <ReadingProgress targetId={ARTICLE_CONTENT_ID} />
      <div className={styles.page}>
        <Link className={styles.backLink} href={BLOG_PATH}>
          &larr; Back to Blog
        </Link>
        <article id={ARTICLE_CONTENT_ID} className={styles.article}>
          <ArticleHeader article={article} />
          <TableOfContents entries={getTableOfContents(article.content)} />
          <ArticleBody content={article.content} />
          <p className={styles.note} role="note">
            This article offers general information only and is not personal medical advice. For questions about
            your own eyes, speak with a qualified eye care professional.
          </p>
        </article>
        <RelatedArticles slug={article.slug} />
        <Link className={styles.backLink} href={BLOG_PATH}>
          &larr; Back to Blog
        </Link>
      </div>
    </>
  );
}
