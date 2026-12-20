import type { Metadata } from "next";
import type { Article } from "../types.ts";

const SITE_NAME = "Cedarline Eye Studio";

export function buildNotFoundMetadata(): Metadata {
  return {
    title: `Article not found | ${SITE_NAME}`,
    description: "We could not find that article. Browse the Cedarline Eye Studio blog for more reading.",
  };
}

export function buildArticleMetadata(article: Article | undefined): Metadata {
  if (article === undefined) {
    return buildNotFoundMetadata();
  }
  const title = `${article.title} | ${SITE_NAME}`;
  return {
    title,
    description: article.summary,
    keywords: [...article.tags],
    openGraph: {
      type: "article",
      title,
      description: article.summary,
      publishedTime: article.publishedAt,
      authors: [article.author.name],
    },
  };
}
