import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";
import { ArticleDetailView } from "../../../components/blog/detail/article-detail-view";
import { buildArticleMetadata } from "../../../lib/blog/detail/metadata";
import { getAllSlugs, getArticleBySlug } from "../../../lib/blog/logic/articles";

type ArticlePageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildArticleMetadata(getArticleBySlug(slug));
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (article === undefined) {
    notFound();
  }
  return (
    <>
      <Header />
      <main id="main">
        <ArticleDetailView article={article} />
      </main>
      <Footer />
    </>
  );
}
