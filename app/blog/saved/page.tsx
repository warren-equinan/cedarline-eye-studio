import type { Metadata } from "next";
import { Footer } from "../../../components/footer";
import { Header } from "../../../components/header";
import { BlogIntro } from "../../../components/blog/listing/blog-intro";
import { SavedArticles } from "../../../components/blog/listing/saved-articles";
import styles from "../../../components/blog/listing/blog-listing.module.css";
import { getArticleSummaries } from "../../../lib/blog/logic/articles";
import { BLOG_PATH } from "../../../lib/blog/types";

export const metadata: Metadata = {
  title: "Saved articles | Cedarline Eye Studio",
  description: "The Cedarline Eye Studio articles you have saved on this device.",
};

export default function SavedArticlesPage() {
  const articles = getArticleSummaries();
  return (
    <>
      <Header />
      <main id="main" className={`container ${styles.page}`}>
        <BlogIntro
          eyebrow="Resources"
          title="Saved articles"
          lead="Articles you save are kept in this browser only. Nothing is sent anywhere."
        >
          <a className={styles.backLink} href={BLOG_PATH}>
            Back to Blog
          </a>
        </BlogIntro>
        <SavedArticles articles={articles} />
      </main>
      <Footer />
    </>
  );
}
