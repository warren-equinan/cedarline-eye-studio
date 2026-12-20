import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "../../components/footer";
import { Header } from "../../components/header";
import { BlogExplorer } from "../../components/blog/listing/blog-explorer";
import { BlogIntro } from "../../components/blog/listing/blog-intro";
import { BlogSkeleton } from "../../components/blog/listing/blog-skeleton";
import styles from "../../components/blog/listing/blog-listing.module.css";
import { getArticleSummaries } from "../../lib/blog/logic/articles";

export const metadata: Metadata = {
  title: "Blog | Cedarline Eye Studio",
  description:
    "General eye care, eyewear and lifestyle articles and news from Cedarline Eye Studio.",
};

export default function BlogPage() {
  const articles = getArticleSummaries();
  return (
    <>
      <Header />
      <main id="main" className={`container ${styles.page}`}>
        <BlogIntro
          eyebrow="Resources"
          title="Resources & Blog Centre"
          lead="General eye care, eyewear and lifestyle reading, plus news from the studio. Search, filter and save the articles you want to come back to."
        />
        <Suspense fallback={<BlogSkeleton />}>
          <BlogExplorer articles={articles} />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
